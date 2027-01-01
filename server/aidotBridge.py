"""AiDot bulb bridge for the home hub.

Started by server/aidot.js with the venv Python. Logs in to the AiDot cloud once
to get each bulb's local key, then controls the bulbs directly over the LAN
(TCP port 10000), the same way Home Assistant's AiDot integration does.

Talks JSON lines:
  stdin   {"req": 1, "cmd": "power",  "id": "<dev id>", "on": true}
          {"req": 2, "cmd": "bright", "id": "<dev id>", "pct": 60}
  stdout  {"t": "devices", "list": [{"id", "name", "ip"}]}
          {"t": "status", "id", "online", "on", "pct"}
          {"t": "ack", "req", "ok", "error"}
          {"t": "log", "msg"}

It also watches the Tapo buttons named in TAPO_BULB_BUTTONS (see
watch_tapo_buttons) so pressing or turning them drives the bulbs.

If the cloud login fails, it falls back to the keys cached in aidot_cache.json
(gitignored, chmod 600) so the bulbs still work when AiDot's servers are down.
"""

import asyncio
import json
import logging
import os
import sys
import time

import aiohttp
from aidot.client import AidotClient
from aidot.const import CONF_DIMMING, CONF_ON_OFF

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, 'aidot_cache.json')
CACHE_FIELDS = ('id', 'name', 'type', 'modelId', 'mac', 'aesKey', 'password', 'simpleVersion')

logging.basicConfig(level=logging.CRITICAL)


def emit(obj):
    sys.stdout.write(json.dumps(obj) + '\n')
    sys.stdout.flush()


def log(msg):
    emit({'t': 'log', 'msg': msg})


def read_env(path):
    out = {}
    try:
        for line in open(path):
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                k, v = line.split('=', 1)
                out[k.strip()] = v.strip()
    except OSError:
        pass
    return out


def save_cache(user_id, devices):
    slim = []
    for d in devices:
        item = {k: d.get(k) for k in CACHE_FIELDS}
        item['properties'] = {'ipAddress': (d.get('properties') or {}).get('ipAddress')}
        slim.append(item)
    tmp = CACHE + '.tmp'
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w') as f:
        json.dump({'user_id': user_id, 'devices': slim}, f)
    os.replace(tmp, CACHE)


def load_cache():
    try:
        with open(CACHE) as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


async def get_devices(client, env):
    """Cloud login for fresh keys; cached keys if that fails."""
    try:
        client.username = env.get('AIDOT_EMAIL')
        client.password = env.get('AIDOT_PASSWORD')
        if not client.username or not client.password:
            raise RuntimeError('AIDOT_EMAIL / AIDOT_PASSWORD not set in .env')
        await client.async_post_login()
        devices = (await client.async_get_all_device())['device_list']
        lights = [d for d in devices if d.get('type') == 'light' and (d.get('aesKey') or [None])[0]]
        save_cache(client.login_info.get('id'), lights)
        log(f'cloud login ok, {len(lights)} bulbs')
        return lights
    except Exception as e:  # noqa: BLE001 - any cloud failure falls back to the cache
        cache = load_cache()
        if not cache:
            raise RuntimeError(f'AiDot login failed and no cached keys: {e}') from e
        log(f'cloud login failed ({e}); using cached keys')
        client.login_info = {'id': cache['user_id']}
        client.setup_discover()
        return cache['devices']


async def watch_tapo_buttons(env, clients, make_reporter):
    """Let Tapo S200 buttons on the H100 hub also drive the bulbs.

    .env: TAPO_HUB_IP=192.168.1.x  TAPO_BULB_BUTTONS=Living room,Living Area
    The hub keeps a log of presses per button; poll it and act on new entries.
    A press toggles both bulbs (any on -> all off, else all on); turning the
    dial changes their brightness. The button's own Tapo app actions still run.
    """
    hub_ip = env.get('TAPO_HUB_IP')
    names = {n.strip().lower() for n in env.get('TAPO_BULB_BUTTONS', '').split(',') if n.strip()}
    if not hub_ip or not names or not env.get('KASA_EMAIL'):
        return
    from tapo import ApiClient

    async def act(event, params):
        bulbs = [dc for dc in clients.values() if dc.connect_and_login]
        if not bulbs:
            return
        if event in ('singleClick', 'doubleClick'):
            on = not any(dc.status.on for dc in bulbs)
            for dc in bulbs:
                await dc.send_dev_attr({CONF_ON_OFF: 1 if on else 0})
                dc.status.on = on
                make_reporter(dc.device_id)(dc.status)
        elif event == 'rotation':
            deg = int((params or {}).get('rotate_deg', 0))
            for dc in bulbs:
                if not dc.status.on and deg < 0:
                    continue  # turning down an off bulb shouldn't switch it on
                cur = round(dc.status.dimming * 100 / 255) if dc.status.on else 0
                pct = max(1, min(100, cur + deg // 3))  # 60 degrees = 20%
                await dc.send_dev_attr({CONF_DIMMING: pct})
                dc.status.on, dc.status.dimming = True, int(pct * 255 / 100)
                make_reporter(dc.device_id)(dc.status)

    buttons, last_id, hub = [], {}, None
    while True:
        try:
            if hub is None:
                hub = await ApiClient(env['KASA_EMAIL'], env.get('KASA_PASSWORD', '')).h100(hub_ip)
                buttons = []
                for k in await hub.get_child_device_list():
                    if getattr(k, 'nickname', '').strip().lower() in names:
                        b = await hub.s200(device_id=k.device_id)
                        newest = (await b.get_trigger_logs(1, 0)).to_dict().get('logs') or [{}]
                        last_id[k.device_id] = newest[0].get('id', 0)
                        buttons.append((k.nickname, k.device_id, b))
                log(f'watching Tapo buttons: {", ".join(n for n, _, _ in buttons) or "none found"}')
            for name, dev_id, b in buttons:
                logs = (await b.get_trigger_logs(5, 0)).to_dict().get('logs') or []
                fresh = sorted((e for e in logs if e.get('id', 0) > last_id[dev_id]), key=lambda e: e['id'])
                for e in fresh:
                    last_id[dev_id] = e['id']
                    if abs(time.time() - e.get('timestamp', 0)) > 30:
                        continue  # stale entry (e.g. after an outage); don't replay it
                    log(f'{name}: {e.get("event")} {e.get("params") or ""}'.strip())
                    await act(e.get('event'), e.get('params'))
            await asyncio.sleep(0.7)
        except Exception as e:  # noqa: BLE001 - hub hiccup or expired session: reconnect
            log(f'Tapo button watch error: {e}; retrying in 30s')
            hub = None
            await asyncio.sleep(30)


async def main():
    env = read_env(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '.env'))
    async with aiohttp.ClientSession() as session:
        client = AidotClient(session, env.get('AIDOT_COUNTRY', 'US'))
        lights = await get_devices(client, env)
        clients = {}

        def make_reporter(dev_id):
            def report(status):
                emit({'t': 'status', 'id': dev_id, 'online': bool(status.online), 'on': bool(status.on),
                      'pct': round(status.dimming * 100 / 255)})
            return report

        for d in lights:
            dc = client.get_device_client(d)
            dc.on_status_update = make_reporter(dc.device_id)
            clients[dc.device_id] = dc
        emit({'t': 'devices', 'list': [{'id': d['id'], 'name': d.get('name') or d['id'],
                                        'ip': (d.get('properties') or {}).get('ipAddress')} for d in lights]})

        async def watchdog():
            # Reconnect any bulb that dropped (power cut at the switch, WiFi blip).
            while True:
                await asyncio.sleep(60)
                for dc in clients.values():
                    if not dc.connect_and_login and not dc.connecting:
                        asyncio.create_task(dc.async_login())

        async def handle(msg):
            req = msg.get('req')
            try:
                dc = clients.get(msg.get('id'))
                if dc is None:
                    raise ValueError('unknown bulb')
                if not dc.connect_and_login:
                    await dc.async_login()
                if msg.get('cmd') == 'power':
                    on = bool(msg.get('on'))
                    await dc.send_dev_attr({CONF_ON_OFF: 1 if on else 0})
                    dc.status.on = on
                elif msg.get('cmd') == 'bright':
                    pct = max(1, min(100, int(msg.get('pct', 100))))
                    await dc.send_dev_attr({CONF_DIMMING: pct})
                    dc.status.dimming = int(pct * 255 / 100)
                else:
                    raise ValueError('unknown command')
                make_reporter(dc.device_id)(dc.status)
                emit({'t': 'ack', 'req': req, 'ok': True})
            except Exception as e:  # noqa: BLE001 - report every failure back to Node
                emit({'t': 'ack', 'req': req, 'ok': False, 'error': str(e) or type(e).__name__})

        asyncio.create_task(watchdog())
        asyncio.create_task(watch_tapo_buttons(env, clients, make_reporter))
        loop = asyncio.get_running_loop()
        while True:
            line = await loop.run_in_executor(None, sys.stdin.readline)
            if not line:
                break  # Node went away
            try:
                msg = json.loads(line)
            except ValueError:
                continue
            asyncio.create_task(handle(msg))
        await client.async_close()


if __name__ == '__main__':
    try:
        asyncio.run(main())
    except Exception as e:  # noqa: BLE001
        log(f'bridge stopped: {e}')
        sys.exit(1)
