import { useState, useEffect, useCallback, useRef, useMemo, memo, Component } from "react";
import { createPortal } from "react-dom";

const API = "/api";

function isXmasSeason() {
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  return (m === 11 && day >= 15) || m === 12 || (m === 1 && day <= 15);
}
const XMAS = isXmasSeason();
// SweetPixel "Dark Christmas" — Midnight Holly palette
const HOLLY = { pine:"#133D30", fir:"#42634A", ink:"#1B1B1B", crimson:"#800D18", gold:"#CBA052", cream:"#F0E1CA" };

const RABIA = XMAS
  ? { name:"Rabia", color:HOLLY.pine,    light:"#DCE6DF", dark:"#0B2A20", initial:"R" }
  : { name:"Rabia", color:"#2563A8", light:"#dbeafe", dark:"#1e3a5f", initial:"R" };
const CLARE = XMAS
  ? { name:"Clare", color:HOLLY.crimson, light:"#F3DADC", dark:"#560810", initial:"C" }
  : { name:"Clare", color:"#9B2D5A", light:"#fce7f3", dark:"#5e1a37", initial:"C" };
const GROCERY = XMAS ? HOLLY.fir : "#059669";

const WX = {0:"Clear",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",45:"Foggy",48:"Foggy",51:"Drizzle",53:"Drizzle",55:"Drizzle",61:"Light rain",63:"Rain",65:"Heavy rain",71:"Light snow",73:"Snow",75:"Heavy snow",80:"Showers",81:"Showers",82:"Showers",95:"Storm",96:"Storm",99:"Storm"};
const wxL = c => WX[c] || "–";

function WxIcon({ code, size=28, style:st={} }) {
  const s = {width:size,height:size,flexShrink:0,display:"inline-block",...st};
  const c = code ?? 0;
  if(c===0) return (
    <svg style={s} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="4" fill="#fbbf24"/>
      {[[12,2.5,12,5],[12,19,12,21.5],[2.5,12,5,12],[19,12,21.5,12],[5.6,5.6,7.4,7.4],[16.6,16.6,18.4,18.4],[18.4,5.6,16.6,7.4],[7.4,16.6,5.6,18.4]].map(([x1,y1,x2,y2],i)=>(
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/>
      ))}
    </svg>
  );
  if(c<=2) return (
    <svg style={s} viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="9" r="3.2" fill="#fbbf24"/>
      <line x1="9" y1="3.5" x2="9" y2="5" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="3.5" y1="9" x2="5" y2="9" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="5.1" y1="5.1" x2="6.1" y2="6.1" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="12.9" y1="5.1" x2="11.9" y2="6.1" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M5.5 18c0-2.2 1.8-4 4-4 .7 0 1.3.2 1.9.5.4-1.6 1.8-2.8 3.5-2.8 2 0 3.5 1.6 3.5 3.5s-1.5 3.5-3.5 3.5H7c-.8 0-1.5-.4-1.5-1.2V18z" fill="#94a3b8"/>
    </svg>
  );
  if(c===3) return (
    <svg style={s} viewBox="0 0 24 24" fill="none">
      <path d="M3.5 16c0-2.5 2-4.5 4.5-4.5.6 0 1.2.1 1.7.4.5-1.8 2.2-3 4.1-3 2.4 0 4.2 1.9 4.2 4.2s-1.9 4.2-4.2 4.2H5.2c-.9 0-1.7-.6-1.7-1.3z" fill="#94a3b8"/>
      <path d="M17.5 12.5c1.5.5 2.5 1.9 2.5 3.5 0 1.9-1.6 3.5-3.5 3.5" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
  if(c===45||c===48) return (
    <svg style={s} viewBox="0 0 24 24" fill="none">
      <line x1="3" y1="8" x2="21" y2="8" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"/>
      <line x1="5" y1="12" x2="19" y2="12" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"/>
      <line x1="3" y1="16" x2="21" y2="16" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
  if(c>=51&&c<=57) return (
    <svg style={s} viewBox="0 0 24 24" fill="none">
      <path d="M4 12c0-2.2 1.8-4 4-4 .5 0 1 .1 1.4.3.4-1.5 1.7-2.5 3.3-2.5 1.9 0 3.3 1.5 3.3 3.3s-1.5 3.3-3.3 3.3H5.4c-.8 0-1.4-.5-1.4-1.1V12z" fill="#94a3b8"/>
      <line x1="8" y1="17" x2="7.2" y2="20" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round"/>
      <line x1="12" y1="16" x2="11.2" y2="19" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round"/>
      <line x1="16" y1="17" x2="15.2" y2="20" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
  if((c>=61&&c<=67)||(c>=80&&c<=82)) return (
    <svg style={s} viewBox="0 0 24 24" fill="none">
      <path d="M3.5 11c0-2.2 1.8-4 4-4 .5 0 1 .1 1.5.3.4-1.5 1.7-2.6 3.3-2.6 1.9 0 3.4 1.5 3.4 3.4s-1.5 3.4-3.4 3.4H4.9c-.8 0-1.4-.5-1.4-1.1V11z" fill="#64748b"/>
      <line x1="7" y1="16" x2="6" y2="20" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round"/>
      <line x1="11" y1="15" x2="10" y2="19" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round"/>
      <line x1="15" y1="16" x2="14" y2="20" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
  if(c>=71&&c<=77) return (
    <svg style={s} viewBox="0 0 24 24" fill="none">
      <path d="M3.5 11c0-2.2 1.8-4 4-4 .5 0 1 .1 1.5.3.4-1.5 1.7-2.6 3.3-2.6 1.9 0 3.4 1.5 3.4 3.4s-1.5 3.4-3.4 3.4H4.9c-.8 0-1.4-.5-1.4-1.1V11z" fill="#94a3b8"/>
      <circle cx="7.5" cy="17" r="1.3" fill="#bfdbfe"/>
      <circle cx="12" cy="16" r="1.3" fill="#bfdbfe"/>
      <circle cx="16.5" cy="17" r="1.3" fill="#bfdbfe"/>
      <circle cx="10" cy="21" r="1" fill="#dbeafe"/>
      <circle cx="14.5" cy="21" r="1" fill="#dbeafe"/>
    </svg>
  );
  if(c>=95) return (
    <svg style={s} viewBox="0 0 24 24" fill="none">
      <path d="M3.5 10c0-2.2 1.8-4 4-4 .5 0 1 .1 1.5.3.4-1.5 1.7-2.6 3.3-2.6 1.9 0 3.4 1.5 3.4 3.4s-1.5 3.4-3.4 3.4H4.9c-.8 0-1.4-.5-1.4-1.1V10z" fill="#475569"/>
      <line x1="7" y1="14" x2="6.2" y2="17" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="15" y1="14" x2="14.2" y2="17" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round"/>
      <polyline points="12,13 10,18 13,18 11,23" stroke="#fbbf24" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" fill="none"/>
    </svg>
  );
  return (
    <svg style={s} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="19" r="2.5" fill="#ef4444"/>
      <rect x="11" y="4" width="2" height="12" rx="1" fill="#94a3b8"/>
    </svg>
  );
}

const fmt12 = iso => { if(!iso) return "--"; const d=new Date(iso); let h=d.getHours(),m=d.getMinutes().toString().padStart(2,"0"); return `${h%12||12}:${m}${h>=12?"p":"a"}`; };
const fmtFull12 = iso => { if(!iso) return "--:--"; const d=new Date(iso); let h=d.getHours(),m=d.getMinutes().toString().padStart(2,"0"); return `${h%12||12}:${m} ${h>=12?"PM":"AM"}`; };
const fmtDate = d => d.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
const fmtTime = d => { let h=d.getHours(),m=d.getMinutes().toString().padStart(2,"0"); return `${h%12||12}:${m} ${h>=12?"PM":"AM"}`; };
const isFamily = task => (task.labels||[]).some(l=>l.toLowerCase()==='family');

const fmtDue = dateStr => {
  if(!dateStr) return null;
  const d=new Date(dateStr+'T12:00:00'), t=new Date(); t.setHours(0,0,0,0);
  const tm=new Date(t); tm.setDate(t.getDate()+1);
  if(d<t)                          return {label:'Overdue',  color:'#ef4444'};
  if(d.toDateString()===t.toDateString())  return {label:'Today',    color:'#f59e0b'};
  if(d.toDateString()===tm.toDateString()) return {label:'Tomorrow', color:'#10b981'};
  return {label:d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}), color:'#94a3b8'};
};

function useWide() {
  const [wide, setWide] = useState(()=>window.innerWidth >= 700);
  useEffect(()=>{
    const fn = ()=>setWide(window.innerWidth >= 700);
    window.addEventListener('resize', fn);
    return ()=>window.removeEventListener('resize', fn);
  }, []);
  return wide;
}

// ─── Design tokens ────────────────────────────────────────────────────────────
const HEADER_BG  = XMAS ? HOLLY.pine : "linear-gradient(160deg,#1e3a5f 0%,#2563A8 50%,#1a3050 100%)";
const GRAD       = HEADER_BG;
const ACCENT     = XMAS ? HOLLY.gold    : "#2563A8";
const ACCENT2    = XMAS ? HOLLY.crimson : "#9B2D5A";
const ACCENT3    = XMAS ? HOLLY.pine    : "#2D6A4F";
const ACCENT_L   = XMAS ? "#F8EEDC"     : "#dbeafe";
const ACCENT_D   = XMAS ? HOLLY.ink     : "#1e3a5f";
const APP_BG     = XMAS ? HOLLY.cream   : "#f0f4f8";
const BTN_GRAD   = XMAS ? HOLLY.crimson : "linear-gradient(135deg,#2563A8,#2D6A4F)";
const XMAS_CSS   = XMAS ? `
  body { background: ${HOLLY.cream} !important; color: ${HOLLY.ink}; }
  ::-webkit-scrollbar-thumb { background: rgba(19,61,48,0.35) !important; }
  input[type=range]::-webkit-slider-thumb { border-color: ${HOLLY.gold} !important; }
` : '';
const CARD = XMAS
  ? { background:"#FAF4E8", borderRadius:20, boxShadow:"0 2px 12px rgba(27,27,27,0.08)", border:"1.5px solid #DFCBA6" }
  : { background:"#fff", borderRadius:20, boxShadow:"0 2px 14px rgba(0,0,0,0.07)", border:"1px solid #e8edf2" };
const TOUCH_ROW = XMAS
  ? { minHeight:60, display:"flex", alignItems:"center", padding:"0 20px", borderBottom:"1px solid #E8D8BC", cursor:"pointer" }
  : { minHeight:60, display:"flex", alignItems:"center", padding:"0 20px", borderBottom:"1px solid #f1f5f9", cursor:"pointer" };

// ─── Global state hook ────────────────────────────────────────────────────────
function useHub() {
  const [wx,    setWx]    = useState(null);
  const [sun,   setSun]   = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projs, setProjs] = useState([]);
  const [evts,  setEvts]  = useState([]);
  const [authOk,setAuthOk]= useState(null);
  const [calErrors,setCalErrors]= useState([]);
  const [users, setUsers] = useState([]);

  const loadWx   = useCallback(()=>fetch(`${API}/weather`).then(r=>r.json()).then(d=>{if(d&&typeof d==='object'&&!d.error)setWx(d);}).catch(()=>{}), []);
  const loadSun  = useCallback(()=>fetch(`${API}/sun`).then(r=>r.json()).then(d=>{if(d&&typeof d==='object'&&!d.error)setSun(d);}).catch(()=>{}), []);
  const loadProjs= useCallback(()=>fetch(`${API}/projects`).then(r=>r.json()).then(d=>setProjs(Array.isArray(d)?d:[])).catch(()=>{}), []);
  const loadTasks= useCallback(()=>fetch(`${API}/tasks`).then(r=>r.json()).then(d=>setTasks(Array.isArray(d)?d:[])).catch(()=>{}), []);
  const loadUsers= useCallback(()=>fetch(`${API}/users`).then(r=>r.json()).then(d=>setUsers(Array.isArray(d)?d:[])).catch(()=>{}), []);
  const loadCal  = useCallback(async()=>{
    try {
      const r=await fetch(`${API}/calendar`);
      if(r.status===401){setAuthOk(false);return;}
      const d=await r.json();
      setEvts(Array.isArray(d)?d:[]); setAuthOk(true);
      try { setCalErrors(JSON.parse(decodeURIComponent(r.headers.get('X-Calendar-Errors')||'%5B%5D'))); } catch { setCalErrors([]); }
    } catch{setAuthOk(false);}
  },[]);

  useEffect(()=>{
    loadWx(); loadSun(); loadProjs(); loadTasks(); loadCal(); loadUsers();
    const t1=setInterval(loadWx,    600000); // weather every 10 min
    const t2=setInterval(loadSun,   600000); // sunrise every 10 min
    const t3=setInterval(loadTasks,  20000); // tasks every 20 s
    const t4=setInterval(loadCal,    60000); // calendar every 1 min
    const t7=setInterval(loadProjs, 300000); // projects every 5 min (rarely change)
    return()=>{clearInterval(t1);clearInterval(t2);clearInterval(t3);clearInterval(t4);clearInterval(t7);};
  },[]);

  return { wx,sun,tasks,setTasks,projs,evts,setEvts,authOk,calErrors,users, reload:{wx:loadWx,sun:loadSun,tasks:loadTasks,cal:loadCal,projs:loadProjs} };
}

// ─── Shared UI ────────────────────────────────────────────────────────────────
function Av({ person, size=48 }) {
  return <div style={{ width:size,height:size,borderRadius:"50%",background:person.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*0.38,fontWeight:800,color:"#fff",border:"3px solid rgba(255,255,255,0.85)",boxShadow:`0 2px 12px ${person.color}55`,flexShrink:0 }}>{person.initial}</div>;
}

function Pill({ label, color, bg }) {
  return <span style={{ fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:99,background:bg||color+"22",color:color,letterSpacing:0.3 }}>{label}</span>;
}


// ─── HEADER SKY ──────────────────────────────────────────────────────────────
// The header looks like the sky outside. Rain, snow or storms anywhere in the next
// 10 hours win over the current sky, so it already looks rainy in the morning.
const SKY_HOURS = 10;
const isSnowCode  = c => (c>=71&&c<=77)||c===85||c===86;
const isRainCode  = c => (c>=51&&c<=67)||(c>=80&&c<=82);
const isStormCode = c => c>=95;
const localHourKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}T${String(d.getHours()).padStart(2,"0")}`;

function nextHours(wx, n = SKY_HOURS) {
  const h = wx?.hourly; if (!h?.time) return [];
  const key = localHourKey(new Date());
  const start = h.time.findIndex(t => t.slice(0,13) >= key);
  if (start < 0) return [];
  return h.time.slice(start, start + n).map((t,i) => ({
    time: t, code: h.weather_code?.[start+i] ?? 0, prob: h.precipitation_probability?.[start+i] ?? 0,
  }));
}

function skyMood(wx) {
  const code = wx?.current?.weather_code ?? 0;
  const hrs  = nextHours(wx);
  const wet  = h => h.prob >= 40 || isRainCode(h.code) || isSnowCode(h.code) || isStormCode(h.code);
  let kind;
  if (isStormCode(code) || hrs.some(h => isStormCode(h.code) && h.prob >= 30)) kind = "storm";
  else if (isSnowCode(code) || hrs.some(h => isSnowCode(h.code) && wet(h)))  kind = "snow";
  else if (isRainCode(code) || hrs.some(h => wet(h)))                         kind = "rain";
  else if (code === 45 || code === 48) kind = "fog";
  else if (code === 3)                 kind = "cloudy";
  else if (code === 1 || code === 2)   kind = "partly";
  else                                 kind = "clear";
  const now = new Date();
  const rise = wx?.daily?.sunrise?.[0] ? new Date(wx.daily.sunrise[0]) : null;
  const set  = wx?.daily?.sunset?.[0]  ? new Date(wx.daily.sunset[0])  : null;
  const night = rise && set ? (now < rise || now > set) : (now.getHours() < 7 || now.getHours() >= 17);
  // Preview any sky with ?sky=rain or ?sky=snow-night
  const forced = new URLSearchParams(window.location.search).get("sky");
  if (forced) { const [k, n] = forced.split("-"); if (SKY_BG[k]) return { kind:k, night:n === "night" }; }
  return { kind, night };
}

const SKY_BG = {
  clear:  ["linear-gradient(180deg,#2a5f95 0%,#4a86bf 70%,#6c9fcf 100%)", "linear-gradient(180deg,#070f26 0%,#13214a 70%,#1f2f5e 100%)"],
  partly: ["linear-gradient(180deg,#36608a 0%,#5b84ab 70%,#7898b8 100%)", "linear-gradient(180deg,#0e1730 0%,#1f2b4a 70%,#2b3858 100%)"],
  cloudy: ["linear-gradient(180deg,#4f5b68 0%,#6b7785 70%,#7d8895 100%)", "linear-gradient(180deg,#191e26 0%,#2a313c 70%,#343c48 100%)"],
  fog:    ["linear-gradient(180deg,#5d656e 0%,#7c848c 70%,#8d949b 100%)", "linear-gradient(180deg,#22272d 0%,#363c43 70%,#40464d 100%)"],
  rain:   ["linear-gradient(180deg,#2c3846 0%,#43505f 70%,#4f5c6b 100%)", "linear-gradient(180deg,#121821 0%,#222b37 70%,#2a3440 100%)"],
  snow:   ["linear-gradient(180deg,#4a5767 0%,#6b7888 70%,#7e8a99 100%)", "linear-gradient(180deg,#1a2130 0%,#2c3546 70%,#364052 100%)"],
  storm:  ["linear-gradient(180deg,#171b26 0%,#2a3040 70%,#323a4c 100%)", "linear-gradient(180deg,#0b0d14 0%,#1a1e2a 70%,#222736 100%)"],
};

const SKY_CSS = `
@keyframes skyFall  { from { transform: translate3d(0,-30px,0) rotate(12deg); } to { transform: translate3d(-40px,340px,0) rotate(12deg); } }
@keyframes skySnow  { 0% { transform: translate3d(0,-20px,0); } 50% { transform: translate3d(14px,150px,0); } 100% { transform: translate3d(-6px,330px,0); } }
@keyframes skyDrift { from { transform: translate3d(-40vw,0,0); } to { transform: translate3d(110vw,0,0); } }
@keyframes skyTwinkle { 0%,100% { opacity:.25; } 50% { opacity:.9; } }
@keyframes skyFlash { 0%,90%,93%,100% { opacity:0; } 91% { opacity:.55; } 92% { opacity:.1; } 92.5% { opacity:.4; } }
@keyframes skyFog { from { transform: translate3d(-30%,0,0); } to { transform: translate3d(30%,0,0); } }
`;

// Same random layout every render (seeded), so the drops don't jump around.
const seeded = (n, seed) => Array.from({length:n}, (_,i) => { const x = Math.sin((i+1)*seed)*10000; return x - Math.floor(x); });

const SkyLayer = memo(function SkyLayer({ kind, night }) {
  const r = useMemo(() => ({ a: seeded(80, 12.9898), b: seeded(80, 78.233), c: seeded(80, 37.719) }), []);
  const cloudCount = { partly:3, cloudy:6, rain:5, snow:4, storm:6, fog:2, clear:0 }[kind];
  const rain  = kind === "rain" || kind === "storm";
  const drops = kind === "storm" ? 80 : 55;
  return (
    <div aria-hidden style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none"}}>
      <style>{SKY_CSS}</style>
      {/* sun / moon */}
      {(kind === "clear" || kind === "partly") && !night && (
        <div style={{position:"absolute",right:"8%",top:-70,width:220,height:220,borderRadius:"50%",
          background:"radial-gradient(circle, rgba(255,226,140,0.75) 0%, rgba(255,210,110,0.35) 30%, rgba(255,200,100,0) 70%)"}}/>
      )}
      {night && (kind === "clear" || kind === "partly") && <>
        {r.a.slice(0,40).map((x,i) => (
          <div key={"s"+i} style={{position:"absolute",left:`${x*100}%`,top:`${r.b[i]*90}%`,width:r.c[i]>0.8?3:2,height:r.c[i]>0.8?3:2,borderRadius:"50%",background:"#fff",
            animation:`skyTwinkle ${2+r.c[i]*3}s ease-in-out ${r.b[i]*3}s infinite`}}/>
        ))}
        <div style={{position:"absolute",right:"34%",top:18,width:40,height:40,borderRadius:"50%",background:"#f4ecd6",boxShadow:"0 0 40px 10px rgba(244,236,214,0.25)"}}/>
      </>}
      {/* clouds */}
      {Array.from({length:cloudCount}).map((_,i) => (
        <div key={"c"+i} style={{position:"absolute",left:0,top:`${r.a[i+40]*70-10}%`,width:`${180+r.b[i+40]*180}px`,height:`${60+r.c[i+40]*50}px`,borderRadius:"50%",
          background:`radial-gradient(ellipse at center, rgba(255,255,255,${night?0.10:rain?0.14:0.32}) 0%, rgba(255,255,255,0) 70%)`,
          animation:`skyDrift ${70+r.c[i+40]*60}s linear ${-r.a[i+40]*120}s infinite`}}/>
      ))}
      {/* fog bands */}
      {kind === "fog" && [0,1,2].map(i => (
        <div key={"f"+i} style={{position:"absolute",left:"-30%",width:"160%",top:`${20+i*28}%`,height:"30%",
          background:"linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%)",
          animation:`skyFog ${30+i*12}s ease-in-out ${-i*9}s infinite alternate`}}/>
      ))}
      {/* rain */}
      {rain && r.a.slice(0,drops).map((x,i) => (
        <div key={"r"+i} style={{position:"absolute",left:`${x*110}%`,top:-30,width:1.5,height:16+r.b[i]*12,
          background:"linear-gradient(180deg, rgba(200,220,255,0) 0%, rgba(200,220,255,0.6) 100%)",
          animation:`skyFall ${0.6+r.c[i]*0.5}s linear ${-r.b[i]*2}s infinite`}}/>
      ))}
      {/* snow */}
      {kind === "snow" && r.a.slice(0,50).map((x,i) => (
        <div key={"n"+i} style={{position:"absolute",left:`${x*100}%`,top:-20,width:3+r.b[i]*4,height:3+r.b[i]*4,borderRadius:"50%",background:"rgba(255,255,255,0.85)",
          animation:`skySnow ${5+r.c[i]*6}s linear ${-r.b[i]*10}s infinite`}}/>
      ))}
      {/* lightning */}
      {kind === "storm" && <div style={{position:"absolute",inset:0,background:"#e8eeff",animation:"skyFlash 9s linear infinite"}}/>}
    </div>
  );
});

// ─── HEADER ───────────────────────────────────────────────────────────────────
function Header({ wx, sun, onStartScreensaver, guest }) {
  const [now, setNow] = useState(new Date());
  useEffect(()=>{ const t=setInterval(()=>setNow(new Date()),1000); return()=>clearInterval(t); },[]);
  const exitKiosk = () => fetch(`${API}/kiosk/exit`,{method:'POST'}).catch(()=>{});

  const cur  = wx?.current;
  const code = cur?.weather_code;
  const sunset = sun?.sunset;

  const nowHourIso = new Date().toISOString().slice(0,13); // e.g. "2025-05-01T14"
  const fmtHour = t => { const d=new Date(t+':00'); return d.toLocaleTimeString('en-US',{hour:'numeric',hour12:true}); };

  const advisories2 = [];
  const uv2 = wx?.current?.uv_index ?? 0;
  if(uv2>=11) advisories2.push({icon:"🔥",msg:`Extreme UV (${uv2}) — avoid going outside midday, max SPF, full cover.`});
  else if(uv2>=8) advisories2.push({icon:"🕶️",msg:`Very high UV (${uv2}) — minimize time outdoors, SPF 50+.`});
  else if(uv2>=6) advisories2.push({icon:"🌞",msg:`High UV (${uv2}) — sunscreen and a hat before heading out.`});
  else if(uv2>=3) advisories2.push({icon:"🌤️",msg:`Moderate UV (${uv2}) — pop on some SPF before heading out.`});

  // Next 10 hours, the same window the sky uses
  const todayHrs2 = nextHours(wx);
  const maxRain2   = Math.max(0,...todayHrs2.map(h=>h.prob));
  const hasStorm2  = todayHrs2.some(h=>h.code>=95);
  const firstStorm = todayHrs2.find(h=>h.code>=95);
  const firstRain  = todayHrs2.find(h=>h.prob>=40);

  const firstSnow  = todayHrs2.find(h=>isSnowCode(h.code));
  if(hasStorm2)        advisories2.push({icon:"⛈️", msg:`Thunderstorms from ${fmtHour(firstStorm.time)} — stay safe!`});
  else if(firstSnow)    advisories2.push({icon:"🌨️", msg:`Snow from ${fmtHour(firstSnow.time)} — wrap up warm!`});
  else if(maxRain2>=70) advisories2.push({icon:"🌧️", msg:`Heavy rain from ${fmtHour(firstRain.time)} (${maxRain2}%) — grab your umbrella!`});
  else if(maxRain2>=40) advisories2.push({icon:"🌦️", msg:`Rain possible from ${fmtHour(firstRain.time)} (${maxRain2}%) — worth packing an umbrella.`});

  const windMph2 = wx?.current?.wind_speed_10m ?? 0;
  if(windMph2>=35) advisories2.push({icon:"🌬️",msg:`Very windy (${Math.round(windMph2)} mph) — hold onto your hat!`});

  // Lodge-style header colours
  const HDR_TEXT   = "#fbf6ec";
  const HDR_MUTED  = "rgba(251,246,236,0.78)";
  const HDR_PILL   = "rgba(0,0,0,0.26)";
  const HDR_BORDER = XMAS ? HOLLY.gold : "#2563A8";

  const mobile = window.innerWidth < 700;
  const sky = skyMood(wx);
  const hi = wx?.daily?.temperature_2m_max?.[0], lo = wx?.daily?.temperature_2m_min?.[0];
  return (
    <div style={{ position:"relative", overflow:"hidden", background: wx ? SKY_BG[sky.kind][sky.night?1:0] : GRAD, transition:"background 2s",
                  padding: mobile ? "calc(env(safe-area-inset-top, 0px) + 8px) 16px 10px" : "22px 28px 18px", flexShrink:0,
                  borderBottom:`3px solid ${HDR_BORDER}`, textShadow:"0 1px 6px rgba(0,0,0,0.35)" }}>
      {wx && <SkyLayer kind={sky.kind} night={sky.night}/>}
      <div style={{ position:"relative" }}>
      {/* Top row: clock + date | buttons */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12, marginBottom: mobile ? 8 : 14 }}>
        <div style={{ minWidth:0, display: mobile && !guest ? "flex" : "block", alignItems:"baseline", gap:10 }}>
          {!mobile && <div style={{ fontSize:11, fontWeight:800, color:HDR_MUTED, letterSpacing:3, textTransform:"uppercase" }}>Clarabiner</div>}
          {(!mobile || guest) && <div style={{ fontSize: mobile ? 44 : 56, fontWeight:700, color:HDR_TEXT, lineHeight:1, letterSpacing: mobile ? -1 : -2, marginTop: mobile ? 0 : 6, whiteSpace:"nowrap", fontVariantNumeric:"tabular-nums" }}>{fmtTime(now)}</div>}
          <div style={{ fontSize: 20, fontWeight: mobile ? 700 : 600, color:HDR_TEXT, opacity: mobile ? 1 : 0.85, marginTop: mobile ? 0 : 6, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{fmtDate(now)}</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
          {!mobile && !guest && onStartScreensaver && (
            <button onClick={onStartScreensaver} title="Screensaver"
              style={{width:40,height:40,borderRadius:12,border:`1px solid ${HDR_BORDER}40`,background:"rgba(255,255,255,0.08)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="3" stroke={HDR_TEXT} strokeWidth="1.8"/>
                <circle cx="8.5" cy="8.5" r="1.5" stroke={HDR_TEXT} strokeWidth="1.5"/>
                <path d="M3 15l5-5 4 4 3-3 6 6" stroke={HDR_TEXT} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
          {!mobile && !guest && (
            <button onClick={exitKiosk} title="Exit kiosk"
              style={{width:40,height:40,borderRadius:12,border:`1px solid ${HDR_BORDER}40`,background:"rgba(255,255,255,0.08)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke={HDR_TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="16 17 21 12 16 7" stroke={HDR_TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="21" y1="12" x2="9" y2="12" stroke={HDR_TEXT} strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
          )}
        </div>
      </div>

      {/* Bottom row: weather + sunset pills */}
      <div style={{ display:"flex", gap:10, alignItems:"stretch", flexWrap:"wrap" }}>
        {cur && (
          <div style={{ display:"flex",alignItems:"center",gap: mobile ? 12 : 16,background:HDR_PILL,borderRadius:16,padding: mobile ? "10px 16px" : "12px 20px",flex:1,minWidth:0 }}>
            <WxIcon code={code} size={mobile ? 44 : 64}/>
            <div style={{minWidth:0}}>
              <div style={{fontSize: mobile ? 34 : 52,fontWeight:700,color:HDR_TEXT,lineHeight:1,letterSpacing:-1}}>{Math.round(cur.temperature_2m)}°F</div>
              <div style={{fontSize: mobile ? 13 : 16,fontWeight:600,color:HDR_MUTED,marginTop:4,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>
                {wxL(code)}{hi!=null && ` · H ${Math.round(hi)}° L ${Math.round(lo)}°`}{!mobile && ` · ${Math.round(cur.wind_speed_10m)} mph`}
              </div>
            </div>
          </div>
        )}
        {sunset && (
          <div style={{ display:"flex",alignItems:"center",gap:10,background:HDR_PILL,borderRadius:14,padding:"9px 16px" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="11" r="4" fill="#fbbf24"/><line x1="12" y1="3" x2="12" y2="5" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/><line x1="3" y1="11" x2="5" y2="11" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/><line x1="21" y1="11" x2="19" y2="11" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/><line x1="2" y1="18" x2="22" y2="18" stroke={HDR_MUTED} strokeWidth="1.5" strokeLinecap="round"/><path d="M7 18a5 5 0 0110 0" stroke={HDR_MUTED} strokeWidth="1.5" strokeLinecap="round" fill="none"/></svg>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:HDR_TEXT}}>{fmt12(sunset)}</div>
              <div style={{fontSize:10,color:HDR_MUTED}}>Sunset</div>
            </div>
          </div>
        )}
        {advisories2.map((a,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:6,background:HDR_PILL,borderRadius:99,padding:"7px 14px"}}>
            <span style={{fontSize:15}}>{a.icon}</span>
            <span style={{fontSize: mobile ? 11 : 14,fontWeight:600,color:HDR_TEXT}}>{a.msg}</span>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}

// ─── HOME DAILY TASK ROW ──────────────────────────────────────────────────────
// ─── SWIPE ROW ───────────────────────────────────────────────────────────────
// Swipe right = done, swipe left = delete. touch-action:pan-y keeps vertical scrolling native;
// a horizontal lock only engages once the finger clearly moves sideways.
function SwipeRow({ children, onSwipeRight, onSwipeLeft }) {
  const ref   = useRef(null);
  const start = useRef(null);
  const dxRef = useRef(0);
  const moved = useRef(false);
  const [dx, setDxState] = useState(0);
  const [anim, setAnim]  = useState(false);
  const setDx = v => { dxRef.current = v; setDxState(v); };

  const onPointerDown = e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId, lock: null };
    moved.current = false;
    setAnim(false);
  };
  const onPointerMove = e => {
    const s = start.current;
    if (!s || e.pointerId !== s.id) return;
    const ddx = e.clientX - s.x, ddy = e.clientY - s.y;
    if (!s.lock) {
      if (Math.abs(ddx) > 12 && Math.abs(ddx) > Math.abs(ddy) * 1.4) {
        s.lock = 'x';
        try { ref.current.setPointerCapture(e.pointerId); } catch {}
      } else if (Math.abs(ddy) > 12) s.lock = 'y';
    }
    if (s.lock !== 'x') return;
    moved.current = true;
    let v = ddx;
    if ((v > 0 && !onSwipeRight) || (v < 0 && !onSwipeLeft)) v *= 0.15;
    setDx(v);
  };
  const onPointerUp = () => {
    const s = start.current;
    start.current = null;
    if (!s || s.lock !== 'x') return;
    const w = ref.current.offsetWidth, v = dxRef.current, th = Math.min(110, w * 0.3);
    setAnim(true);
    if (v > th && onSwipeRight)      { setDx(w);  setTimeout(onSwipeRight, 180); }
    else if (v < -th && onSwipeLeft) { setDx(-w); setTimeout(onSwipeLeft, 180); }
    else setDx(0);
  };
  const onClickCapture = e => {
    if (moved.current) { e.stopPropagation(); e.preventDefault(); moved.current = false; }
  };

  const armed = Math.abs(dx) > Math.min(110, (ref.current?.offsetWidth || 400) * 0.3);
  return (
    <div ref={ref} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
      onClickCapture={onClickCapture}
      style={{ position:'relative', overflow:'hidden', touchAction:'pan-y', userSelect:'none', WebkitUserSelect:'none' }}>
      {dx !== 0 && (
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center',
          justifyContent: dx > 0 ? 'flex-start' : 'flex-end', padding:'0 24px', gap:8,
          background: dx > 0 ? (armed ? GROCERY : `${GROCERY}AA`) : (armed ? '#B3261E' : '#B3261EAA'),
          color:'#fff', fontWeight:800, fontSize:15 }}>
          {dx > 0 ? '✓ Done' : 'Delete 🗑'}
        </div>
      )}
      <div style={{ position:'relative', transform:`translateX(${dx}px)`, transition: anim ? 'transform 0.18s ease-out' : 'none',
        background: CARD.background }}>
        {children}
      </div>
    </div>
  );
}

function HomeDailyTaskRow({ task, onComplete, onDelete, uidMap }) {
  const mapped = uidMap?.[task.responsible_uid] || "";
  const [assignee, setAssignee] = useState(mapped);
  const [done,     setDone]     = useState(false);
  useEffect(()=>{ if(mapped && !assignee) setAssignee(mapped); }, [mapped]);

  const family = isFamily(task);
  const complete = () => {
    const eff = family ? "family" : assignee;
    setDone(true); onComplete(task, eff);
  };
  const due = fmtDue(task.due?.date);

  return (
    <SwipeRow onSwipeRight={complete} onSwipeLeft={onDelete && (()=>onDelete(task))}>
    <div style={{display:"flex",alignItems:"center",padding:"10px 20px",minHeight:60,borderBottom:"1px solid #f8fafc",gap:14,opacity:done?0.35:1,transition:"opacity 0.3s"}}>
      <button onClick={complete}
        style={{width:24,height:24,borderRadius:"50%",border:`2px solid ${GROCERY}`,background:"transparent",cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
        {done && <div style={{width:9,height:9,borderRadius:"50%",background:GROCERY}}/>}
      </button>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:14,color:"#1e293b",fontWeight:500,textDecoration:done?"line-through":"none"}}>{task.content}</div>
        <div style={{display:"flex",gap:8,alignItems:"center",marginTop:2}}>
          {task.project_name && <span style={{fontSize:11,color:"#94a3b8"}}>{task.project_name}</span>}
          {due && <span style={{fontSize:11,fontWeight:700,color:due.color}}>{due.label}</span>}
        </div>
      </div>
      <div style={{display:"flex",gap:5,flexShrink:0,alignItems:"center"}}>
        {family && <span style={{width:28,height:28,borderRadius:"50%",background:"#6366f1",color:"#fff",fontWeight:800,fontSize:11,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>F</span>}
        {[RABIA,CLARE].map(p=>(
          <button key={p.name} onClick={()=>!family&&setAssignee(a=>a===p.name.toLowerCase()?"":p.name.toLowerCase())}
            style={{width:28,height:28,borderRadius:"50%",border:`2px solid ${(family||assignee===p.name.toLowerCase())?p.color:"#e2e8f0"}`,background:(family||assignee===p.name.toLowerCase())?p.color:"#fff",color:(family||assignee===p.name.toLowerCase())?"#fff":"#94a3b8",fontWeight:800,fontSize:12,cursor:family?"default":"pointer",fontFamily:"inherit"}}>
            {p.initial}
          </button>
        ))}
      </div>
    </div>
    </SwipeRow>
  );
}

// ─── HOME LIGHTS ROW ─────────────────────────────────────────────────────────
function HomeLights() {
  const GROUPS = [
    { key: 'living', ids: ['living_room', 'kitchen', 'dining_room'], label: 'Living Area' },
    { key: 'bedroom', ids: ['bedroom'],               label: 'Bedroom'      },
    { key: 'tree',    ids: ['christmas_tree'],        label: 'Tree', tree: true },
  ];
  const [state, setState] = useState({ living: null, bedroom: null, tree: null });

  const load = useCallback(async () => {
    try {
      const devices = await fetch(`${API}/lights`).then(r => r.json());
      if (!Array.isArray(devices)) return;
      const next = { living: null, bedroom: null, tree: null };
      GROUPS.forEach(({ key, ids }) => {
        const grp = devices.filter(d => ids.includes(d.group) && !d.unreachable);
        if (grp.length) next[key] = grp.some(d => d.on);
      });
      setState(next);
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggle = async (key, ids) => {
    const next = !state[key];
    setState(s => ({ ...s, [key]: next }));
    try {
      await Promise.all(ids.map(id =>
        fetch(`${API}/lights/group/${id}/${next ? 'on' : 'off'}`, { method: 'POST' })
      ));
    } catch {}
    setTimeout(load, 800);
  };

  return (
    <div style={{ display:'flex', gap:10 }}>
      {GROUPS.filter(g => !g.tree || XMAS || state.tree !== null).map(({ key, ids, label, tree }) => {
        const on = state[key];
        if (tree) return (
          <button key={key} onClick={() => toggle(key, ids)} title="Christmas tree"
            style={{ flex:'1 1 0', minWidth:0, minHeight:54, display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              padding:'10px 10px', borderRadius:16, cursor:'pointer', fontFamily:'inherit', fontSize:14, fontWeight:700, transition:'all 0.15s',
              background: on ? HOLLY.pine : (XMAS ? HOLLY.ink : '#fff'),
              border: `2px solid ${on ? HOLLY.gold : (XMAS ? HOLLY.gold : '#e2e8f0')}`,
              boxShadow: on ? '0 0 0 3px rgba(203,160,82,0.35), 0 4px 16px rgba(19,61,48,0.45)' : '0 2px 6px rgba(0,0,0,0.07)',
              color: on || XMAS ? HOLLY.cream : '#475569' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2l4 6h-2.5l4 5.5H15l4.5 6h-15L9 13.5H6.5l4-5.5H8z" fill={on ? '#3E7A57' : 'none'}
                stroke={on ? HOLLY.gold : (XMAS ? HOLLY.gold : '#94a3b8')} strokeWidth="1.6" strokeLinejoin="round"/>
              <line x1="12" y1="19.5" x2="12" y2="22" stroke={on ? HOLLY.gold : (XMAS ? HOLLY.gold : '#94a3b8')} strokeWidth="2" strokeLinecap="round"/>
              {on && <><circle cx="10" cy="11" r="1" fill={HOLLY.gold}/><circle cx="14" cy="15" r="1" fill="#E04A4A"/><circle cx="10.5" cy="17" r="1" fill={HOLLY.cream}/></>}
            </svg>
            {label}
          </button>
        );
        return (
          <button key={key} onClick={() => toggle(key, ids)}
            style={{ flex:'1 1 0', minWidth:0, minHeight:54, display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              padding:'10px 10px', borderRadius:16, cursor:'pointer', fontFamily:'inherit',
              fontSize:14, fontWeight:700, transition:'all 0.15s',
              background: XMAS ? (on ? HOLLY.gold : HOLLY.ink) : (on ? 'linear-gradient(145deg,#fef08a,#fbbf24)' : '#fff'),
              border: XMAS ? `2px solid ${HOLLY.gold}` : (on ? '2px solid #f59e0b' : '2px solid #e2e8f0'),
              boxShadow: on ? (XMAS ? '0 4px 16px rgba(203,160,82,0.45)' : '0 4px 16px rgba(251,191,36,0.35), inset 0 1px 0 rgba(255,255,255,0.4)') : '0 2px 6px rgba(0,0,0,0.07)',
              color: XMAS ? (on ? HOLLY.ink : HOLLY.cream) : (on ? '#78350f' : '#475569') }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
              <path d="M9 21h6M12 3a6 6 0 016 6c0 2.22-1.2 4.16-3 5.2V17H9v-2.8C7.2 13.16 6 11.22 6 9a6 6 0 016-6z"
                stroke={XMAS ? (on ? HOLLY.ink : HOLLY.gold) : (on ? '#92400e' : '#94a3b8')} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                fill={on ? (XMAS ? 'rgba(255,255,255,0.35)' : 'rgba(253,230,138,0.6)') : 'none'}/>
            </svg>
            {label}
          </button>
        );
      })}
    </div>
  );
}

// ─── HOME PING ROW ────────────────────────────────────────────────────────────
function HomePing({ extra }) {
  const PEOPLE = [
    { who:'rabia', person:RABIA },
    { who:'clare', person:CLARE },
  ];
  const [states, setStates] = useState({ rabia:'idle', clare:'idle' });

  const ping = async (who) => {
    setStates(s => ({ ...s, [who]:'sending' }));
    try {
      const r = await fetch(`${API}/ping/${who}`, { method:'POST' });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed');
      setStates(s => ({ ...s, [who]:'sent' }));
      setTimeout(() => setStates(s => ({ ...s, [who]:'idle' })), 4000);
    } catch(e) {
      setStates(s => ({ ...s, [who]:'error' }));
      setTimeout(() => setStates(s => ({ ...s, [who]:'idle' })), 4000);
    }
  };

  return (
    <div style={{ display:'flex', gap:10 }}>
      {PEOPLE.map(({ who, person }) => {
        const st = states[who];
        const sending = st === 'sending';
        const sent    = st === 'sent';
        const err     = st === 'error';
        return (
          <button key={who} onClick={() => !sending && ping(who)} disabled={sending}
            style={{ flex:'1 1 0', minWidth:0, minHeight:54, display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              padding:'10px 10px', borderRadius:16, cursor: sending ? 'wait' : 'pointer',
              fontFamily:'inherit', fontSize:14, fontWeight:700, transition:'all 0.15s',
              background: sent ? '#16a34a' : err ? '#ef4444' : person.color,
              border: `2px solid ${sent ? '#15803d' : err ? '#dc2626' : person.color}`,
              boxShadow: sent || err ? 'none' : `0 4px 14px ${person.color}55, inset 0 1px 0 rgba(255,255,255,0.25)`,
              color: '#fff',
              opacity: sending ? 0.75 : 1 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8 19.79 19.79 0 01.05 2.18 2 2 0 012 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14v2.92z"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {sent ? '✓ Sent' : err ? 'Failed' : sending ? 'Pinging…' : `Ping ${person.name}`}
          </button>
        );
      })}
      {extra}
    </div>
  );
}

// ─── HOME TAB ─────────────────────────────────────────────────────────────────
// ─── CAT ENRICHMENT IDEA ─────────────────────────────────────────────────────
// One DIY idea at a time, shared by every device. Checking it off brings the next.
const ON_KIOSK = window.location.hostname === "localhost";
function HomeCatIdea({ bare = false } = {}) {
  const [data, setData] = useState(null);
  const [last, setLast] = useState(null); // idea just checked off, for Undo
  const [busy, setBusy] = useState(false);
  const [err,  setErr]  = useState(false);
  const [noPhoto, setNoPhoto] = useState(null); // idea whose photo failed to load
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    if (busyRef.current) return;
    try {
      const r = await fetch(`${API}/cat-ideas`);
      if (!r.ok) return;
      const d = await r.json();
      if (!busyRef.current) setData(d);
    } catch { /* keep showing the last idea */ }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, [load]);
  useEffect(() => { if (!last) return; const t = setTimeout(() => setLast(null), 8000); return () => clearTimeout(t); }, [last]);

  const act = async (idea, action) => {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true); setErr(false);
    try {
      const r = await fetch(`${API}/cat-ideas/${idea.id}/${action}`, { method:'POST' });
      if (!r.ok) throw new Error();
      setData(await r.json());
      setLast(action === 'done' ? idea : null);
    } catch { setErr(true); }
    busyRef.current = false; setBusy(false);
  };

  if (!data?.idea) return null;
  const { idea, tried, total } = data;
  return (
    <div style={bare ? {} : {...CARD,overflow:"hidden"}}>
      {bare ? <div style={{padding:"12px 18px 0",fontSize:13,color:"#64748b"}}>{tried} of {total} ideas tried</div> : (
      <div style={{background:`${ACCENT2}12`,padding:"14px 16px",display:"flex",alignItems:"center",gap:12}}>
        <div style={{width:48,height:48,borderRadius:"50%",background:ACCENT2,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><ellipse cx="5.5" cy="11" rx="2" ry="2.6"/><ellipse cx="9.5" cy="6.5" rx="2" ry="2.8"/><ellipse cx="14.5" cy="6.5" rx="2" ry="2.8"/><ellipse cx="18.5" cy="11" rx="2" ry="2.6"/><path d="M12 11.5c-3 0-5.5 3-5.5 5.5 0 1.8 1.3 2.8 2.8 2.8 1 0 1.7-.5 2.7-.5s1.7.5 2.7.5c1.5 0 2.8-1 2.8-2.8 0-2.5-2.5-5.5-5.5-5.5z"/></svg>
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:17,fontWeight:800,color:"#1e293b"}}>For the cats</div>
          <div style={{fontSize:12,color:"#64748b",marginTop:2}}>{tried} of {total} ideas tried</div>
        </div>
      </div>)}
      {idea.photo && noPhoto!==idea.id && (
        <img key={idea.id} src={`${API}/cat-photos/${idea.id}.jpg`} alt={`How ${idea.title} looks`} onError={()=>setNoPhoto(idea.id)}
          style={{display:"block",width:"100%",aspectRatio:"2 / 1",objectFit:"cover",objectPosition:"50% 70%"}}/>
      )}
      <button onClick={()=>act(idea,"done")} disabled={busy} aria-label={`Mark done: ${idea.title}`}
        style={{display:"flex",alignItems:"flex-start",gap:14,width:"100%",padding:"16px 18px",border:"none",background:"transparent",textAlign:"left",fontFamily:"inherit",cursor:"pointer",opacity:busy?0.5:1}}>
        <span style={{width:24,height:24,borderRadius:"50%",border:`2px solid ${ACCENT2}`,flexShrink:0,boxSizing:"border-box"}}/>
        <span style={{flex:1,minWidth:0}}>
          <span style={{display:"block",fontSize:16,fontWeight:700,color:"#1e293b",lineHeight:"24px"}}>{idea.title}</span>
          <span style={{display:"block",fontSize:14,color:"#334155",lineHeight:1.5,marginTop:4}}>{idea.how}</span>
          <span style={{display:"block",fontSize:13,color:"#64748b",lineHeight:1.5,marginTop:8}}><b>You need:</b> {idea.need}</span>
        </span>
      </button>
      <div style={{display:"flex",alignItems:"center",gap:12,padding:"0 10px 8px 56px",minHeight:48}}>
        <div style={{flex:1,minWidth:0,fontSize:13,color:"#64748b"}}>
          {/* The wall screen has no way back from another site, so only phones get a link */}
          {idea.by && <>Idea from {ON_KIOSK ? <b>@{idea.by}</b>
            : <a href={`https://www.tiktok.com/@${idea.by}/video/${idea.video}`} target="_blank" rel="noopener noreferrer" style={{color:ACCENT2,fontWeight:700}}>@{idea.by}</a>} on TikTok</>}
        </div>
        <button onClick={()=>act(idea,"skip")} disabled={busy} aria-label={`Skip for now: ${idea.title}`}
          style={{minHeight:44,padding:"0 16px",borderRadius:99,border:`1.5px solid ${ACCENT2}55`,background:"transparent",color:ACCENT2,fontWeight:700,fontSize:14,fontFamily:"inherit",cursor:"pointer",flexShrink:0,opacity:busy?0.5:1}}>
          Skip →
        </button>
      </div>
      {(last || err) && (
        <div style={{display:"flex",alignItems:"center",gap:12,padding:"0 18px",minHeight:48,borderTop:"1px solid #0000000d",fontSize:13,color:"#64748b"}}>
          <span style={{flex:1,minWidth:0}}>{err ? "Couldn't save that. Try again." : `Done: ${last.title}`}</span>
          {last && !err && <button onClick={()=>act(last,"undo")} style={{minHeight:44,padding:"0 12px",border:"none",background:"transparent",color:ACCENT2,fontWeight:700,fontSize:14,fontFamily:"inherit",cursor:"pointer"}}>Undo</button>}
        </div>
      )}
    </div>
  );
}

// ─── CATS CARD ───────────────────────────────────────────────────────────────
// Enrichment idea and each clicker-training plan as tabs on one card, so the
// home page doesn't need a long scroll. Both stay mounted so switching is instant.
function HomeCats() {
  const [tab, setTab] = useState(() => localStorage.getItem("catTab") || "ideas");
  const [plans, setPlans] = useState([]);
  useEffect(() => { localStorage.setItem("catTab", tab); }, [tab]);
  const planIdx = tab.startsWith("plan") ? Math.min(+tab.slice(4) || 0, Math.max(plans.length - 1, 0)) : null;
  const onTab = planIdx === null ? "ideas" : `plan${planIdx}`;
  const label = p => p.title.replace(/\s*training$/i, "");
  const tabs = [{ id:"ideas", text:"Ideas" }, ...plans.map((p,i) => ({ id:`plan${i}`, text:label(p) }))];
  return (
    <div style={{...CARD,overflow:"hidden"}}>
      <div style={{background:`${ACCENT2}12`,padding:"14px 16px 12px"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:44,height:44,borderRadius:"50%",background:ACCENT2,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><ellipse cx="5.5" cy="11" rx="2" ry="2.6"/><ellipse cx="9.5" cy="6.5" rx="2" ry="2.8"/><ellipse cx="14.5" cy="6.5" rx="2" ry="2.8"/><ellipse cx="18.5" cy="11" rx="2" ry="2.6"/><path d="M12 11.5c-3 0-5.5 3-5.5 5.5 0 1.8 1.3 2.8 2.8 2.8 1 0 1.7-.5 2.7-.5s1.7.5 2.7.5c1.5 0 2.8-1 2.8-2.8 0-2.5-2.5-5.5-5.5-5.5z"/></svg>
          </div>
          <div style={{fontSize:17,fontWeight:800,color:"#1e293b"}}>For the cats</div>
        </div>
        <div role="tablist" aria-label="Cat cards" style={{display:"flex",gap:8,marginTop:12,overflowX:"auto"}}>
          {tabs.map(t => {
            const on = t.id === onTab;
            return (
              <button key={t.id} role="tab" aria-selected={on} onClick={() => setTab(t.id)}
                style={{flex:"1 0 auto",minHeight:44,padding:"0 14px",borderRadius:99,fontFamily:"inherit",fontSize:14,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",
                  border:`1.5px solid ${on ? ACCENT2 : ACCENT2+"40"}`,background:on ? ACCENT2 : "transparent",color:on ? "#fff" : ACCENT2}}>
                {t.text}
              </button>
            );
          })}
        </div>
      </div>
      <div style={{display: onTab === "ideas" ? "block" : "none"}}><HomeCatIdea bare/></div>
      <div style={{display: onTab === "ideas" ? "none" : "block"}}><HomeCatTraining bare only={planIdx ?? 0} onCards={setPlans}/></div>
    </div>
  );
}

// ─── CLICKER TRAINING ────────────────────────────────────────────────────────
// Two training plans at a time. Steps tick off as you go (the current one shows
// its instructions); a plan stays until it is marked trained.
function HomeCatTraining({ bare = false, only = null, onCards } = {}) {
  const [cards, setCards] = useState([]);
  const [last,  setLast]  = useState(null); // { plan, slot } just finished, for Undo
  const [busy,  setBusy]  = useState(false);
  const [err,   setErr]   = useState(null);  // slot whose save failed
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    if (busyRef.current) return;
    try {
      const r = await fetch(`${API}/cat-training`);
      if (!r.ok) return;
      const d = await r.json();
      if (!busyRef.current) setCards(d.cards || []);
    } catch { /* keep showing what we have */ }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, [load]);
  useEffect(() => { if (!last) return; const t = setTimeout(() => setLast(null), 15000); return () => clearTimeout(t); }, [last]);
  useEffect(() => { if (onCards) onCards(cards); }, [cards, onCards]);

  const post = async (slot, url, body, after) => {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true); setErr(null);
    try {
      const r = await fetch(`${API}/cat-training/${url}`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body||{}) });
      if (!r.ok) throw new Error();
      setCards((await r.json()).cards || []);
      if (after) after();
    } catch { setErr(slot); }
    busyRef.current = false; setBusy(false);
  };

  if (!cards.length) return null;
  const tick = (on) => (
    <span style={{width:24,height:24,borderRadius:"50%",border:`2px solid ${ACCENT3}`,background:on?ACCENT3:"transparent",flexShrink:0,boxSizing:"border-box",display:"flex",alignItems:"center",justifyContent:"center"}}>
      {on && <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><polyline points="4 13 10 18 20 6" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
    </span>
  );
  return (
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,320px),1fr))",gap:16}}>
        {cards.map((c,slot) => {
          if (only !== null && slot !== only) return null;
          const now = c.steps.findIndex((_,i) => !c.checked.includes(i));
          return (
            <div key={c.id} style={bare ? {display:"flex",flexDirection:"column"} : {...CARD,overflow:"hidden",display:"flex",flexDirection:"column"}}>
              <div style={{background:`${ACCENT3}14`,padding:"14px 18px"}}>
                <div style={{fontSize:12,fontWeight:700,color:ACCENT3}}>Clicker training · {c.checked.length} of {c.steps.length} steps</div>
                <div style={{fontSize:18,fontWeight:800,color:"#1e293b",marginTop:2}}>{c.title}</div>
                <div style={{fontSize:13,color:"#475569",lineHeight:1.45,marginTop:4}}>{c.note}</div>
              </div>
              <div style={{flex:1,padding:"6px 0"}}>
                {c.steps.map((s,i) => {
                  const on = c.checked.includes(i);
                  return (
                    <button key={i} role="checkbox" aria-checked={on} disabled={busy} onClick={()=>post(slot, `${c.id}/steps/${i}`, {checked:!on})}
                      style={{display:"flex",alignItems:"flex-start",gap:14,width:"100%",minHeight:44,padding:"10px 18px",border:"none",background:i===now?`${ACCENT}1f`:"transparent",textAlign:"left",fontFamily:"inherit",cursor:"pointer"}}>
                      {tick(on)}
                      <span style={{flex:1,minWidth:0}}>
                        <span style={{display:"block",fontSize:15,lineHeight:"24px",fontWeight:i===now?700:500,color:on?"#64748b":"#1e293b",textDecoration:on?"line-through":"none"}}>{i+1}. {s.t}</span>
                        {i===now && <span style={{display:"block",fontSize:14,color:"#334155",lineHeight:1.5,marginTop:3}}>{s.how}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button onClick={()=>post(slot, `${c.id}/done`, null, ()=>setLast({plan:c,slot}))} disabled={busy}
                style={{margin:"4px 18px 18px",minHeight:48,borderRadius:14,border:`2px solid ${ACCENT3}`,background:now<0?ACCENT3:"transparent",color:now<0?"#fff":ACCENT3,fontSize:15,fontWeight:700,fontFamily:"inherit",cursor:"pointer"}}>
                Trained, show the next one
              </button>
              {(err===slot || last?.slot===slot) && (
                <div style={{display:"flex",alignItems:"center",gap:12,padding:"0 18px 12px",minHeight:44,fontSize:14,color:"#334155"}}>
                  <span style={{flex:1,minWidth:0}}>{err===slot ? "Couldn't save that. Try again." : `Trained: ${last.plan.title}`}</span>
                  {last?.slot===slot && <button onClick={()=>post(slot, `${last.plan.id}/undo`, null, ()=>setLast(null))} style={{minHeight:44,padding:"0 12px",border:"none",background:"transparent",color:ACCENT3,fontWeight:700,fontSize:14,fontFamily:"inherit",cursor:"pointer"}}>Undo</button>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Local YYYY-MM-DD, `days` from today.
const isoDay = (days = 0) => { const d = new Date(); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
// Opens the calendar on any tap in the field, not just on the small icon.
const openPicker = e => { try { e.currentTarget.showPicker(); } catch {} };

// ─── HOME QUICK-ADD SHEET ────────────────────────────────────────────────────
function QuickAddSheet({ projs, uidMap, onAdd, onClose }) {
  const groceriesProj = projs.find(p => p.name.toLowerCase() === "groceries");
  const dests = [
    { id:"task",    label:"Task",    color:ACCENT2 },
    { id:"rabia",   label:"Rabia",   color:RABIA.color },
    { id:"clare",   label:"Clare",   color:CLARE.color },
    groceriesProj && { id:"grocery", label:"Grocery", color:GROCERY },
  ].filter(Boolean);

  const [mode,   setMode]   = useState("type");
  const [text,   setText]   = useState("");
  const [dest,   setDest]   = useState("rabia");
  const [when,   setWhen]   = useState(() => isoDay(1)); // YYYY-MM-DD
  const [status, setStatus] = useState("idle"); // idle|reading|error
  const [saving, setSaving] = useState(false);
  const reqId = useRef(0);

  const read = async strokes => {
    const id = ++reqId.current;
    setStatus("reading");
    try {
      const t = await recognizeInk(strokes, ink.canvasRef.current);
      if (id === reqId.current) { setText(t); setStatus("idle"); }
      return t;
    } catch {
      if (id === reqId.current) setStatus("error");
      return "";
    }
  };
  const ink = useInk(read);

  const clearInk = () => { reqId.current++; ink.clear(); setText(""); setStatus("idle"); };

  const submit = async () => {
    if (saving) return;
    let content = text.trim();
    if (!content && mode === "draw" && ink.strokeCount) content = (await read([...ink.strokesRef.current])).trim();
    if (!content) return;
    const body = { content };
    if (dest === "grocery") body.project_id = groceriesProj.id;
    else {
      body.due_date = when;
      if (dest === "rabia" || dest === "clare") body.assignee_id = dest;
    }
    setSaving(true);
    await onAdd(body);
    onClose();
  };

  const destColor = dests.find(d => d.id === dest)?.color || ACCENT2;
  const canAdd = !saving && (text.trim() || (mode === "draw" && ink.strokeCount > 0));
  const sheetBg = XMAS ? CARD.background : "#fff";
  const inkBg   = XMAS ? "#FFFDF8" : "#f8fafc";
  const lineCol = XMAS ? "#DFCBA6" : "#e2e8f0";
  const textCol = XMAS ? HOLLY.ink : "#1e293b";
  const mutedCol = XMAS ? "#8A7A62" : "#94a3b8";

  const tabBtn = (id, label) => (
    <button onClick={() => setMode(id)}
      style={{padding:"10px 18px",borderRadius:12,border:"none",fontFamily:"inherit",fontSize:15,fontWeight:700,cursor:"pointer",
        background: mode === id ? textCol : "transparent", color: mode === id ? sheetBg : mutedCol}}>
      {label}
    </button>
  );

  // Portal to <body> so the sheet sits above the bottom tab bar; it scrolls when taller than the screen (phones).
  return createPortal(
    <div style={{position:"fixed",inset:0,zIndex:1000,background:"rgba(0,0,0,0.45)",display:"flex",alignItems:"flex-end",justifyContent:"center",fontFamily:"'DM Sans','Inter','Ubuntu','Noto Sans',system-ui,sans-serif"}}
         onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{width:"100%",maxWidth:760,maxHeight:"calc(100dvh - 24px)",overflowY:"auto",overscrollBehavior:"contain",WebkitOverflowScrolling:"touch",touchAction:"pan-y",background:sheetBg,borderRadius:"24px 24px 0 0",padding:"22px 24px calc(env(safe-area-inset-bottom, 0px) + 32px)",boxShadow:"0 -8px 40px rgba(0,0,0,0.18)",display:"flex",flexDirection:"column",gap:16}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{fontSize:20,fontWeight:800,color:textCol}}>Add</div>
          <div style={{display:"flex",gap:4,padding:4,borderRadius:14,border:`1.5px solid ${lineCol}`}}>
            {tabBtn("type", "⌨ Type")}
            {tabBtn("draw", "✏️ Write")}
          </div>
        </div>

        <div style={{display: mode === "draw" ? "flex" : "none", flexDirection:"column", gap:10}}>
          <div style={{position:"relative"}}>
            <canvas {...ink.canvasProps}
              style={{width:"100%",height:240,background:inkBg,borderRadius:16,border:`2px solid ${lineCol}`,touchAction:"none",cursor:"crosshair",display:"block"}}/>
            <canvas {...ink.predictProps}
              style={{position:"absolute",left:2,top:2,width:"calc(100% - 4px)",height:236,pointerEvents:"none"}}/>
            {ink.strokeCount === 0 && (
              <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"none",fontSize:18,color:mutedCol}}>
                Write here with the pen
              </div>
            )}
            {ink.strokeCount > 0 && (
              <button onClick={clearInk}
                style={{position:"absolute",top:10,right:10,padding:"8px 14px",borderRadius:10,border:`1.5px solid ${lineCol}`,background:sheetBg,color:mutedCol,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
                Clear
              </button>
            )}
          </div>
          <input value={status === "reading" ? "" : text} onChange={e => setText(e.target.value)}
            placeholder={status === "reading" ? "Reading…" : status === "error" ? "Couldn't read that — try again or fix it here" : "Your writing shows up here"}
            style={{padding:"14px 16px",borderRadius:14,border:`2px solid ${text ? destColor : lineCol}`,fontSize:20,fontFamily:"inherit",outline:"none",background:inkBg,color:textCol}}/>
        </div>

        {mode === "type" && (
          <textarea autoFocus value={text} onChange={e => setText(e.target.value)} rows={3}
            placeholder="e.g. call the dentist, milk…"
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
            style={{width:"100%",padding:18,borderRadius:16,border:`2.5px solid ${destColor}`,fontSize:22,fontFamily:"inherit",outline:"none",color:textCol,background:inkBg,resize:"none",lineHeight:1.5,boxSizing:"border-box"}}/>
        )}

        <div>
          <div style={{fontSize:12,fontWeight:800,letterSpacing:1.5,textTransform:"uppercase",color:mutedCol,marginBottom:8}}>Add to</div>
          <div style={{display:"flex",gap:10}}>
            {dests.map(d => {
              const on = dest === d.id;
              return (
                <button key={d.id} onClick={() => setDest(d.id)}
                  style={{flex:1,minHeight:60,borderRadius:16,fontFamily:"inherit",fontSize:17,fontWeight:800,cursor:"pointer",
                    border:`2px solid ${d.color}`, background: on ? d.color : "transparent", color: on ? "#fff" : d.color}}>
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        {dest !== "grocery" && (
          <div>
            <div style={{fontSize:12,fontWeight:800,letterSpacing:1.5,textTransform:"uppercase",color:mutedCol,marginBottom:8}}>Due</div>
            <div style={{display:"flex",gap:10}}>
              {[[isoDay(0),"Today"],[isoDay(1),"Tomorrow"]].map(([id,label]) => {
                const on = when === id;
                return (
                  <button key={id} onClick={() => setWhen(id)}
                    style={{flex:1,minHeight:52,borderRadius:16,fontFamily:"inherit",fontSize:16,fontWeight:800,cursor:"pointer",
                      border:`2px solid ${textCol}`, background: on ? textCol : "transparent", color: on ? sheetBg : textCol}}>
                    {label}
                  </button>
                );
              })}
              <input type="date" value={when} min={isoDay(0)} onClick={openPicker}
                onChange={e => e.target.value && setWhen(e.target.value)}
                style={{flex:1.3,minHeight:52,borderRadius:16,padding:"0 12px",fontFamily:"inherit",fontSize:16,fontWeight:800,cursor:"pointer",
                  border:`2px solid ${textCol}`,
                  background: when !== isoDay(0) && when !== isoDay(1) ? textCol : "transparent",
                  color: when !== isoDay(0) && when !== isoDay(1) ? sheetBg : textCol, colorScheme:"light"}}/>
            </div>
          </div>
        )}

        <div style={{fontSize:13,color:mutedCol,marginTop:-6}}>Separate with commas to add several at once.</div>

        <div style={{display:"flex",gap:12}}>
          <button onClick={onClose}
            style={{padding:"18px 24px",borderRadius:16,border:`1.5px solid ${lineCol}`,background:"transparent",color:mutedCol,fontWeight:700,fontSize:16,cursor:"pointer",fontFamily:"inherit",minHeight:60}}>
            Cancel
          </button>
          <button onClick={submit} disabled={!canAdd}
            style={{flex:1,padding:18,borderRadius:16,border:"none",background:destColor,color:"#fff",fontWeight:800,fontSize:18,cursor:canAdd?"pointer":"not-allowed",fontFamily:"inherit",opacity:canAdd?1:0.5,minHeight:60}}>
            {saving ? "Adding…" : `Add to ${dests.find(d => d.id === dest)?.label}`}
          </button>
        </div>
      </div>
    </div>
  , document.body);
}

function HomeTab({ evts, tasks, projs, wx, authOk, onCompleteTask, onDeleteTask, onSetTab, wide, uidMap, onAddTask }) {
  const today = new Date(); today.setHours(0,0,0,0);
  const [quickAdd, setQuickAdd] = useState(false);
  const todayStr = today.toISOString().slice(0,10);

  const groceriesProj    = projs.find(p=>p.name.toLowerCase()==="groceries");
  const rabiaPersonalProj= projs.find(p=>p.name.toLowerCase()==="rabia's personal");
  const groceryTasks     = groceriesProj ? tasks.filter(t=>!t.checked && t.project_id===groceriesProj.id) : [];

  const todayEvts = evts.filter(e=>{
    const s=new Date(e.start); s.setHours(0,0,0,0);
    return s.getTime()===today.getTime();
  }).sort((a,b)=>{
    if(a.allDay&&!b.allDay) return -1; if(!a.allDay&&b.allDay) return 1;
    return new Date(a.start)-new Date(b.start);
  });
  const rabiaEvts = todayEvts.filter(e=>e.calendar==="Rabia");
  const clareEvts = todayEvts.filter(e=>e.calendar==="Clare");

  const nonGrocToday = tasks.filter(t=>!t.checked && t.due?.date===todayStr && t.project_id!==groceriesProj?.id);
  const rabiaTasks  = nonGrocToday.filter(t=>{ const a=uidMap?.[t.responsible_uid]; return a==="rabia"&&t.project_id!==rabiaPersonalProj?.id; });
  const clareTasks  = nonGrocToday.filter(t=>{ const a=uidMap?.[t.responsible_uid]; return a==="clare"; });
  const familyTasks = nonGrocToday.filter(t=>{ const a=uidMap?.[t.responsible_uid]; return isFamily(t)||(!a&&t.project_id!==rabiaPersonalProj?.id); });
  const rabiaPersonalTasks = rabiaPersonalProj ? tasks.filter(t=>!t.checked && t.project_id===rabiaPersonalProj.id && t.due?.date===todayStr) : [];

  // Overdue tasks (due before today, not completed)
  const overdueTasks = tasks.filter(t=>{
    if(!t.due?.date||t.checked) return false;
    if(t.project_id===groceriesProj?.id) return false;
    return new Date(t.due.date+'T12:00:00') < today;
  });
  const overdueRabia  = overdueTasks.filter(t=>{ const a=uidMap?.[t.responsible_uid]; return a==="rabia"&&t.project_id!==rabiaPersonalProj?.id; });
  const overdueClare  = overdueTasks.filter(t=>{ const a=uidMap?.[t.responsible_uid]; return a==="clare"; });
  const overdueFamily = overdueTasks.filter(t=>{ const a=uidMap?.[t.responsible_uid]; return isFamily(t)||(!a&&t.project_id!==rabiaPersonalProj?.id); });

  // ── Column builder ────────────────────────────────────────────────────────
  const CalIcon = ({color}) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="4" width="18" height="18" rx="3" stroke={color} strokeWidth="2"/>
      <line x1="8" y1="2" x2="8" y2="6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <line x1="16" y1="2" x2="16" y2="6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <line x1="3" y1="10" x2="21" y2="10" stroke={color} strokeWidth="1.5"/>
    </svg>
  );
  const TaskIcon = ({color}) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke={color} strokeWidth="2"/>
      <line x1="8" y1="9" x2="16" y2="9" stroke={color} strokeWidth="1.5"/>
      <line x1="8" y1="13" x2="13" y2="13" stroke={color} strokeWidth="1.5"/>
    </svg>
  );

  const makeCol = (person, myEvts, myTasks, personalTasks=[], growable=false, myOverdue=[]) => {
    if (!myEvts.length && !myTasks.length && !personalTasks.length && !myOverdue.length) return null;
    const pKey  = person.name.toLowerCase();
    return (
      <div style={{display:"flex",flexDirection:"column",gap:12,...(growable?{height:"100%"}:{})}}>
        {/* Overdue */}
        {myOverdue.length>0 && (
          <div style={{...CARD,overflow:"hidden",border:"2px solid #fca5a550"}}>
            <div style={{padding:"8px 14px",borderBottom:"1px solid #fef2f2",background:"#fef2f2",display:"flex",alignItems:"center",gap:8}}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#ef4444" strokeWidth="2"/><line x1="12" y1="8" x2="12" y2="13" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="16.5" r="1" fill="#ef4444"/></svg>
              <div style={{fontSize:12,fontWeight:700,color:"#ef4444"}}>{person.name} · Overdue</div>
              <span style={{fontSize:11,color:"#fca5a8",marginLeft:2}}>{myOverdue.length}</span>
            </div>
            {myOverdue.map(t=><HomeDailyTaskRow key={t.id} task={t} onComplete={onCompleteTask} onDelete={onDeleteTask} uidMap={uidMap}/>)}
          </div>
        )}

        {/* Due today — shown near top so it's always visible */}
        {myTasks.length>0 && (
          <div style={{...CARD,overflow:"hidden"}}>
            <div style={{padding:"10px 14px",borderBottom:"1px solid #f1f5f9",background:"#fafafa",display:"flex",alignItems:"center",gap:8}}>
              <TaskIcon color={person.color}/>
              <div style={{fontSize:12,fontWeight:700,color:"#1e293b"}}>{person.name} · Due Today</div>
              <span style={{fontSize:11,color:"#94a3b8",marginLeft:2}}>{myTasks.length}</span>
            </div>
            {myTasks.map(t=><HomeDailyTaskRow key={t.id} task={t} onComplete={onCompleteTask} onDelete={onDeleteTask} uidMap={uidMap}/>)}
          </div>
        )}

        {/* Personal project tasks */}
        {personalTasks.length>0 && (
          <div style={{...CARD,overflow:"hidden"}}>
            <div style={{padding:"10px 14px",borderBottom:"1px solid #f1f5f9",background:`linear-gradient(135deg,${person.color}10,${person.color}05)`,display:"flex",alignItems:"center",gap:8}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke={person.color} strokeWidth="2"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={person.color} strokeWidth="2" strokeLinecap="round"/></svg>
              <div style={{fontSize:12,fontWeight:700,color:"#1e293b"}}>{person.name} · Personal</div>
              <span style={{fontSize:11,color:"#94a3b8",marginLeft:2}}>{personalTasks.length}</span>
            </div>
            {personalTasks.map(t=><HomeDailyTaskRow key={t.id} task={t} onComplete={onCompleteTask} onDelete={onDeleteTask} uidMap={uidMap}/>)}
          </div>
        )}

        {/* Calendar events — only shown when there are events today */}
        {myEvts.length>0 && (
          <div style={{...CARD,overflow:"hidden",...(growable?{flex:1,display:"flex",flexDirection:"column",minHeight:0}:{})}}>
            <div style={{padding:"10px 14px",borderBottom:"1px solid #f1f5f9",background:"#fafafa",display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
              <CalIcon color={person.color}/>
              <div style={{fontSize:12,fontWeight:700,color:"#1e293b"}}>{person.name} · Today</div>
              {authOk===false && <a href="/api/auth/google" target="_blank" rel="noreferrer" style={{fontSize:10,color:person.color,fontWeight:600,marginLeft:"auto"}}>Connect →</a>}
            </div>
            {growable
              ? <div style={{flex:1,overflowY:"auto",minHeight:60}}>
                  {myEvts.map((e,i)=>(
                    <div key={e.id} style={{display:"flex",alignItems:"center",gap:8,padding:"9px 14px",borderBottom:i<myEvts.length-1?"1px solid #f8fafc":"none"}}>
                      <div style={{width:3,alignSelf:"stretch",minHeight:28,borderRadius:99,background:e.color,flexShrink:0}}/>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:13,fontWeight:600,color:"#1e293b",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{e.title}</div>
                        <div style={{fontSize:11,color:"#94a3b8"}}>{e.allDay?"All day":fmtFull12(e.start)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              : myEvts.map((e,i)=>(
                  <div key={e.id} style={{display:"flex",alignItems:"center",gap:8,padding:"9px 14px",borderBottom:i<myEvts.length-1?"1px solid #f8fafc":"none"}}>
                    <div style={{width:3,alignSelf:"stretch",minHeight:28,borderRadius:99,background:e.color,flexShrink:0}}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:12,fontWeight:600,color:"#1e293b",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{e.title}</div>
                      <div style={{fontSize:11,color:"#94a3b8"}}>{e.allDay?"All day":fmtFull12(e.start)}</div>
                    </div>
                  </div>
                ))
            }
          </div>
        )}
      </div>
    );
  };

  // ── Family column (narrow) ────────────────────────────────────────────────
  const hasFamilyContent = familyTasks.length > 0 || overdueFamily.length > 0;
  const familyCol = hasFamilyContent ? (
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      {overdueFamily.length>0 && (
        <div style={{...CARD,overflow:"hidden",border:"2px solid #fca5a550"}}>
          <div style={{padding:"8px 14px",borderBottom:"1px solid #fef2f2",background:"#fef2f2",display:"flex",alignItems:"center",gap:8}}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#ef4444" strokeWidth="2"/><line x1="12" y1="8" x2="12" y2="13" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="16.5" r="1" fill="#ef4444"/></svg>
            <div style={{fontSize:12,fontWeight:700,color:"#ef4444"}}>Family · Overdue</div>
            <span style={{fontSize:11,color:"#fca5a8",marginLeft:2}}>{overdueFamily.length}</span>
          </div>
          {overdueFamily.map(t=><HomeDailyTaskRow key={t.id} task={t} onComplete={onCompleteTask} onDelete={onDeleteTask} uidMap={uidMap}/>)}
        </div>
      )}
      {familyTasks.length>0 && (
        <div style={{...CARD,overflow:"hidden"}}>
          <div style={{padding:"10px 14px",borderBottom:"1px solid #f1f5f9",background:"#fafafa",display:"flex",alignItems:"center",gap:8}}>
            <TaskIcon color="#6366f1"/>
            <div style={{fontSize:12,fontWeight:700,color:"#1e293b"}}>Family · Due Today</div>
            <span style={{fontSize:11,color:"#94a3b8",marginLeft:2}}>{familyTasks.length}</span>
          </div>
          {familyTasks.map(t=><HomeDailyTaskRow key={t.id} task={t} onComplete={onCompleteTask} onDelete={onDeleteTask} uidMap={uidMap}/>)}
        </div>
      )}
    </div>
  ) : null;

  const grocCard = (groceriesProj && groceryTasks.length > 0) ? (
    <div style={{...CARD,overflow:"hidden",border:"1px solid #bbf7d040"}}>
      {/* Header matches the person-column header style */}
      <div style={{background:`${GROCERY}12`,padding:"14px 16px",display:"flex",alignItems:"center",gap:12}}>
        <div style={{width:48,height:48,borderRadius:"50%",background:GROCERY,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round"/><line x1="3" y1="6" x2="21" y2="6" stroke="#fff" strokeWidth="1.8"/><path d="M16 10a4 4 0 01-8 0" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/></svg>
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:17,fontWeight:800,color:"#1e293b"}}>Groceries</div>
          <div style={{fontSize:11,color:"#94a3b8",marginTop:2}}>{groceryTasks.length} item{groceryTasks.length!==1?"s":""}</div>
        </div>
        <button onClick={()=>onSetTab("groceries")} style={{fontSize:11,padding:"4px 10px",borderRadius:99,border:`1px solid ${GROCERY}40`,background:"transparent",color:GROCERY,cursor:"pointer",fontFamily:"inherit",fontWeight:600}}>See all →</button>
      </div>
      {/* Items */}
      {groceryTasks.length===0
        ? <div style={{padding:"14px 18px",fontSize:13,color:"#94a3b8"}}>All clear! 🛒</div>
        : groceryTasks.slice(0,8).map((t,i)=>(
          <SwipeRow key={t.id} onSwipeRight={()=>onCompleteTask(t, "")} onSwipeLeft={()=>onDeleteTask(t)}>
          <div onClick={()=>onCompleteTask(t, "")}
            style={{display:"flex",alignItems:"center",padding:"0 18px",minHeight:56,borderBottom:i<Math.min(groceryTasks.length,8)-1?"1px solid #f8fafc":"none",gap:14,cursor:"pointer"}}>
            <div style={{width:24,height:24,borderRadius:"50%",border:`2px solid ${GROCERY}`,flexShrink:0}}/>
            <div style={{fontSize:14,color:"#1e293b",fontWeight:500}}>{t.content}</div>
          </div>
          </SwipeRow>
        ))
      }
      {groceryTasks.length>8 && <div style={{padding:"10px 18px",fontSize:12,color:"#94a3b8"}}>+{groceryTasks.length-8} more items</div>}
    </div>
  ) : null;

  const quickAddModal = quickAdd && <QuickAddSheet projs={projs} uidMap={uidMap} onAdd={onAddTask} onClose={()=>setQuickAdd(false)}/>;

  const fabRow = (
    <button onClick={()=>setQuickAdd(true)}
      aria-label="Add a task or grocery"
      style={{flex:"1 1 0",minWidth:0,minHeight:54,display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:"10px 10px",borderRadius:16,
        border:`2px solid ${XMAS?HOLLY.gold:ACCENT}`,
        background:XMAS?HOLLY.gold:ACCENT,color:XMAS?HOLLY.ink:"#fff",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit",
        boxShadow:XMAS?"0 4px 14px rgba(203,160,82,0.35)":"0 4px 14px rgba(0,0,0,0.12)"}}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/></svg>
      Add
    </button>
  );

  if(wide) return (
    <>
      <div style={{display:"flex",flexDirection:"column",gap:16}}>
        <HomeLights/>
        <HomePing extra={fabRow}/>
        {makeCol(RABIA, rabiaEvts, rabiaTasks, rabiaPersonalTasks, false, overdueRabia)}
        {makeCol(CLARE, clareEvts, clareTasks, [], false, overdueClare)}
        {hasFamilyContent && familyCol}
        {grocCard}
        <HomeCats/>
      </div>
      {quickAddModal}
    </>
  );

  return (
    <>
      <div style={{display:"flex",flexDirection:"column",gap:16}}>
        <HomeLights/>
        <HomePing extra={fabRow}/>
        {makeCol(RABIA, rabiaEvts, rabiaTasks, rabiaPersonalTasks, false, overdueRabia)}
        {makeCol(CLARE, clareEvts, clareTasks, [], false, overdueClare)}
        {hasFamilyContent && familyCol}
        {grocCard}
        <HomeCats/>
      </div>
      {quickAddModal}
    </>
  );
}

// ─── TASKS TAB ────────────────────────────────────────────────────────────────
function TasksTab({ tasks, projs, onComplete, onDelete, onAdd, reload, uidMap }) {
  const [adding, setAdding]   = useState(null); // project_id being added to
  const [newContent, setNewContent] = useState("");
  const [newDue,     setNewDue]     = useState(() => isoDay(1)); // YYYY-MM-DD, tomorrow by default
  const [assignee,   setAssignee]   = useState("");
  const [hwPanel,    setHwPanel]    = useState(false);

  const grouped = {};
  projs.forEach(p=>{ grouped[p.id]={ proj:p, tasks:[] }; });
  tasks.forEach(t=>{ if(grouped[t.project_id]) grouped[t.project_id].tasks.push(t); });

  const doAdd = async (projectId) => {
    if(!newContent.trim()) return;
    const body = { content:newContent, project_id:projectId };
    if(newDue) body.due_date=newDue;
    if(assignee) body.assignee_id=assignee;
    await onAdd(body);
    setNewContent(""); setNewDue(isoDay(1)); setAdding(null);
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {Object.values(grouped).map(({proj,tasks:pt})=>{
        const projColor = "#64748b";
        return (
          <div key={proj.id} style={{...CARD, overflow:"hidden"}}>
            {/* Project header */}
            <div style={{padding:"16px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #f1f5f9",background:"#fafafa"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{fontSize:13,fontWeight:800,color:projColor}}>{proj.name}</div>
                <span style={{fontSize:12,color:"#94a3b8",fontWeight:600}}>{pt.length} tasks</span>
              </div>
              <button onClick={()=>{ setAdding(adding===proj.id?null:proj.id); setAssignee(proj.id==="groceries"?"":"rabia"); }} style={{width:36,height:36,borderRadius:"50%",border:"none",background:projColor,color:"#fff",fontSize:20,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",lineHeight:1,fontFamily:"inherit"}}>+</button>
            </div>

            {/* Add row */}
            {adding===proj.id && (
              <div style={{padding:"12px 20px",background:"#f8fafc",borderBottom:"1px solid #f1f5f9",display:"flex",flexDirection:"column",gap:10}}>
                <div style={{display:"flex",gap:8}}>
                  <input autoFocus value={newContent} onChange={e=>setNewContent(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doAdd(proj.id)}
                    inputMode="text" placeholder="Task name (commas add several)…" style={{flex:1,padding:"12px 16px",borderRadius:14,border:"1.5px solid #e2e8f0",fontSize:15,fontFamily:"inherit",outline:"none",background:"#fff",color:"#1e293b"}}/>
                  <button onClick={()=>setHwPanel(true)} title="Write with stylus"
                    style={{padding:"12px 14px",borderRadius:14,border:"1.5px solid #e2e8f0",background:"#f8fafc",color:"#6366f1",fontSize:18,cursor:"pointer",lineHeight:1}}>✏️</button>
                </div>
                {hwPanel && <HandwritingPanel onDone={text=>{setNewContent(text);setHwPanel(false);}} onCancel={()=>setHwPanel(false)}/>}
                <div style={{display:"flex",gap:8}}>
                  <input type="date" value={newDue} min={isoDay(0)} onClick={openPicker} onChange={e=>setNewDue(e.target.value)} title="Due date" style={{flex:1,cursor:"pointer",padding:"10px 14px",borderRadius:14,border:"1.5px solid #e2e8f0",fontSize:13,fontFamily:"inherit",outline:"none",background:"#fff",color:"#1e293b"}}/>
                  <div style={{display:"flex",gap:6}}>
                    {[RABIA,CLARE].map(p=>(
                      <button key={p.name} onClick={()=>setAssignee(a=>a===p.name.toLowerCase()?"":p.name.toLowerCase())} style={{width:40,height:40,borderRadius:"50%",border:`3px solid ${assignee===p.name.toLowerCase()?p.color:"#e2e8f0"}`,background:assignee===p.name.toLowerCase()?p.color:"#fff",color:assignee===p.name.toLowerCase()?"#fff":p.color,fontWeight:800,fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>{p.initial}</button>
                    ))}
                  </div>
                  <button onClick={()=>doAdd(proj.id)} style={{padding:"10px 20px",borderRadius:14,border:"none",background:projColor,color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>Add</button>
                  <button onClick={()=>setAdding(null)} style={{padding:"10px 16px",borderRadius:14,border:"1px solid #e2e8f0",background:"#fff",color:"#64748b",fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>✕</button>
                </div>
              </div>
            )}

            {/* Task rows */}
            {pt.length===0 && (
              <div style={{padding:"20px",textAlign:"center",color:"#94a3b8",fontSize:14}}>No tasks — tap + to add one</div>
            )}
            {pt.map(t=>(
              <TaskRow key={t.id} task={t} projColor={projColor} onComplete={onComplete} onDelete={onDelete} uidMap={uidMap}/>
            ))}
          </div>
        );
      })}

      {projs.length===0 && (
        <div style={{...CARD,padding:"32px 24px",textAlign:"center",color:"#94a3b8",fontSize:15}}>Loading lists…</div>
      )}
    </div>
  );
}

function TaskRow({ task, projColor, onComplete, onDelete, uidMap }) {
  const mapped = uidMap?.[task.responsible_uid] || "";
  const [assignee, setAssignee] = useState(mapped);
  const [done, setDone] = useState(false);
  useEffect(()=>{ if(mapped && !assignee) setAssignee(mapped); }, [mapped]);

  const family = isFamily(task);
  const complete = () => {
    const eff = family ? "family" : assignee;
    setDone(true); onComplete(task, eff);
  };
  const due = fmtDue(task.due?.date);

  return (
    <SwipeRow onSwipeRight={complete} onSwipeLeft={()=>onDelete(task)}>
    <div style={{display:"flex",alignItems:"center",padding:"10px 20px",minHeight:60,borderBottom:"1px solid #f8fafc",gap:14,opacity:done?0.35:1,transition:"opacity 0.3s"}}>
      <button onClick={complete} style={{width:26,height:26,borderRadius:"50%",border:`2.5px solid ${projColor}`,background:"transparent",cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.15s"}}>
        {done && <div style={{width:10,height:10,borderRadius:"50%",background:projColor}}/>}
      </button>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:15,color:"#1e293b",fontWeight:500,lineHeight:1.35,textDecoration:done?"line-through":"none",overflowWrap:"anywhere"}}>{task.content}</div>
        {due && <span style={{fontSize:11,fontWeight:700,color:due.color}}>{due.label}</span>}
      </div>
      <div style={{display:"flex",gap:5,flexShrink:0,alignItems:"center"}}>
        {family && <span style={{width:28,height:28,borderRadius:"50%",background:"#6366f1",color:"#fff",fontWeight:800,fontSize:11,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>F</span>}
        {[RABIA,CLARE].map(p=>(
          <button key={p.name} onClick={()=>!family&&setAssignee(a=>a===p.name.toLowerCase()?"":p.name.toLowerCase())} style={{width:28,height:28,borderRadius:"50%",border:`2px solid ${(family||assignee===p.name.toLowerCase())?p.color:"#e2e8f0"}`,background:(family||assignee===p.name.toLowerCase())?p.color:"#fff",color:(family||assignee===p.name.toLowerCase())?"#fff":"#94a3b8",fontWeight:800,fontSize:12,cursor:family?"default":"pointer",fontFamily:"inherit"}}>{p.initial}</button>
        ))}
        <button onClick={()=>onDelete(task)} style={{width:28,height:28,borderRadius:"50%",border:"1px solid #fee2e2",background:"#fff5f5",color:"#ef4444",fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>×</button>
      </div>
    </div>
    </SwipeRow>
  );
}

// ─── CALENDAR TAB ─────────────────────────────────────────────────────────────
function CalendarTab({ evts, authOk, calErrors=[], reload }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm]       = useState({ title:"", date:"", startTime:"", endTime:"", who:"rabia" });
  const [saving, setSaving]   = useState(false);

  const today = new Date(); today.setHours(0,0,0,0);
  const days  = Array.from({length:7},(_,i)=>{ const d=new Date(today); d.setDate(today.getDate()+i); return d; });
  const DAY   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const HOURS = [7,8,9,10,11,12,13,14,15,16,17,18,19,20];

  const evtsAt = (day,hr) => evts.filter(e=>{
    if(e.allDay) return false;
    const s=new Date(e.start); return s.getFullYear()===day.getFullYear()&&s.getMonth()===day.getMonth()&&s.getDate()===day.getDate()&&s.getHours()===hr;
  });
  const allDay = (day) => evts.filter(e=>{
    if(!e.allDay) return false;
    const s=new Date(e.start); s.setHours(0,0,0,0); return s.getTime()===day.getTime();
  });
  const isToday = d=>{ const n=new Date(); n.setHours(0,0,0,0); return d.getTime()===n.getTime(); };

  const addEvent = async () => {
    if(!form.title||!form.date) return;
    setSaving(true);
    // The server picks the person's calendar and fills in a missing end time
    const body = { who: form.who, summary: form.title, date: form.date, startTime: form.startTime, endTime: form.endTime };
    try {
      const r = await fetch(`${API}/calendar`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const d = await r.json().catch(()=>({}));
      if(!r.ok) { window.alert(`Couldn't add the event: ${d.error||r.status}`); return; }
      setForm({title:"",date:"",startTime:"",endTime:"",who:"rabia"});
      setShowAdd(false); reload.cal();
    } catch { window.alert("Couldn't reach the hub to add the event."); }
    finally { setSaving(false); }
  };

  const deleteEvent = async (e) => {
    if(!window.confirm(`Delete "${e.title}"?`)) return;
    await fetch(`${API}/calendar/${encodeURIComponent(e.calendarId)}/${e.id}`,{method:"DELETE"});
    reload.cal();
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>

      {authOk===false && (
        <div style={{...CARD,padding:"18px 22px",display:"flex",justifyContent:"space-between",alignItems:"center",background:"#fffbeb",border:"1.5px solid #fde68a"}}>
          <div style={{fontSize:14,fontWeight:600,color:"#92400e"}}>Connect Google Calendar to see events</div>
          <a href="/api/auth/google" target="_blank" rel="noreferrer" style={{padding:"10px 18px",background:"#f59e0b",color:"#fff",borderRadius:14,fontWeight:700,fontSize:14,textDecoration:"none"}}>Connect →</a>
        </div>
      )}

      {calErrors.length>0 && (
        <div style={{...CARD,padding:"14px 18px",background:"#fffbeb",border:"1.5px solid #fde68a",fontSize:14,fontWeight:600,color:"#92400e",display:"flex",flexDirection:"column",gap:4}}>
          {calErrors.map(m=><div key={m}>⚠ {m}</div>)}
        </div>
      )}

      {/* Add event button */}
      <button onClick={()=>setShowAdd(v=>!v)} style={{padding:"16px",borderRadius:20,border:"2px dashed #e2e8f0",background:"transparent",color:"#64748b",fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
        {showAdd?"✕ Cancel":"+ Add event"}
      </button>

      {/* Add event form */}
      {showAdd && (
        <div style={{...CARD,padding:"20px"}}>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} inputMode="text" placeholder="Event title" style={{padding:"14px 18px",borderRadius:16,border:"1.5px solid #e2e8f0",fontSize:15,fontFamily:"inherit",outline:"none",color:"#1e293b"}}/>
            <input type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))} style={{padding:"14px 18px",borderRadius:16,border:"1.5px solid #e2e8f0",fontSize:15,fontFamily:"inherit",outline:"none",color:"#1e293b"}}/>
            <div style={{display:"flex",gap:10}}>
              <input type="time" value={form.startTime} onChange={e=>setForm(f=>({...f,startTime:e.target.value}))} style={{flex:1,padding:"12px 14px",borderRadius:14,border:"1.5px solid #e2e8f0",fontSize:14,fontFamily:"inherit",outline:"none",color:"#1e293b"}}/>
              <input type="time" value={form.endTime}   onChange={e=>setForm(f=>({...f,endTime:e.target.value}))}   style={{flex:1,padding:"12px 14px",borderRadius:14,border:"1.5px solid #e2e8f0",fontSize:14,fontFamily:"inherit",outline:"none",color:"#1e293b"}}/>
            </div>
            <div style={{display:"flex",gap:10}}>
              {[RABIA,CLARE].map(p=>(
                <button key={p.name} onClick={()=>setForm(f=>({...f,who:p.name.toLowerCase()}))} style={{flex:1,padding:"12px",borderRadius:14,border:`2px solid ${form.who===p.name.toLowerCase()?p.color:"#e2e8f0"}`,background:form.who===p.name.toLowerCase()?p.color+"15":"#fff",color:form.who===p.name.toLowerCase()?p.color:"#64748b",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                  <Av person={p} size={28}/>{p.name}
                </button>
              ))}
            </div>
            <button onClick={addEvent} disabled={saving} style={{padding:"14px",borderRadius:16,border:"none",background:BTN_GRAD,color:"#fff",fontWeight:700,fontSize:15,cursor:"pointer",fontFamily:"inherit"}}>
              {saving?"Saving…":"Save event"}
            </button>
          </div>
        </div>
      )}

      {/* Legend */}
      <div style={{display:"flex",gap:12,paddingLeft:4}}>
        {[RABIA,CLARE].map(p=>(
          <div key={p.name} style={{display:"flex",alignItems:"center",gap:6,fontSize:13,fontWeight:600,color:"#64748b"}}>
            <div style={{width:10,height:10,borderRadius:"50%",background:p.color}}/>{p.name}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div style={{...CARD,overflow:"hidden"}}>
        {/* Day headers */}
        <div style={{display:"grid",gridTemplateColumns:"44px repeat(7,1fr)",borderBottom:"1px solid #f1f5f9",background:"#fafafa"}}>
          <div/>
          {days.map((d,i)=>(
            <div key={i} style={{textAlign:"center",padding:"10px 0"}}>
              <div style={{fontSize:11,color:"#94a3b8",fontWeight:700}}>{DAY[d.getDay()]}</div>
              <div style={{fontSize:17,fontWeight:800,lineHeight:1.3,color:isToday(d)?"#fff":"#1e293b",background:isToday(d)?BTN_GRAD:"transparent",borderRadius:"50%",width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center",margin:"3px auto 0"}}>{d.getDate()}</div>
            </div>
          ))}
        </div>

        {/* All-day */}
        {days.some(d=>allDay(d).length>0) && (
          <div style={{display:"grid",gridTemplateColumns:"44px repeat(7,1fr)",borderBottom:"1px solid #f1f5f9",background:"#fafafa",minHeight:32}}>
            <div style={{fontSize:9,color:"#94a3b8",padding:"8px 4px 0",textAlign:"right"}}>all</div>
            {days.map((d,i)=>(
              <div key={i} style={{padding:"3px 2px"}}>
                {allDay(d).map(e=>(
                  <div key={e.id} onClick={()=>deleteEvent(e)} style={{background:e.color+"28",borderLeft:`3px solid ${e.color}`,borderRadius:4,padding:"3px 5px",fontSize:10,fontWeight:700,color:e.color,whiteSpace:"normal",wordBreak:"break-word",lineHeight:1.3,cursor:"pointer",marginBottom:1}}>{e.title}</div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Hourly grid */}
        <div style={{overflowY:"scroll",maxHeight:560,WebkitOverflowScrolling:"touch",touchAction:"pan-y"}}>
          {HOURS.map(h=>(
            <div key={h} style={{display:"grid",gridTemplateColumns:"44px repeat(7,1fr)",minHeight:80,borderBottom:"1px solid #f8fafc"}}>
              <div style={{fontSize:10,color:"#cbd5e1",padding:"6px 6px 0",textAlign:"right",flexShrink:0}}>{h===12?"12p":h>12?`${h-12}p`:`${h}a`}</div>
              {days.map((d,di)=>(
                <div key={di} style={{borderLeft:isToday(d)?"2px solid #38bdf830":"1px solid #f1f5f9",padding:"3px 2px",minWidth:0}}>
                  {evtsAt(d,h).map(e=>(
                    <div key={e.id} onClick={()=>deleteEvent(e)} style={{background:e.color+"22",borderLeft:`3px solid ${e.color}`,borderRadius:5,padding:"4px 5px",fontSize:11,fontWeight:700,color:e.color,whiteSpace:"normal",wordBreak:"break-word",lineHeight:1.35,cursor:"pointer",marginBottom:2}}>{e.title}<div style={{fontSize:10,fontWeight:400,opacity:0.8,marginTop:1}}>{fmt12(e.start)}–{fmt12(e.end)}</div></div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── WEATHER TAB ──────────────────────────────────────────────────────────────
function WeatherTab({ wx, sun }) {
  const [selDay, setSelDay] = useState(null);
  const [now,setNow]=useState(new Date());
  useEffect(()=>{ const t=setInterval(()=>setNow(new Date()),60000); return()=>clearInterval(t); },[]);
  if(!wx?.current) return <div style={{...CARD,padding:32,textAlign:"center",color:"#94a3b8"}}>Loading weather…</div>;
  const cur=wx.current, daily=wx.daily, hourly=wx.hourly, code=cur.weather_code;

  const hourlyForDay = (dateStr) => {
    if(!hourly?.time) return [];
    return hourly.time.reduce((acc,t,i)=>{
      if(t.startsWith(dateStr)) acc.push({
        time:t, h:parseInt(t.slice(11,13)),
        temp:hourly.temperature_2m[i],
        precip_prob:hourly.precipitation_probability[i]||0,
        precip:hourly.precipitation[i]||0,
        code:hourly.weather_code[i],
      });
      return acc;
    },[]);
  };

  const selDateStr = selDay!==null ? daily?.time?.[selDay] : null;
  const selHours   = selDateStr ? hourlyForDay(selDateStr) : [];

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{borderRadius:24,padding:"32px 28px 26px",background:"linear-gradient(145deg,#0ea5e9,#6366f1)",color:"#fff",position:"relative",overflow:"hidden",boxShadow:"0 8px 32px rgba(14,165,233,0.3)"}}>
        <div style={{position:"absolute",top:-20,right:-20,opacity:0.12}}><WxIcon code={code} size={130}/></div>
        <div style={{fontSize:12,fontWeight:700,letterSpacing:2,textTransform:"uppercase",opacity:0.7,marginBottom:8}}>{wx.city}</div>
        <div style={{fontSize:80,fontWeight:200,lineHeight:1}}>{Math.round(cur.temperature_2m)}°</div>
        <div style={{fontSize:20,opacity:0.9,marginTop:6}}>{wxL(code)}</div>
        <div style={{fontSize:15,opacity:0.65,marginTop:4}}>Feels like {Math.round(cur.apparent_temperature)}° · UV {cur.uv_index}</div>
        <div style={{display:"flex",gap:28,marginTop:24}}>
          {[["Humidity",cur.relative_humidity_2m+"%"],["Wind",Math.round(cur.wind_speed_10m)+" mph"]].map(([l,v])=>(
            <div key={l}><div style={{fontSize:11,opacity:0.6,textTransform:"uppercase",letterSpacing:1}}>{l}</div><div style={{fontSize:22,fontWeight:700}}>{v}</div></div>
          ))}
        </div>
      </div>
      <div style={{...CARD,padding:"20px"}}>
        <div style={{fontSize:12,fontWeight:700,color:"#94a3b8",letterSpacing:1,textTransform:"uppercase",marginBottom:16}}>7-day forecast — tap a day for hourly detail</div>
        <div style={{display:"flex",gap:10,overflowX:"auto",paddingBottom:4}}>
          {(daily?.time||[]).map((date,i)=>{
            const d=new Date(date+'T12:00:00'),isT=i===0,isSel=selDay===i;
            return (
              <div key={i} onClick={()=>setSelDay(v=>v===i?null:i)}
                style={{flex:"0 0 auto",width:88,textAlign:"center",background:isSel?"#e0f2fe":isT?"#eff6ff":"#f8fafc",border:isSel?"2px solid #0ea5e9":isT?"2px solid #38bdf850":"1px solid #f1f5f9",borderRadius:18,padding:"14px 8px",cursor:"pointer",transition:"all 0.15s"}}>
                <div style={{fontSize:11,fontWeight:700,color:isSel?"#0ea5e9":isT?"#0ea5e9":"#94a3b8",marginBottom:6}}>{isT?"Today":d.toLocaleDateString("en",{weekday:"short"})}</div>
                <div style={{marginBottom:8,display:"flex",justifyContent:"center"}}><WxIcon code={daily.weather_code[i]} size={30}/></div>
                <div style={{fontSize:15,fontWeight:800,color:"#1e293b"}}>{Math.round(daily.temperature_2m_max[i])}°</div>
                <div style={{fontSize:12,color:"#94a3b8"}}>{Math.round(daily.temperature_2m_min[i])}°</div>
                {(daily.precipitation_probability_max[i]||0)>20 && <div style={{fontSize:11,color:"#38bdf8",marginTop:4}}>💧{daily.precipitation_probability_max[i]}%</div>}
                <div style={{fontSize:10,color:isSel?"#0ea5e9":"#cbd5e1",marginTop:6}}>{isSel?"▲ hide":"▼ detail"}</div>
              </div>
            );
          })}
        </div>

        {/* Hourly detail panel */}
        {selDay!==null && selHours.length>0 && (
          <div style={{marginTop:18,borderTop:"1px solid #e2e8f0",paddingTop:16}}>
            <div style={{fontSize:12,fontWeight:700,color:"#94a3b8",letterSpacing:1,textTransform:"uppercase",marginBottom:12}}>
              {selDateStr ? new Date(selDateStr+'T12:00').toLocaleDateString("en-US",{weekday:"long",month:"short",day:"numeric"}) : "Hourly"} — hour by hour
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:2}}>
              {selHours.filter(hh=>hh.h>=6&&hh.h<=23).map(hh=>(
                <div key={hh.time} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 12px",borderRadius:12,background:hh.precip_prob>60?"#e0f2fe":hh.precip_prob>30?"#f0f9ff":"transparent",minHeight:44}}>
                  <div style={{width:48,fontSize:12,fontWeight:700,color:"#64748b",flexShrink:0}}>{hh.h===12?"12pm":hh.h>12?`${hh.h-12}pm`:`${hh.h}am`}</div>
                  <WxIcon code={hh.code} size={24}/>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,color:"#64748b"}}>{wxL(hh.code)}</div>
                  </div>
                  <div style={{fontSize:16,fontWeight:800,color:"#1e293b",flexShrink:0}}>{Math.round(hh.temp)}°</div>
                  {hh.precip_prob>10 && (
                    <div style={{display:"flex",alignItems:"center",gap:4,flexShrink:0}}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0C19 10 12 2 12 2z" fill="#60a5fa" opacity="0.8"/></svg>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:12,fontWeight:700,color:"#38bdf8"}}>{hh.precip_prob}%</div>
                        {hh.precip>0&&<div style={{fontSize:10,color:"#94a3b8"}}>{hh.precip.toFixed(1)}mm</div>}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Sun arc ── */}
      {sun && (()=>{
        const rise=new Date(sun.sunrise), set=new Date(sun.sunset);
        const frac=Math.max(0,Math.min((now-rise)/(set-rise),1));
        const dlMs=set-rise, dlH=Math.floor(dlMs/3600000), dlM=Math.floor((dlMs%3600000)/60000);
        const W=320,H=150,R=120,scx=W/2,scy=H-12;
        const sunX=scx-R*Math.cos(Math.PI*frac), sunY=scy-R*Math.sin(Math.PI*frac);
        return (
          <div style={{...CARD,padding:"24px 24px 20px"}}>
            <div style={{fontSize:12,fontWeight:700,color:"#94a3b8",letterSpacing:1,textTransform:"uppercase",marginBottom:16}}>Sun · today</div>
            <div style={{display:"flex",justifyContent:"center"}}>
              <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
                <defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#f2709c"/><stop offset="50%" stopColor="#fbbf24"/><stop offset="100%" stopColor="#f97316"/></linearGradient></defs>
                <path d={`M ${scx-R},${scy} A ${R},${R} 0 0,1 ${scx+R},${scy}`} fill="none" stroke="#f1f5f9" strokeWidth="4" strokeDasharray="5 3"/>
                {frac>0.01&&<path d={`M ${scx-R},${scy} A ${R},${R} 0 0,1 ${sunX.toFixed(1)},${sunY.toFixed(1)}`} fill="none" stroke="url(#ag)" strokeWidth="4" strokeLinecap="round"/>}
                <line x1={scx-R-10} y1={scy} x2={scx+R+10} y2={scy} stroke="#e2e8f0" strokeWidth="1"/>
                <circle cx={sunX.toFixed(1)} cy={sunY.toFixed(1)} r="12" fill="#fbbf24"/>
                <circle cx={sunX.toFixed(1)} cy={sunY.toFixed(1)} r="6" fill="#fef3c7"/>
                {[0,45,90,135,180,225,270,315].map(a=>{const r2=a*Math.PI/180;return<line key={a} x1={sunX+15*Math.cos(r2)} y1={sunY+15*Math.sin(r2)} x2={sunX+21*Math.cos(r2)} y2={sunY+21*Math.sin(r2)} stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>;})}
              </svg>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:8}}>
              <div><div style={{fontSize:20,fontWeight:800,color:"#f97316"}}>{fmtFull12(sun.sunrise)}</div><div style={{fontSize:12,color:"#94a3b8"}}>Sunrise</div></div>
              <div style={{textAlign:"center"}}><div style={{fontSize:20,fontWeight:800,color:"#1e293b"}}>{dlH}h {dlM}m</div><div style={{fontSize:12,color:"#94a3b8"}}>Daylight</div></div>
              <div style={{textAlign:"right"}}><div style={{fontSize:20,fontWeight:800,color:"#6366f1"}}>{fmtFull12(sun.sunset)}</div><div style={{fontSize:12,color:"#94a3b8"}}>Sunset</div></div>
            </div>
          </div>
        );
      })()}

      {/* ── Golden hour ── */}
      {sun && (
        <div style={{background:"linear-gradient(135deg,#fef3c7,#fed7aa)",borderRadius:22,padding:"20px 24px",boxShadow:"0 4px 16px rgba(251,191,36,0.2)"}}>
          <div style={{fontSize:12,fontWeight:700,color:"#92400e",letterSpacing:1,textTransform:"uppercase",marginBottom:12}}>Golden hour</div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div><div style={{fontSize:12,color:"#b45309"}}>Morning</div><div style={{fontSize:18,fontWeight:800,color:"#92400e"}}>{fmtFull12(sun.sunrise)}</div></div>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10" r="4" fill="#f59e0b"/><line x1="12" y1="2" x2="12" y2="4.5" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round"/><line x1="4.2" y1="4.2" x2="5.9" y2="5.9" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round"/><line x1="19.8" y1="4.2" x2="18.1" y2="5.9" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round"/><line x1="2" y1="10" x2="4.5" y2="10" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round"/><line x1="21.5" y1="10" x2="19" y2="10" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round"/><line x1="2" y1="18" x2="22" y2="18" stroke="#92400e" strokeWidth="1.5" strokeLinecap="round"/><path d="M6.5 18a5.5 5.5 0 0111 0" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" fill="none"/></svg>
            <div style={{textAlign:"right"}}><div style={{fontSize:12,color:"#b45309"}}>Evening</div><div style={{fontSize:18,fontWeight:800,color:"#92400e"}}>{sun.sunset?fmtFull12(new Date(new Date(sun.sunset).getTime()-3600000)):"--"}</div></div>
          </div>
        </div>
      )}

      {/* ── Moon ── */}
      {sun && (()=>{
        const illumin=Math.round(Math.abs(Math.cos(sun.moon_phase*2*Math.PI))*100);
        return (
          <div style={{background:"linear-gradient(145deg,#1e1b4b,#312e81)",borderRadius:24,padding:"28px",color:"#fff",boxShadow:"0 8px 32px rgba(49,46,129,0.3)"}}>
            <div style={{fontSize:12,fontWeight:700,opacity:0.5,letterSpacing:1,textTransform:"uppercase",marginBottom:18}}>Moon tonight</div>
            <div style={{display:"flex",alignItems:"center",gap:24}}>
              <MoonIcon phase={sun.moon_phase} size={72}/>
              <div><div style={{fontSize:24,fontWeight:800}}>{sun.moon_name}</div><div style={{fontSize:14,opacity:0.6,marginTop:6}}>{illumin}% illuminated · {sun.moon_age_days}d old</div></div>
            </div>
            <div style={{marginTop:22}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                {[0,1,2,3,4,5,6,7].map(i=>{
                  const act=Math.abs(sun.moon_phase-i/7)<0.07;
                  return<div key={i} style={{opacity:act?1:0.35,transform:act?"scale(1.3)":"scale(1)",transition:"all 0.3s"}}><MoonIcon phase={i/7} size={act?26:17}/></div>;
                })}
              </div>
              <div style={{height:4,background:"rgba(255,255,255,0.1)",borderRadius:99,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${Math.round(sun.moon_phase*100)}%`,background:"rgba(255,255,255,0.45)",borderRadius:99}}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:11,opacity:0.35,marginTop:6}}><span>New</span><span>Full</span><span>New</span></div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ─── MOON PHASE ICON ─────────────────────────────────────────────────────────
// phase: 0=new, 0.25=first quarter, 0.5=full, 0.75=last quarter
function MoonIcon({ phase=0, size=40 }) {
  const s = { width:size, height:size, flexShrink:0, display:"inline-block" };
  const p = ((phase % 1) + 1) % 1; // normalise 0–1
  // Map phase to one of 8 archetypal shapes
  const seg = Math.round(p * 8) % 8;
  // Shadow arc helper: returns SVG path for lit/dark crescent
  // We draw a full circle then overlay a clip arc
  const r = size * 0.38;
  const cx = size / 2;
  const cy = size / 2;
  const glow = "rgba(200,210,255,0.18)";
  const moonFill = "#c7d2fe";
  const shadowFill = "#1e1b4b";

  // For each seg: 0=new, 1=waxing crescent, 2=first quarter, 3=waxing gibbous,
  //               4=full, 5=waning gibbous, 6=last quarter, 7=waning crescent
  let litPath;
  if(seg===0) {
    // New moon – all dark with subtle rim
    return <svg style={s} viewBox={`0 0 ${size} ${size}`} fill="none">
      <circle cx={cx} cy={cy} r={r} fill="#1e1b4b" stroke="#4338ca" strokeWidth={size*0.04}/>
    </svg>;
  }
  if(seg===4) {
    // Full moon
    return <svg style={s} viewBox={`0 0 ${size} ${size}`} fill="none">
      <circle cx={cx} cy={cy} r={r} fill={moonFill}/>
      <circle cx={cx-r*0.15} cy={cy-r*0.2} r={r*0.12} fill="rgba(255,255,255,0.25)"/>
      <circle cx={cx+r*0.25} cy={cy+r*0.1} r={r*0.07} fill="rgba(255,255,255,0.2)"/>
    </svg>;
  }
  // Crescent / gibbous: use two overlapping ellipses technique
  // Lit side always shows; shadow side covered
  const waxing = seg < 4; // 1,2,3 waxing; 5,6,7 waning
  // terminator x-offset as fraction of radius (-1 to 1)
  const offsets = [0, -0.9, 0, 0.9, 0, -0.9, 0, 0.9];
  const tOff = offsets[seg]; // >0 = shadow covers left, <0 = shadow covers right
  const termX = cx + tOff * r;
  // Build clip path: lit half
  const clipId = `mc${seg}s${Math.round(size)}`;
  return <svg style={s} viewBox={`0 0 ${size} ${size}`} fill="none">
    <defs>
      <clipPath id={clipId}>
        <rect x={waxing ? termX : cx-r} y={cy-r} width={waxing ? cx+r-termX : termX-(cx-r)} height={r*2}/>
      </clipPath>
    </defs>
    {/* base circle – lit color */}
    <circle cx={cx} cy={cy} r={r} fill={moonFill}/>
    {/* shadow overlay for dark portion */}
    <circle cx={cx} cy={cy} r={r} fill={shadowFill} clipPath={`url(#${clipId})`}/>
    {/* thin rim */}
    <circle cx={cx} cy={cy} r={r} stroke="#4338ca" strokeWidth={size*0.03} fill="none" opacity="0.6"/>
    {/* small craters on lit side */}
    {seg!==0&&<circle cx={cx+(waxing?r*0.2:-r*0.2)} cy={cy-r*0.2} r={r*0.09} fill="rgba(255,255,255,0.22)"/>}
  </svg>;
}

// ─── LIGHTS TAB ───────────────────────────────────────────────────────────────
const SCENE_ICONS={
  bright:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" fill="#fbbf24"/><line x1="12" y1="2" x2="12" y2="5" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="19" x2="12" y2="22" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/><line x1="2" y1="12" x2="5" y2="12" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/><line x1="19" y1="12" x2="22" y2="12" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/><line x1="4.9" y1="4.9" x2="7" y2="7" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/><line x1="17" y1="17" x2="19.1" y2="19.1" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/><line x1="17" y1="7" x2="19.1" y2="4.9" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/><line x1="4.9" y1="19.1" x2="7" y2="17" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/></svg>,
  relax:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5" fill="#fb923c" opacity="0.9"/><path d="M3 18c3-3 6-4 9-2s6 1 9-2" stroke="#fb923c" strokeWidth="1.8" strokeLinecap="round" fill="none"/><line x1="3" y1="21" x2="21" y2="21" stroke="#fed7aa" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  night:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8 8 0 118 4.5a6 6 0 0012 10z" fill="#93c5fd" opacity="0.8" stroke="#60a5fa" strokeWidth="1.5"/></svg>,
  away:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="5" y="11" width="14" height="10" rx="2" stroke="#94a3b8" strokeWidth="1.8"/><path d="M8 11V7a4 4 0 018 0v4" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round"/><circle cx="12" cy="16" r="1.5" fill="#94a3b8"/></svg>,
};
const SCENES={bright:{label:"Bright",bg:"#fffbeb",border:"#fde68a",text:"#92400e"},relax:{label:"Relax",bg:"#fff7ed",border:"#fed7aa",text:"#9a3412"},night:{label:"Night",bg:"#eff6ff",border:"#bfdbfe",text:"#1e40af"},away:{label:"Away",bg:"#f8fafc",border:"#e2e8f0",text:"#475569"}};

// Device labels come from the server (set KASA_LABEL_* in .env on the Pi)

function Toggle({ on, onToggle, disabled }) {
  return (
    <button onClick={onToggle} disabled={disabled} style={{width:52,height:28,borderRadius:99,border:"none",cursor:disabled?"not-allowed":"pointer",background:on?"#fbbf24":"#e2e8f0",position:"relative",transition:"background 0.2s",flexShrink:0,opacity:disabled?0.4:1}}>
      <div style={{position:"absolute",top:4,width:20,height:20,borderRadius:"50%",background:"#fff",left:on?"28px":"4px",transition:"left 0.2s",boxShadow:"0 1px 4px rgba(0,0,0,0.2)"}}/>
    </button>
  );
}

const GROUP_META = [
  { id: 'living_room', label: 'Living Room' },
  { id: 'christmas_tree', label: 'Christmas Tree' },
  { id: 'bedroom',     label: 'Bedroom'     },
  { id: 'kitchen',     label: 'Kitchen'     },
];

function DeviceRow({ d, busy, onToggle }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 16px", borderRadius:14, background: d.on ? "rgba(251,191,36,0.12)" : "rgba(255,255,255,0.6)", border:`1.5px solid ${d.on ? "#fde68a" : "#f1f5f9"}` }}>
      <div style={{ width:36, height:36, borderRadius:"50%", background: d.on ? "#fef3c7" : "#f1f5f9", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <rect x="7" y="2" width="10" height="12" rx="2" stroke={d.on ? "#f59e0b" : "#94a3b8"} strokeWidth="1.8"/>
          <line x1="9" y1="2" x2="9" y2="6" stroke={d.on ? "#f59e0b" : "#94a3b8"} strokeWidth="1.8" strokeLinecap="round"/>
          <line x1="15" y1="2" x2="15" y2="6" stroke={d.on ? "#f59e0b" : "#94a3b8"} strokeWidth="1.8" strokeLinecap="round"/>
          <path d="M12 14v3M9 20h6" stroke={d.on ? "#f59e0b" : "#94a3b8"} strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
      </div>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:14, fontWeight:700, color:"#1e293b" }}>{d.label || d.alias}</div>
        <div style={{ fontSize:12, color: d.on ? "#b45309" : d.unreachable ? "#ef4444" : "#94a3b8" }}>
          {d.unreachable ? "Unreachable" : d.on ? "On" : "Off"}
        </div>
      </div>
      <Toggle on={d.on} onToggle={onToggle} disabled={busy || d.unreachable}/>
    </div>
  );
}

function LightsTab() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy,    setBusy]    = useState({});

  const load = useCallback(async () => {
    try { const d = await fetch(`${API}/lights`).then(r => r.json()); setDevices(Array.isArray(d) ? d : []); }
    catch { setDevices([]); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, [load]);

  const toggle = async d => {
    const next = !d.on;
    setDevices(ds => ds.map(x => x.alias === d.alias ? { ...x, on: next } : x));
    setBusy(b => ({ ...b, [d.alias]: true }));
    await fetch(`${API}/lights/${encodeURIComponent(d.alias)}/${d.on ? "off" : "on"}`, { method:"POST" });
    setBusy(b => ({ ...b, [d.alias]: false }));
    setTimeout(load, 800);
  };

  const groupOn  = async id => {
    setDevices(ds => ds.map(d => d.group === id ? { ...d, on: true }  : d));
    await fetch(`${API}/lights/group/${id}/on`,  { method:"POST" });
    setTimeout(load, 800);
  };
  const groupOff = async id => {
    setDevices(ds => ds.map(d => d.group === id ? { ...d, on: false } : d));
    await fetch(`${API}/lights/group/${id}/off`, { method:"POST" });
    setTimeout(load, 800);
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      {GROUP_META.map(({ id, label }) => {
        const grpDevs = devices.filter(d => d.group === id);
        if (!loading && grpDevs.length === 0) return null;
        const onCount = grpDevs.filter(d => d.on).length;
        const lit = onCount > 0;
        return (
          <div key={id} style={{ ...CARD, padding:"20px 22px", background: lit ? "linear-gradient(135deg,#fffbeb,#fef3c7)" : undefined, border: lit ? "2px solid #fde68a" : undefined, boxShadow: lit ? "0 4px 24px rgba(251,191,36,0.2)" : undefined }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom: grpDevs.length ? 16 : 0 }}>
              <div>
                <div style={{ fontSize:18, fontWeight:800, color:"#1e293b" }}>{label}</div>
                <div style={{ fontSize:13, color:"#94a3b8", marginTop:2 }}>
                  {loading ? "Loading…" : `${onCount} of ${grpDevs.length} on`}
                </div>
              </div>
              {grpDevs.length > 0 && (
                <div style={{ display:"flex", gap:8 }}>
                  <button onClick={() => groupOn(id)}  style={{ padding:"8px 18px", background:"#fbbf24", border:"none", borderRadius:10, cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:700, color:"#78350f" }}>On</button>
                  <button onClick={() => groupOff(id)} style={{ padding:"8px 18px", background:"#f1f5f9", border:"none", borderRadius:10, cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:700, color:"#64748b" }}>Off</button>
                </div>
              )}
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {grpDevs.map(d => (
                <DeviceRow key={d.alias} d={d} busy={busy[d.alias]} onToggle={() => toggle(d)}/>
              ))}
            </div>
          </div>
        );
      })}
      {!loading && devices.length === 0 && (
        <div style={{ ...CARD, padding:"30px 24px", textAlign:"center", color:"#94a3b8", fontSize:13, lineHeight:1.8 }}>
          No devices connected.<br/>
          Add device IPs to <code>.env</code> on the Pi (e.g. <code>KASA_IP_FLOWER=192.168.1.x</code>),<br/>
          then restart the server.
        </div>
      )}
    </div>
  );
}

// ─── GROCERIES TAB ───────────────────────────────────────────────────────────
function GroceriesTab({ tasks, projs, onComplete, onDelete, onAdd }) {
  const [newItem, setNewItem] = useState("");
  const [adding,  setAdding]  = useState(false);
  const [hwPanel, setHwPanel] = useState(false);

  const groceriesProj = projs.find(p=>p.name.toLowerCase()==="groceries");
  const groceryTasks  = groceriesProj ? tasks.filter(t=>!t.checked && t.project_id===groceriesProj.id) : [];

  const doAdd = async () => {
    if(!newItem.trim()||!groceriesProj) return;
    await onAdd({ content:newItem, project_id:groceriesProj.id });
    setNewItem(""); setAdding(false);
  };

  if(!groceriesProj) return (
    <div style={{...CARD,padding:"32px 24px",textAlign:"center",color:"#94a3b8",fontSize:14}}>
      Groceries list not available — check the Tasks sheet connection.
    </div>
  );

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {hwPanel && <HandwritingPanel onDone={text=>{setNewItem(text);setHwPanel(false);setAdding(true);}} onCancel={()=>setHwPanel(false)}/>}

      {/* Quick add */}
      <div style={{...CARD,padding:"14px 18px"}}>
        {adding ? (
          <div style={{display:"flex",gap:10}}>
            <input autoFocus value={newItem} onChange={e=>setNewItem(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doAdd()}
              inputMode="text" placeholder="Add item…"
              style={{flex:1,padding:"12px 16px",borderRadius:14,border:"1.5px solid #e2e8f0",fontSize:15,fontFamily:"inherit",outline:"none",color:"#1e293b"}}/>
            <button onClick={()=>setHwPanel(true)} title="Write with stylus"
              style={{padding:"12px 14px",borderRadius:14,border:"1.5px solid #e2e8f0",background:"#f8fafc",color:"#6366f1",fontSize:18,cursor:"pointer",lineHeight:1}}>✏️</button>
            <button onClick={doAdd} style={{padding:"12px 20px",borderRadius:14,border:"none",background:GROCERY,color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>Add</button>
            <button onClick={()=>{setAdding(false);setNewItem("");}} style={{padding:"12px 14px",borderRadius:14,border:"1px solid #e2e8f0",background:"#fff",color:"#64748b",fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>✕</button>
          </div>
        ) : (
          <button onClick={()=>setAdding(true)} style={{width:"100%",padding:"14px",borderRadius:16,border:`2px dashed ${GROCERY}`,background:`${GROCERY}0F`,color:GROCERY,fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"inherit",textAlign:"left"}}>
            + Add item
          </button>
        )}
      </div>

      {groceryTasks.length>0 && (
        <div style={{fontSize:13,fontWeight:700,color:"#94a3b8",paddingLeft:4}}>
          {groceryTasks.length} item{groceryTasks.length!==1?"s":""} remaining
        </div>
      )}

      <div style={{...CARD,overflow:"hidden"}}>
        {groceryTasks.length===0 && (
          <div style={{padding:"40px 24px",textAlign:"center"}}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" style={{marginBottom:12,opacity:0.4}}><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="#94a3b8" strokeWidth="1.8" strokeLinejoin="round"/><line x1="3" y1="6" x2="21" y2="6" stroke="#94a3b8" strokeWidth="1.8"/><path d="M16 10a4 4 0 01-8 0" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round"/></svg>
            <div style={{fontSize:15,color:"#94a3b8"}}>All done! Tap + to add items.</div>
          </div>
        )}
        {groceryTasks.map((t,i)=>(
          <SwipeRow key={t.id} onSwipeRight={()=>onComplete(t,"",false)} onSwipeLeft={()=>onDelete(t)}>
          <div style={{display:"flex",alignItems:"center",padding:"0 20px",minHeight:60,borderBottom:i<groceryTasks.length-1?"1px solid #f1f5f9":"none",gap:14}}>
            <button onClick={()=>onComplete(t,"",false)}
              style={{width:26,height:26,borderRadius:6,border:`2px solid ${GROCERY}`,background:"transparent",cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
            </button>
            <div style={{flex:1,fontSize:15,color:"#1e293b",fontWeight:500}}>{t.content}</div>
            <button onClick={()=>onDelete(t)} style={{width:28,height:28,borderRadius:"50%",border:"1px solid #fee2e2",background:"#fff5f5",color:"#ef4444",fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>×</button>
          </div>
          </SwipeRow>
        ))}
      </div>
    </div>
  );
}


// ─── RECIPES TAB ─────────────────────────────────────────────────────────────
const CUISINE_COLORS = {
  american:"#f59e0b", italian:"#ef4444", mexican:"#f97316", asian:"#10b981",
  chinese:"#6366f1", japanese:"#ec4899", indian:"#f59e0b", mediterranean:"#0ea5e9",
  french:"#8b5cf6", greek:"#06b6d4", thai:"#22c55e", middle_eastern:"#fb923c",
};
function cColor(c) { return CUISINE_COLORS[(c||'').toLowerCase()] || "#94a3b8"; }

// ─── RECIPE CARD (Recipes tab — one suggestion at a time) ────────────────────

function RecipeCard({ onIngredientsAdded }) {
  const [recipe,   setRecipe]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [adding,   setAdding]   = useState(false);
  const [added,    setAdded]    = useState(false);
  const [err,      setErr]      = useState(null);

  const fetchRecipe = useCallback(async () => {
    setLoading(true); setAdded(false); setErr(null);
    try {
      const d = await fetch(`${API}/recipes/recommended`).then(r => r.json());
      if (d.error) { setErr(d.error); return; }
      // Each hit from Edamam v2 has shape { recipe: {...}, _links: {...} }
      const hits = (d.hits || []).filter(h => h.recipe || h.label);
      if (!hits.length) { setErr('No recipes returned — check EDAMAM_APP_ID / EDAMAM_APP_KEY in .env'); return; }
      const hit = hits[Math.floor(Math.random() * hits.length)];
      setRecipe(hit.recipe ?? hit);
    } catch(e) { setErr(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchRecipe(); }, [fetchRecipe]);

  const addToGroceries = async () => {
    if (!recipe) return;
    setAdding(true);
    try {
      const r = await fetch(`${API}/recipes/add-ingredients`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients: recipe.ingredientLines || [], recipeName: recipe.label }),
      }).then(r => r.json());
      if (r.error) throw new Error(r.error);
      setAdded(true);
      if (onIngredientsAdded) onIngredientsAdded();
    } catch(e) { alert(e.message); }
    finally { setAdding(false); }
  };

  return (
    <div style={{...CARD, padding: 0, overflow: "hidden", marginBottom: 14}}>
      {/* Card header */}
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 18px 10px"}}>
        <div style={{display:"flex", alignItems:"center", gap:8}}>
          <span style={{fontSize:16}}>🌿</span>
          <div>
            <div style={{fontSize:13, fontWeight:800, color:"#1e293b"}}>Recipe Suggestion</div>
            <div style={{fontSize:11, color:"#94a3b8"}}>Vegetarian · Dairy-free</div>
          </div>
        </div>
        <button onClick={fetchRecipe} disabled={loading}
          style={{padding:"6px 14px", background:"#f97316", color:"#fff", border:"none", borderRadius:10, cursor:"pointer", fontFamily:"inherit", fontSize:12, fontWeight:700, opacity:loading?0.5:1}}>
          {loading ? "…" : "↺ New"}
        </button>
      </div>

      {loading && !recipe && (
        <div style={{padding:"24px", textAlign:"center", color:"#94a3b8", fontSize:13}}>Finding a recipe…</div>
      )}

      {err && !loading && (
        <div style={{margin:"0 18px 14px", padding:"12px 14px", background:"#fef2f2", border:"1.5px solid #fecaca", borderRadius:12}}>
          <div style={{fontSize:12, fontWeight:700, color:"#dc2626", marginBottom:4}}>Recipe Suggestion unavailable</div>
          <div style={{fontSize:11, color:"#b91c1c"}}>{err}</div>
          <button onClick={fetchRecipe} style={{marginTop:8, fontSize:11, fontWeight:700, color:"#f97316", background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", padding:0}}>Try again</button>
        </div>
      )}

      {recipe && (
        <>
          {/* Image */}
          {recipe.image && (
            <div style={{position:"relative"}}>
              <img src={recipe.image} alt={recipe.label} style={{width:"100%", height:160, objectFit:"cover", display:"block"}}/>
              <div style={{position:"absolute", bottom:0, left:0, right:0, padding:"20px 16px 10px", background:"linear-gradient(to top, rgba(0,0,0,0.72), transparent)"}}>
                <div style={{fontSize:15, fontWeight:800, color:"#fff", lineHeight:1.2}}>{recipe.label}</div>
                {recipe.source && <div style={{fontSize:11, color:"rgba(255,255,255,0.7)", marginTop:2}}>{recipe.source}</div>}
              </div>
            </div>
          )}

          {/* Ingredients */}
          <div style={{padding:"12px 18px"}}>
            <div style={{fontSize:12, fontWeight:700, color:"#64748b", marginBottom:8, textTransform:"uppercase", letterSpacing:0.5}}>
              Ingredients ({recipe.ingredientLines?.length || 0})
            </div>
            <div style={{display:"flex", flexDirection:"column", gap:5}}>
              {(recipe.ingredientLines || []).map((line, i) => (
                <div key={i} style={{display:"flex", alignItems:"flex-start", gap:8, fontSize:13, color:"#334155", lineHeight:1.4}}>
                  <span style={{color:"#f97316", fontWeight:700, flexShrink:0, marginTop:1}}>·</span>
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Add button */}
          <div style={{padding:"0 18px 16px"}}>
            {added ? (
              <div style={{display:"flex", alignItems:"center", gap:8, padding:"12px 16px", background:"#f0fdf4", borderRadius:14, border:"1.5px solid #86efac"}}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#22c55e"/><polyline points="7,12 10,15 17,8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                <span style={{fontSize:13, fontWeight:700, color:"#15803d"}}>Added to groceries!</span>
              </div>
            ) : (
              <button onClick={addToGroceries} disabled={adding}
                style={{width:"100%", padding:"13px", background:GROCERY, color:"#fff", border:"none", borderRadius:14, cursor:"pointer", fontFamily:"inherit", fontSize:14, fontWeight:800, opacity:adding?0.6:1}}>
                {adding ? "Adding…" : `+ Add all ingredients to Groceries`}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ─── SCREENSAVER ─────────────────────────────────────────────────────────────
// Uses Art Institute of Chicago public API — free, no auth needed
const AIC_BASE = 'https://api.artic.edu/api/v1';

// Fine art classification IDs from AIC:
// Painting=26, Drawing and Watercolor=3, Print=9
const AIC_FINE_ART_QUERY = encodeURIComponent(JSON.stringify({
  bool: {
    must: [
      { term: { is_public_domain: true } },
      { terms: { 'artwork_type_title.keyword': ['Painting', 'Drawing and Watercolor', 'Print'] } },
    ],
  },
}));

function Screensaver({ onDismiss }) {
  const [artworks, setArtworks]   = useState([]);
  const [idx,      setIdx]        = useState(0);
  const [loaded,   setLoaded]     = useState(false);
  const [fade,     setFade]       = useState(true);

  useEffect(() => {
    // Use search endpoint with fine-art filter + random page
    const page = Math.ceil(Math.random() * 8);
    const isPortrait = a => a.image_id && a.thumbnail?.height > a.thumbnail?.width;
    fetch(`${AIC_BASE}/artworks/search?query=${AIC_FINE_ART_QUERY}&fields=id,title,artist_display,date_display,image_id,artwork_type_title,thumbnail&limit=100&page=${page}`)
      .then(r => r.json())
      .then(d => {
        const valid = (d.data || []).filter(isPortrait);
        setArtworks(valid);
      })
      .catch(() => {
        // Fallback: plain fetch filtered client-side
        fetch(`${AIC_BASE}/artworks?fields=id,title,artist_display,date_display,image_id,artwork_type_title,thumbnail&limit=100&is_public_domain=true&page=${page}`)
          .then(r => r.json())
          .then(d => {
            const FINE_ART = ['painting', 'drawing and watercolor', 'print'];
            const valid = (d.data || []).filter(a =>
              FINE_ART.includes((a.artwork_type_title || '').toLowerCase()) && isPortrait(a)
            );
            setArtworks(valid);
          })
          .catch(() => {});
      });
  }, []);

  // Rotate every hour
  useEffect(() => {
    if (!artworks.length) return;
    const t = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIdx(i => (i + 1) % artworks.length);
        setLoaded(false);
        setFade(true);
      }, 600);
    }, 60 * 60 * 1000);
    return () => clearInterval(t);
  }, [artworks]);

  const art = artworks[idx];
  const imgUrl = art?.image_id
    ? `https://www.artic.edu/iiif/2/${art.image_id}/full/1200,/0/default.jpg`
    : null;

  return (
    <div
      onClick={onDismiss}
      style={{position:"fixed",inset:0,zIndex:9999,background:"#000",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",transition:"opacity 0.6s",opacity:fade?1:0}}
    >
      {imgUrl && (
        <img
          src={imgUrl}
          alt={art?.title}
          onLoad={() => setLoaded(true)}
          style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"contain",opacity:loaded?1:0,transition:"opacity 1s"}}
        />
      )}
      {/* Gradient overlay at bottom */}
      <div style={{position:"absolute",bottom:0,left:0,right:0,height:160,background:"linear-gradient(to top,rgba(0,0,0,0.85),transparent)",pointerEvents:"none"}}/>
      {/* Art info */}
      {art && (
        <div style={{position:"absolute",bottom:28,left:28,right:28,color:"#fff",pointerEvents:"none"}}>
          <div style={{fontSize:18,fontWeight:700,textShadow:"0 2px 8px rgba(0,0,0,0.8)",marginBottom:4}}>{art.title}</div>
          <div style={{fontSize:13,opacity:0.75,textShadow:"0 1px 4px rgba(0,0,0,0.8)"}}>{art.artist_display}{art.date_display?` · ${art.date_display}`:""}</div>
          <div style={{fontSize:11,opacity:0.4,marginTop:8}}>Art Institute of Chicago · Tap to wake</div>
        </div>
      )}
      {/* Clock */}
      <ScreensaverClock/>
    </div>
  );
}
function ScreensaverClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  return (
    <div style={{position:"absolute",top:32,right:36,textAlign:"right",color:"#fff",textShadow:"0 2px 10px rgba(0,0,0,0.7)"}}>
      <div style={{fontSize:64,fontWeight:100,lineHeight:1,letterSpacing:-3}}>{fmtTime(now)}</div>
      <div style={{fontSize:14,opacity:0.6,marginTop:4}}>{fmtDate(now)}</div>
    </div>
  );
}

// ─── COZY SCREENSAVER ────────────────────────────────────────────────────────
const COZY_SCENES = [
  { id: 'snow',  label: 'Snowfall Night'   },
  { id: 'fire',  label: 'Crackling Fire'   },
  { id: 'xmas',  label: 'Christmas Lights' },
  { id: 'storm', label: 'Winter Storm'     },
];

let _cozyCssInjected = false;
function injectCozyCss() {
  if (_cozyCssInjected) return;
  _cozyCssInjected = true;
  const s = document.createElement('style');
  s.textContent = `
    @keyframes cozy-fall  { 0%{transform:translateY(-10px);opacity:.9} 100%{transform:translateY(110vh);opacity:.2} }
    @keyframes cozy-storm { 0%{transform:translateY(-10px) translateX(0)} 100%{transform:translateY(110vh) translateX(-50px)} }
    @keyframes cozy-sway  { 0%,100%{margin-left:0} 50%{margin-left:18px} }
    @keyframes cozy-flicker { 0%,100%{opacity:1;transform:scaleY(1) scaleX(1)} 25%{opacity:.82;transform:scaleY(.96) scaleX(1.04)} 50%{opacity:.93;transform:scaleY(1.05) scaleX(.97)} 75%{opacity:.87;transform:scaleY(.97)} }
    @keyframes cozy-ember { 0%{transform:translateY(0) translateX(0);opacity:.8} 60%{transform:translateY(-50px) translateX(12px);opacity:.3} 100%{transform:translateY(-90px) translateX(-4px);opacity:0} }
    @keyframes cozy-twinkle { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.1;transform:scale(.55)} }
    @keyframes cozy-glow  { 0%,100%{opacity:.6} 50%{opacity:1} }
  `;
  document.head.appendChild(s);
}

function SnowScene({ storm }) {
  const flakes = useMemo(() => Array.from({length: storm ? 90 : 50}, () => ({
    left:     Math.random() * 100,
    size:     Math.random() * 4 + 2,
    duration: Math.random() * 8 + (storm ? 3 : 7),
    delay:    Math.random() * 12,
    opacity:  Math.random() * 0.55 + 0.3,
  })), [storm]);
  const stars = useMemo(() => Array.from({length: 35}, () => ({
    left:     Math.random() * 100,
    top:      Math.random() * 55,
    opacity:  Math.random() * 0.6 + 0.2,
    duration: Math.random() * 3 + 2,
    delay:    Math.random() * 6,
  })), []);
  return (
    <div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,#04091a 0%,#0b1a30 60%,#162540 100%)',overflow:'hidden'}}>
      {stars.map((s,i) => (
        <div key={i} style={{position:'absolute',left:s.left+'%',top:s.top+'%',width:2,height:2,borderRadius:'50%',background:'white',opacity:s.opacity,animation:`cozy-twinkle ${s.duration}s ${s.delay}s infinite`}}/>
      ))}
      {flakes.map((f,i) => (
        <div key={i} style={{position:'absolute',left:f.left+'%',top:-8,width:f.size,height:f.size,borderRadius:'50%',background:'white',opacity:f.opacity,animation:`${storm?'cozy-storm':'cozy-fall'} ${f.duration}s ${f.delay}s infinite linear, cozy-sway ${f.duration*1.6}s ${f.delay}s infinite ease-in-out`}}/>
      ))}
      <div style={{position:'absolute',bottom:0,left:0,right:0,height:60,background:'linear-gradient(0deg,rgba(190,215,255,0.18) 0%,transparent 100%)'}}/>
    </div>
  );
}

function FireScene() {
  const embers = useMemo(() => Array.from({length: 22}, () => ({
    left:     28 + Math.random() * 44,
    size:     Math.random() * 7 + 3,
    duration: Math.random() * 1.4 + 0.7,
    delay:    Math.random() * 2.5,
    color:    ['#ff4500','#ff6b00','#ffaa00','#ffd700'][Math.floor(Math.random()*4)],
  })), []);
  return (
    <div style={{position:'absolute',inset:0,background:'#070202',overflow:'hidden'}}>
      <div style={{position:'absolute',bottom:0,left:'5%',right:'5%',height:220,background:'radial-gradient(ellipse at 50% 100%,rgba(255,90,0,0.35) 0%,transparent 70%)'}}/>
      <div style={{position:'absolute',bottom:55,left:'22%',right:'22%',height:240,background:'radial-gradient(ellipse at 50% 92%,#cc3300 0%,#ff2200 15%,transparent 65%)',animation:'cozy-flicker 0.9s infinite',filter:'blur(10px)',transformOrigin:'bottom center'}}/>
      <div style={{position:'absolute',bottom:55,left:'28%',right:'28%',height:195,background:'radial-gradient(ellipse at 50% 90%,#ff8800 0%,#ff5500 25%,transparent 68%)',animation:'cozy-flicker 1.2s 0.15s infinite',filter:'blur(6px)',transformOrigin:'bottom center'}}/>
      <div style={{position:'absolute',bottom:55,left:'34%',right:'34%',height:140,background:'radial-gradient(ellipse at 50% 90%,#fff8e0 0%,#ffee00 15%,#ffaa00 45%,transparent 70%)',animation:'cozy-flicker 0.65s 0.08s infinite',filter:'blur(2px)',transformOrigin:'bottom center'}}/>
      <div style={{position:'absolute',bottom:44,left:'18%',right:'18%',height:18,background:'linear-gradient(180deg,#3a1500,#180a00)',borderRadius:10}}/>
      {embers.map((p,i) => (
        <div key={i} style={{position:'absolute',bottom:65,left:p.left+'%',width:p.size,height:p.size,borderRadius:'50%',background:p.color,animation:`cozy-ember ${p.duration}s ${p.delay}s infinite`}}/>
      ))}
    </div>
  );
}

function XmasScene() {
  const lights = useMemo(() => {
    const colors = ['#ff3333','#33ee33','#ffdd00','#3399ff','#ff66ff','#33ffee','#ffffff','#ff8800'];
    return Array.from({length: 70}, () => ({
      left:     Math.random() * 97 + 1.5,
      top:      Math.random() * 78 + 5,
      color:    colors[Math.floor(Math.random() * colors.length)],
      size:     Math.random() * 5 + 4,
      duration: Math.random() * 1.8 + 0.8,
      delay:    Math.random() * 5,
    }));
  }, []);
  return (
    <div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,#010801 0%,#021202 55%,#030d03 100%)',overflow:'hidden'}}>
      {[12,28,48,65,82].map((x,i) => {
        const h = 100 + i * 25;
        const w = 30 + i * 8;
        return <div key={x} style={{position:'absolute',bottom:0,left:x+'%',width:0,height:0,borderLeft:`${w/2}px solid transparent`,borderRight:`${w/2}px solid transparent`,borderBottom:`${h}px solid rgba(8,25,8,0.85)`}}/>;
      })}
      {lights.map((l,i) => (
        <div key={i} style={{position:'absolute',left:l.left+'%',top:l.top+'%',width:l.size,height:l.size,borderRadius:'50%',background:l.color,boxShadow:`0 0 ${l.size*2}px ${l.size/2}px ${l.color}`,animation:`cozy-twinkle ${l.duration}s ${l.delay}s infinite`}}/>
      ))}
      <div style={{position:'absolute',bottom:0,left:0,right:0,height:35,background:'linear-gradient(0deg,rgba(210,230,255,0.15) 0%,transparent 100%)'}}/>
    </div>
  );
}

function CozySceneRenderer({ id }) {
  if (id === 'fire')  return <FireScene/>;
  if (id === 'xmas')  return <XmasScene/>;
  if (id === 'storm') return <SnowScene storm/>;
  return <SnowScene/>;
}

function CozyScreensaver({ onDismiss }) {
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * COZY_SCENES.length));
  useEffect(() => { injectCozyCss(); }, []);
  const scene = COZY_SCENES[idx];
  return (
    <div onClick={onDismiss} style={{position:"fixed",inset:0,zIndex:9999,cursor:"pointer",overflow:"hidden"}}>
      <CozySceneRenderer id={scene.id}/>
      <ScreensaverClock/>
      <div style={{position:"absolute",bottom:28,left:28,right:28,display:"flex",alignItems:"flex-end",justifyContent:"space-between",pointerEvents:"none"}}>
        <div style={{color:"rgba(255,255,255,0.45)",fontSize:11}}>{scene.label} · Tap to wake</div>
        <button onClick={e=>{ e.stopPropagation(); setIdx(i=>(i+1)%COZY_SCENES.length); }}
          style={{pointerEvents:"all",background:"rgba(255,255,255,0.12)",border:"1px solid rgba(255,255,255,0.2)",borderRadius:20,color:"#fff",fontSize:12,padding:"6px 14px",cursor:"pointer",backdropFilter:"blur(6px)"}}>
          Next →
        </button>
      </div>
    </div>
  );
}

// ─── HANDWRITING PANEL ───────────────────────────────────────────────────────
// Pen ink capture shared by the handwriting panel and the home quick-add sheet.
// Fingers/palms are ignored; mouse is allowed so it can be tested off-device.
// Latency: desynchronized canvas, pointerrawupdate when available, and a
// predicted-stroke layer that draws slightly ahead of the pen tip.
function useInk(onPause) {
  const canvasRef  = useRef(null);
  const predictRef = useRef(null);
  const strokesRef = useRef([]);
  const activeRef  = useRef(null);
  const startTime  = useRef(Date.now());
  const ctxRef     = useRef(null);
  const pctxRef    = useRef(null);
  const pauseTimer = useRef(null);
  const onPauseRef = useRef(onPause);
  onPauseRef.current = onPause;
  const [strokeCount, setStrokeCount] = useState(0);

  const inkColor = XMAS ? HOLLY.ink : '#1e293b';
  const width = p => Math.max(2, (p || 0.5) * 6);
  const isInk = e => e.pointerType === 'pen' || e.pointerType === 'mouse';
  const xy = e => {
    const c = canvasRef.current, r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (c.offsetWidth / r.width || 1), y: (e.clientY - r.top) * (c.offsetHeight / r.height || 1) };
  };

  const clearPrediction = () => {
    const pc = predictRef.current;
    if (pc && pctxRef.current) pctxRef.current.clearRect(0, 0, pc.offsetWidth, pc.offsetHeight);
  };

  const handleMove = e => {
    const a = activeRef.current;
    if (!isInk(e) || !a) return;
    const ctx = ctxRef.current;
    let { x: lx, y: ly } = { x: a.x[a.x.length - 1], y: a.y[a.y.length - 1] };
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    for (const ev of (e.getCoalescedEvents?.() || [e])) {
      const { x, y } = xy(ev);
      a.x.push(x); a.y.push(y); a.t.push(Date.now() - startTime.current); a.p.push(ev.pressure || 0.5);
      ctx.lineWidth = width(ev.pressure);
      ctx.lineTo(x, y);
      lx = x; ly = y;
    }
    ctx.stroke();

    const predicted = e.getPredictedEvents?.() || [];
    clearPrediction();
    if (predicted.length && pctxRef.current) {
      const pctx = pctxRef.current;
      pctx.lineWidth = width(e.pressure);
      pctx.beginPath();
      pctx.moveTo(lx, ly);
      for (const ev of predicted) { const { x, y } = xy(ev); pctx.lineTo(x, y); }
      pctx.stroke();
    }
  };
  const handleMoveRef = useRef(handleMove);
  handleMoveRef.current = handleMove;

  useEffect(() => {
    const setup = (canvas, opts) => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      const ctx = canvas.getContext('2d', opts);
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = inkColor;
      return ctx;
    };
    ctxRef.current = setup(canvasRef.current, { desynchronized: true });
    if (predictRef.current) pctxRef.current = setup(predictRef.current, { desynchronized: true });

    // pointerrawupdate skips the per-frame batching of pointermove (secure contexts only, e.g. the localhost kiosk).
    const canvas = canvasRef.current;
    const raw = 'onpointerrawupdate' in window;
    const onRaw = e => handleMoveRef.current(e);
    if (raw) canvas.addEventListener('pointerrawupdate', onRaw);

    return () => {
      clearTimeout(pauseTimer.current);
      if (raw) canvas.removeEventListener('pointerrawupdate', onRaw);
    };
  }, []);

  const onPointerDown = e => {
    if (!isInk(e)) return;
    e.preventDefault();
    clearTimeout(pauseTimer.current);
    canvasRef.current.setPointerCapture(e.pointerId);
    const { x, y } = xy(e);
    activeRef.current = { x: [x], y: [y], t: [Date.now() - startTime.current], p: [e.pressure || 0.5] };
    const ctx = ctxRef.current;
    ctx.beginPath();
    ctx.arc(x, y, width(e.pressure) / 2, 0, Math.PI * 2);
    ctx.fillStyle = inkColor;
    ctx.fill();
  };
  const onPointerMove = e => {
    if ('onpointerrawupdate' in window) { if (isInk(e)) e.preventDefault(); return; }
    if (isInk(e)) e.preventDefault();
    handleMove(e);
  };
  const onPointerUp = e => {
    if (!isInk(e) || !activeRef.current) return;
    e.preventDefault();
    clearPrediction();
    strokesRef.current.push(activeRef.current);
    activeRef.current = null;
    setStrokeCount(c => c + 1);
    if (onPauseRef.current) {
      clearTimeout(pauseTimer.current);
      pauseTimer.current = setTimeout(() => onPauseRef.current([...strokesRef.current]), 900);
    }
  };
  const clear = () => {
    clearTimeout(pauseTimer.current);
    const c = canvasRef.current;
    ctxRef.current.clearRect(0, 0, c.offsetWidth, c.offsetHeight);
    clearPrediction();
    strokesRef.current = [];
    activeRef.current = null;
    startTime.current = Date.now();
    setStrokeCount(0);
  };

  return {
    canvasProps: { ref: canvasRef, onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
    predictProps: { ref: predictRef },
    canvasRef, strokesRef, strokeCount, clear,
  };
}

// Snapshot on white so the server's vision fallback sees dark ink on a light page.
function inkSnapshot(canvas) {
  if (!canvas) return undefined;
  const o = document.createElement('canvas');
  o.width = canvas.width; o.height = canvas.height;
  const x = o.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height);
  x.drawImage(canvas, 0, 0);
  return o.toDataURL('image/jpeg', 0.8);
}

async function recognizeInk(strokes, canvas) {
  const r = await fetch(`${API}/handwriting/recognize`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ strokes, image: inkSnapshot(canvas) }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || 'Recognition failed');
  return d.text;
}

function HandwritingPanel({ onDone, onCancel }) {
  const ink = useInk();
  const strokeCount = ink.strokeCount;
  const [result,   setResult]   = useState('');
  const [status,   setStatus]   = useState('idle'); // idle|recognizing|done|error
  const [errMsg,   setErrMsg]   = useState('');

  const clear = () => { ink.clear(); setResult(''); setStatus('idle'); setErrMsg(''); };

  const recognize = async () => {
    if (!ink.strokesRef.current.length) return;
    setStatus('recognizing');
    setErrMsg('');
    try {
      setResult(await recognizeInk(ink.strokesRef.current, ink.canvasRef.current));
      setStatus('done');
    } catch (err) {
      setErrMsg(err.message);
      setStatus('error');
    }
  };

  return (
    <div style={{position:'fixed',inset:0,zIndex:8000,background:'rgba(0,0,0,0.55)',display:'flex',alignItems:'flex-end'}}
      onClick={e => { if (e.target === e.currentTarget) onCancel(); }}>
      <div style={{width:'100%',background:'#fff',borderRadius:'24px 24px 0 0',padding:20,display:'flex',flexDirection:'column',gap:12,boxShadow:'0 -8px 40px rgba(0,0,0,0.25)'}}>

        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div>
            <span style={{fontSize:15,fontWeight:700,color:'#1e293b'}}>Write with stylus</span>
            <span style={{fontSize:12,color:'#94a3b8',marginLeft:8}}>pen only · palm ignored</span>
          </div>
          <button onClick={onCancel} style={{border:'none',background:'none',fontSize:22,cursor:'pointer',color:'#94a3b8',lineHeight:1}}>✕</button>
        </div>

        {/* Canvas — tall for comfortable writing */}
        <div style={{position:'relative'}}>
          <canvas {...ink.canvasProps}
            style={{width:'100%',height:200,background:'#f8fafc',borderRadius:14,border:'2px solid #e2e8f0',touchAction:'none',cursor:'crosshair',display:'block'}}
          />
          <canvas {...ink.predictProps}
            style={{position:'absolute',left:2,top:2,width:'calc(100% - 4px)',height:196,pointerEvents:'none'}}/>
        </div>

        {/* Result edit box */}
        {status === 'done' && (
          <input value={result} onChange={e => setResult(e.target.value)}
            style={{padding:'11px 14px',borderRadius:10,border:'2px solid #6366f1',fontSize:16,fontFamily:'inherit',outline:'none',background:'#eef2ff',color:'#1e293b'}}
            placeholder="Edit if needed…"
          />
        )}
        {status === 'error' && (
          <div style={{color:'#ef4444',fontSize:13,background:'#fef2f2',borderRadius:8,padding:'8px 12px'}}>{errMsg || 'Recognition failed'}</div>
        )}

        <div style={{display:'flex',gap:10}}>
          <button onClick={clear}
            style={{flex:1,padding:'13px 0',borderRadius:12,border:'2px solid #e2e8f0',background:'#fff',fontSize:14,fontWeight:600,color:'#64748b',cursor:'pointer',fontFamily:'inherit'}}>
            Clear
          </button>
          <button onClick={recognize} disabled={!strokeCount || status==='recognizing'}
            style={{flex:2,padding:'13px 0',borderRadius:12,border:'none',background:'#6366f1',fontSize:14,fontWeight:700,color:'#fff',cursor:(strokeCount&&status!=='recognizing')?'pointer':'default',fontFamily:'inherit',opacity:(!strokeCount||status==='recognizing')?0.5:1}}>
            {status==='recognizing' ? 'Reading…' : 'Recognize ✦'}
          </button>
          <button onClick={() => result && onDone(result)} disabled={!result}
            style={{flex:1,padding:'13px 0',borderRadius:12,border:'none',background:result?'#10b981':'#e2e8f0',fontSize:14,fontWeight:700,color:result?'#fff':'#94a3b8',cursor:result?'pointer':'default',fontFamily:'inherit'}}>
            Use
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── BUDGET TAB ──────────────────────────────────────────────────────────────
const CATEGORY_COLORS = {
  "Furniture":         { bg:"#dbeafe", text:"#1e40af" },
  "HOA/Insurance":     { bg:"#f0fdf4", text:"#166534" },
  "Paint":             { bg:"#fef9c3", text:"#854d0e" },
  "Installation Cost": { bg:"#f3e8ff", text:"#6b21a8" },
  "Misc Household Cost":{ bg:"#fce7f3", text:"#9d174d" },
  "Venmo":             { bg:"#e0f2fe", text:"#0369a1" },
  "Cats":              { bg:"#fff7ed", text:"#9a3412" },
  "Groceries":         { bg:"#dcfce7", text:"#15803d" },
  "Utilities":         { bg:"#f0fdf4", text:"#166534" },
};
function catColor(cat) {
  return CATEGORY_COLORS[cat] || { bg:"#f1f5f9", text:"#475569" };
}

const EMPTY_FORM = { category:"", item:"", date:"", paidBy:"Rabia", amount:"", reimbTo:"" };

function BudgetTab() {
  const [balances,  setBalances]  = useState(null);
  const [expenses,  setExpenses]  = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [err,       setErr]       = useState(null);
  const [filter,    setFilter]    = useState("");
  const [showForm,  setShowForm]  = useState(false);   // "add" | {editing row} | null
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);
  const [lastSync,  setLastSync]  = useState(null);

  const load = async () => {
    try {
      setLoading(true); setErr(null);
      const [b, e] = await Promise.all([
        fetch(`${API}/budget/balances`).then(r=>r.json()),
        fetch(`${API}/budget/expenses`).then(r=>r.json()),
      ]);
      if(b.error) throw new Error(b.error);
      if(e.error) throw new Error(e.error);
      setBalances(b.people || []);
      setExpenses(e.items  || []);
      setLastSync(new Date());
    } catch(e) { setErr(e.message); }
    finally    { setLoading(false); }
  };
  useEffect(()=>{ load(); },[]);

  const openAdd  = () => { setForm(EMPTY_FORM); setShowForm("add"); };
  const openEdit = row => { setForm({ category:row.category, item:row.item, date:row.date, paidBy:row.paidBy, amount:row.amount.replace(/[$,]/g,''), reimbTo:row.reimbTo }); setShowForm(row); };
  const closeForm = () => { setShowForm(null); };

  const saveForm = async () => {
    if(!form.item||!form.amount) return;
    setSaving(true);
    try {
      if(showForm==="add") {
        await fetch(`${API}/budget/expenses`, {
          method:"POST", headers:{"Content-Type":"application/json"},
          body:JSON.stringify(form),
        });
      } else {
        await fetch(`${API}/budget/expenses/${showForm._row}`, {
          method:"PUT", headers:{"Content-Type":"application/json"},
          body:JSON.stringify(form),
        });
      }
      setShowForm(null);
      await load();
    } catch(e) { alert(e.message); }
    finally { setSaving(false); }
  };

  const fmtAmt = s => {
    if(!s) return "—";
    const n = parseFloat(s.toString().replace(/[$,]/g,''));
    if(isNaN(n)) return s;
    return n.toLocaleString("en-US",{style:"currency",currency:"USD"});
  };

  const filtered = (expenses||[]).filter(e =>
    !filter ||
    e.item.toLowerCase().includes(filter.toLowerCase()) ||
    e.category.toLowerCase().includes(filter.toLowerCase()) ||
    e.paidBy.toLowerCase().includes(filter.toLowerCase())
  ).slice().reverse(); // most recent (last row in sheet) first

  // Group by category for summary
  const totals = {};
  (expenses||[]).forEach(e=>{
    const n=parseFloat(e.amount.replace(/[$,]/g,'')); if(isNaN(n)) return;
    totals[e.category]=(totals[e.category]||0)+n;
  });
  const grandTotal = Object.values(totals).reduce((a,b)=>a+b,0);

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>

      {/* ── Error ── */}
      {err && (
        <div style={{...CARD,padding:"16px 20px",background:"#fef2f2",border:"1.5px solid #fca5a5",color:"#b91c1c",fontSize:14}}>
          <strong>Sheets error:</strong> {err}
          <button onClick={load} style={{marginLeft:12,padding:"4px 12px",background:"#fee2e2",border:"1px solid #fca5a5",borderRadius:8,cursor:"pointer",color:"#b91c1c",fontSize:12}}>Retry</button>
        </div>
      )}

      {/* ── Balances summary ── */}
      <div style={{...CARD,padding:"20px 24px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div style={{fontSize:13,fontWeight:700,color:"#64748b",letterSpacing:0.8,textTransform:"uppercase"}}>Balances</div>
          {lastSync && <div style={{fontSize:11,color:"#94a3b8"}}>Synced {lastSync.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</div>}
        </div>
        {loading && !balances ? (
          <div style={{textAlign:"center",color:"#94a3b8",padding:20}}>Loading…</div>
        ) : (
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            {(balances||[]).map(p=>{
              const bal = parseFloat(p.balance?.toString().replace(/[$,]/g,'')||0);
              const isOwed = bal > 0;   // positive = owed money (red in sheet)
              const person = p.name?.toLowerCase()==='rabia' ? RABIA : CLARE;
              return (
                <div key={p.name} style={{background:`linear-gradient(145deg,${person.color}14,${person.color}06)`,border:`2px solid ${person.color}30`,borderRadius:18,padding:"16px 18px"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                    <Av person={person} size={36}/>
                    <div>
                      <div style={{fontSize:14,fontWeight:700,color:"#1e293b"}}>{p.name}</div>
                      <div style={{fontSize:11,color:"#94a3b8"}}>{isOwed?"is owed":"owes"}</div>
                    </div>
                    <div style={{marginLeft:"auto",fontWeight:900,fontSize:22,color:isOwed?"#dc2626":"#16a34a"}}>
                      {fmtAmt(Math.abs(bal).toString())}
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                    {[["Paid",p.paid],["Owes",p.owes],["Reimb. Sent",p.reimbSent],["Reimb. Received",p.reimbReceived]].map(([label,val])=>(
                      <div key={label} style={{background:"rgba(255,255,255,0.6)",borderRadius:10,padding:"6px 10px"}}>
                        <div style={{fontSize:10,color:"#94a3b8",fontWeight:600,textTransform:"uppercase",letterSpacing:0.5}}>{label}</div>
                        <div style={{fontSize:13,fontWeight:700,color:"#1e293b",marginTop:1}}>{val||"—"}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Expenses & Payments ── */}
      <div style={{...CARD,padding:"20px 24px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div>
            <div style={{fontSize:13,fontWeight:700,color:"#64748b",letterSpacing:0.8,textTransform:"uppercase"}}>Expenses &amp; Payments</div>
            <div style={{fontSize:12,color:"#94a3b8",marginTop:2}}>Total: <strong style={{color:"#1e293b"}}>{fmtAmt(grandTotal.toFixed(2))}</strong> · {(expenses||[]).length} items</div>
          </div>
          <button onClick={openAdd} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:"#6366f1",color:"#fff",border:"none",borderRadius:12,cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:700}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2.5" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg>
            Add
          </button>
        </div>

        {/* Search bar */}
        <div style={{position:"relative",marginBottom:12}}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:"#94a3b8"}}><circle cx="11" cy="11" r="7" stroke="#94a3b8" strokeWidth="2"/><line x1="16.5" y1="16.5" x2="21" y2="21" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"/></svg>
          <input value={filter} onChange={e=>setFilter(e.target.value)} inputMode="search" placeholder="Search items, categories…" style={{width:"100%",padding:"9px 12px 9px 36px",border:"1.5px solid #e2e8f0",borderRadius:12,fontSize:14,fontFamily:"inherit",outline:"none",background:"#f8fafc"}}/>
        </div>

        {/* Add/Edit form */}
        {showForm && (
          <div style={{background:"#f8fafc",border:"1.5px solid #e2e8f0",borderRadius:16,padding:"16px 18px",marginBottom:14}}>
            <div style={{fontSize:13,fontWeight:700,color:"#1e293b",marginBottom:12}}>{showForm==="add"?"New Expense":"Edit Expense"}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {[
                ["category","Category","text"],
                ["item","Item / Description","text"],
                ["date","Date","text"],
                ["paidBy","Paid By","text"],
                ["amount","Amount","text"],
                ["reimbTo","Reimb. To (if any)","text"],
              ].map(([key,label])=>(
                <div key={key} style={{display:"flex",flexDirection:"column",gap:4}}>
                  <label style={{fontSize:11,fontWeight:600,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5}}>{label}</label>
                  {key==="category" ? (
                    <select value={form[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} style={{padding:"8px 10px",border:"1.5px solid #e2e8f0",borderRadius:10,fontSize:13,fontFamily:"inherit",background:"#fff",outline:"none"}}>
                      <option value="">— Select —</option>
                      {["Cat","Dining out/groceries","Furniture","HOA/Insurance","Installation Cost","Misc Household Cost","Paint","Travel","Utilities","Venmo"].map(c=>(
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  ) : key==="paidBy" ? (
                    <select value={form[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} style={{padding:"8px 10px",border:"1.5px solid #e2e8f0",borderRadius:10,fontSize:13,fontFamily:"inherit",background:"#fff",outline:"none"}}>
                      <option>Rabia</option><option>Clare</option>
                    </select>
                  ) : (
                    <input value={form[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} inputMode="text" placeholder={key==="date"?"6/2/2025":""} style={{padding:"8px 10px",border:"1.5px solid #e2e8f0",borderRadius:10,fontSize:13,fontFamily:"inherit",outline:"none",background:"#fff"}}/>
                  )}
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:8,marginTop:14,justifyContent:"flex-end"}}>
              <button onClick={closeForm} style={{padding:"8px 18px",background:"#f1f5f9",border:"none",borderRadius:10,cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:600,color:"#64748b"}}>Cancel</button>
              <button onClick={saveForm} disabled={saving||!form.item||!form.amount} style={{padding:"8px 20px",background:saving?"#a5b4fc":"#6366f1",color:"#fff",border:"none",borderRadius:10,cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:700,opacity:(!form.item||!form.amount)?0.5:1}}>
                {saving?"Saving…":"Save to Sheet"}
              </button>
            </div>
          </div>
        )}

        {/* List */}
        {loading && !expenses ? (
          <div style={{textAlign:"center",color:"#94a3b8",padding:24}}>Loading expenses…</div>
        ) : (
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {filtered.length===0&&<div style={{textAlign:"center",color:"#94a3b8",padding:20,fontSize:14}}>No items found.</div>}
            {filtered.map(row=>{
              const cc = catColor(row.category);
              const isReimb = row.reimbTo || row.category?.toLowerCase()==='venmo';
              const person = row.paidBy?.toLowerCase()==='rabia' ? RABIA : row.paidBy?.toLowerCase()==='clare' ? CLARE : null;
              return (
                <div key={row._row} onClick={()=>openEdit(row)} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 14px",background:"#fff",borderRadius:14,border:"1.5px solid #f1f5f9",cursor:"pointer",transition:"background 0.12s"}}
                  onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
                  onMouseLeave={e=>e.currentTarget.style.background="#fff"}
                >
                  {/* Category badge */}
                  <div style={{flexShrink:0,padding:"3px 9px",borderRadius:20,background:cc.bg,color:cc.text,fontSize:11,fontWeight:700,whiteSpace:"nowrap",maxWidth:110,overflow:"hidden",textOverflow:"ellipsis"}}>{row.category||"—"}</div>
                  {/* Description + date */}
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:600,color:"#1e293b",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{row.item||"—"}</div>
                    <div style={{fontSize:11,color:"#94a3b8",marginTop:1,display:"flex",gap:8}}>
                      <span>{row.date}</span>
                      {isReimb && <span style={{background:"#fef9c3",color:"#a16207",borderRadius:6,padding:"0 6px",fontWeight:600}}>Reimb → {row.reimbTo}</span>}
                    </div>
                  </div>
                  {/* Paid by avatar */}
                  {person && <Av person={person} size={22}/>}
                  {/* Amount */}
                  <div style={{fontSize:14,fontWeight:800,color:isReimb?"#dc2626":"#1e293b",whiteSpace:"nowrap"}}>{fmtAmt(row.amount)}</div>
                  {/* Edit pen */}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{flexShrink:0,opacity:0.3}}><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="#64748b" strokeWidth="2" strokeLinecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#64748b" strokeWidth="2" strokeLinecap="round"/></svg>
                </div>
              );
            })}
          </div>
        )}

        {/* Reload */}
        <div style={{textAlign:"center",marginTop:14}}>
          <button onClick={load} disabled={loading} style={{padding:"7px 20px",background:"#f1f5f9",border:"none",borderRadius:10,cursor:"pointer",fontFamily:"inherit",fontSize:12,fontWeight:600,color:"#64748b",opacity:loading?0.5:1}}>
            {loading?"Syncing…":"↻ Sync with Sheet"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── SETTINGS TAB ────────────────────────────────────────────────────────────
function SettingsTab({ zoom, zoomIn, zoomOut, resetZoom, wide, navVisible, setNavVisible, onGuestMode }) {
  const [lan, setLan] = useState(null);
  const [pinSet, setPinSet] = useState(null);
  useEffect(() => { fetch(`${API}/lan-address`).then(r=>r.json()).then(d=>setLan(d.url||null)).catch(()=>{}); }, []);
  useEffect(() => { fetch(`${API}/guest`).then(r=>r.json()).then(d=>setPinSet(!!d.pinSet)).catch(()=>{}); }, []);
  const label = { fontSize:15, fontWeight:700, color:"#1e293b" };
  const hint  = { fontSize:12, color:"#94a3b8", marginTop:2 };
  const round = { width:52, height:52, borderRadius:"50%", border:`2px solid ${ACCENT_D}22`, background:"transparent",
                  fontSize:26, lineHeight:1, color:ACCENT_D, cursor:"pointer", fontFamily:"inherit" };
  const row   = { display:"flex", alignItems:"center", justifyContent:"space-between", gap:16, padding:"18px 20px" };
  return (
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      <div style={{...CARD, overflow:"hidden"}}>
        <div style={{padding:"16px 20px 0",fontSize:12,fontWeight:800,letterSpacing:1.5,textTransform:"uppercase",color:"#94a3b8"}}>Display</div>
        <div style={row}>
          <div>
            <div style={label}>Zoom</div>
            <div style={hint}>Size of everything on this screen</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <button onClick={zoomOut} style={round} aria-label="Zoom out">−</button>
            <span style={{fontSize:18,fontWeight:800,color:"#1e293b",minWidth:58,textAlign:"center",fontVariantNumeric:"tabular-nums"}}>{Math.round(zoom*100)}%</span>
            <button onClick={zoomIn} style={round} aria-label="Zoom in">+</button>
            <button onClick={resetZoom} style={{padding:"12px 16px",borderRadius:12,border:`1.5px solid ${ACCENT_D}22`,background:"transparent",color:"#64748b",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>Reset</button>
          </div>
        </div>
        {wide && (
          <div style={{...row, borderTop:"1px solid #00000010"}}>
            <div>
              <div style={label}>Sidebar</div>
              <div style={hint}>Show the tab list on the left</div>
            </div>
            <button onClick={()=>setNavVisible(v=>!v)} role="switch" aria-checked={navVisible}
              style={{width:60,height:34,borderRadius:99,border:"none",cursor:"pointer",position:"relative",background:navVisible?ACCENT3:"#cbd5e1",transition:"background 0.2s"}}>
              <span style={{position:"absolute",top:4,left:navVisible?30:4,width:26,height:26,borderRadius:"50%",background:"#fff",transition:"left 0.2s",boxShadow:"0 1px 4px rgba(0,0,0,0.2)"}}/>
            </button>
          </div>
        )}
      </div>
      <div style={{...CARD, overflow:"hidden"}}>
        <div style={{padding:"16px 20px 0",fontSize:12,fontWeight:800,letterSpacing:1.5,textTransform:"uppercase",color:"#94a3b8"}}>Guests</div>
        <div style={row}>
          <div>
            <div style={label}>Guest mode</div>
            <div style={hint}>{pinSet === false
              ? "Set a guest PIN on the hub first (GUEST_PIN in server/.env)."
              : "Shows only lights, time and weather. To leave, hold the button at the bottom for 3 seconds and enter your PIN."}</div>
          </div>
          <button onClick={onGuestMode} disabled={!pinSet}
            style={{flexShrink:0,padding:"12px 18px",minHeight:48,borderRadius:12,border:"none",background:ACCENT3,color:"#fff",fontWeight:800,fontSize:14,cursor:pinSet?"pointer":"not-allowed",opacity:pinSet?1:0.4,fontFamily:"inherit"}}>
            Turn on
          </button>
        </div>
        {lan && (
          <div style={{...row, borderTop:"1px solid #00000010", display:"block"}}>
            <div style={label}>Guest link for phones</div>
            <div style={hint}>Guests on the home Wi-Fi can open this to get the same lights, time and weather view.</div>
            <div style={{marginTop:10,padding:"12px 14px",borderRadius:12,background:"#00000008",fontSize:16,fontWeight:700,color:"#1e293b",userSelect:"text",WebkitUserSelect:"text",overflowWrap:"anywhere"}}>{lan}/?guest</div>
          </div>
        )}
      </div>
      <div style={{fontSize:12,fontWeight:800,letterSpacing:1.5,textTransform:"uppercase",color:"#94a3b8",padding:"4px 4px 0"}}>System status</div>
      <DebugTab/>
    </div>
  );
}

function DebugTab() {
  const API = import.meta.env.VITE_API_URL || '';
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [ts,      setTs]      = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const d = await fetch(`${API}/api/debug/system`).then(r=>r.json());
      setData(d);
      setTs(new Date());
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  }, [API]);

  useEffect(()=>{ load(); }, [load]);

  const Dot = ({ok, warn}) => (
    <span style={{
      display:"inline-block",width:10,height:10,borderRadius:"50%",flexShrink:0,
      background: ok==="ok"?"#10b981": ok==="warn"?"#f59e0b": ok==="error"?"#ef4444":"#94a3b8",
      boxShadow: ok==="ok"?"0 0 0 3px #10b98120": ok==="warn"?"0 0 0 3px #f59e0b20": ok==="error"?"0 0 0 3px #ef444420":"none",
    }}/>
  );

  const Section = ({title, color, children}) => (
    <div style={{...CARD,overflow:"hidden"}}>
      <div style={{padding:"12px 16px",borderBottom:"1px solid #f1f5f9",background:"#fafafa",display:"flex",alignItems:"center",gap:10}}>
        <div style={{width:10,height:10,borderRadius:3,background:color,flexShrink:0}}/>
        <div style={{fontSize:14,fontWeight:800,color:"#1e293b"}}>{title}</div>
      </div>
      <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:10}}>
        {children}
      </div>
    </div>
  );

  const Row = ({label, value, status, mono=false}) => (
    <div style={{display:"flex",alignItems:"flex-start",gap:10,minHeight:24}}>
      {status && <Dot ok={status} style={{marginTop:4}}/>}
      <span style={{fontSize:12,fontWeight:600,color:"#64748b",minWidth:140,flexShrink:0}}>{label}</span>
      <span style={{fontSize:12,color:"#1e293b",fontFamily:mono?"monospace":"inherit",wordBreak:"break-all",flex:1}}>{value??<span style={{color:"#94a3b8"}}>—</span>}</span>
    </div>
  );

  const statusColor = s => s==="ok"||s==="authenticated"?"ok": s==="not_configured"||s==="initializing"?"warn":"error";

  if (loading) return <div style={{padding:40,textAlign:"center",color:"#94a3b8",fontSize:14}}>Loading system status…</div>;
  if (error)   return <div style={{padding:40,textAlign:"center",color:"#ef4444",fontSize:14}}>Error: {error}</div>;
  if (!data)   return null;

  const { lights, motion, weather, tasks_sheet: tasksSheet, google_calendar: gcal, pushover, env } = data;

  return (
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{fontSize:20,fontWeight:800,color:"#1e293b"}}>System Status</div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          {ts && <span style={{fontSize:11,color:"#94a3b8"}}>Updated {ts.toLocaleTimeString()}</span>}
          <button onClick={load} style={{fontSize:12,padding:"7px 16px",borderRadius:99,border:"1px solid #e2e8f0",background:"#fff",cursor:"pointer",fontFamily:"inherit",fontWeight:600,color:"#64748b"}}>↻ Refresh</button>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))",gap:16}}>

        {/* Lights */}
        <Section title="Lights (Tapo)" color="#fbbf24">
          <Row label="Status" value={lights.status} status={statusColor(lights.status)}/>
          <Row label="Credentials" value={lights.credentials_set ? "Set ✓" : "Missing in .env"} status={lights.credentials_set?"ok":"error"}/>
          {lights.devices.length===0 && <Row label="Devices" value="None configured (check .env IPs)" status="warn"/>}
          {lights.devices.map(d=>(
            <div key={d.alias} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",background:d.unreachable?"#fef2f2":d.connected?"#f0fdf4":"#fefce8",borderRadius:10}}>
              <Dot ok={d.unreachable?"error":d.connected?"ok":"warn"}/>
              <span style={{fontSize:12,fontWeight:600,color:"#1e293b",flex:1}}>{d.alias}</span>
              <span style={{fontSize:11,color:"#64748b",fontFamily:"monospace"}}>{d.host}</span>
              <span style={{fontSize:11,fontWeight:700,color:d.on?"#10b981":"#94a3b8",marginLeft:4}}>{d.unreachable?"unreachable":d.connected?(d.on?"ON":"OFF"):"connecting…"}</span>
            </div>
          ))}
          {lights.log.length>0 && (
            <details>
              <summary style={{fontSize:11,color:"#94a3b8",cursor:"pointer"}}>Last {lights.log.length} log entries</summary>
              <div style={{marginTop:6,background:"#f8fafc",borderRadius:8,padding:"8px 10px",maxHeight:160,overflowY:"auto"}}>
                {lights.log.map((l,i)=><div key={i} style={{fontSize:10,fontFamily:"monospace",color:"#475569",lineHeight:1.6}}>{l}</div>)}
              </div>
            </details>
          )}
        </Section>

        {/* Motion sensor */}
        <Section title="Motion Sensor (PIR)" color="#f472b6">
          <Row label="Status" value={motion.ready?"Ready":motion.error||"Not ready"} status={motion.ready?"ok":motion.error?"error":"warn"}/>
          <Row label="Library" value={motion.lib}/>
          <Row label="GPIO Pin" value={`GPIO ${motion.pin} (Pin ${motion.pin===17?11:motion.pin})`} mono/>
          <Row label="Fires detected" value={motion.fires} status={motion.fires>0?"ok":motion.ready?"warn":undefined}/>
          <Row label="Last motion" value={motion.last_motion ? `${motion.seconds_ago}s ago (${new Date(motion.last_motion).toLocaleTimeString()})` : "Never"} status={motion.last_motion?(motion.seconds_ago<120?"ok":"warn"):undefined}/>
          {motion.error && (
            <div style={{background:"#fef2f2",borderRadius:8,padding:"8px 10px",fontSize:11,color:"#ef4444",fontFamily:"monospace",wordBreak:"break-all"}}>{motion.error}</div>
          )}
          <button onClick={async()=>{
            await fetch(`${API}/api/motion/simulate`,{method:"POST"});
            setTimeout(load,500);
          }} style={{alignSelf:"flex-start",fontSize:11,padding:"5px 12px",borderRadius:99,border:"1px solid #f472b640",background:"#fdf2f8",color:"#db2777",cursor:"pointer",fontFamily:"inherit",fontWeight:600}}>
            🚶 Simulate motion
          </button>
        </Section>

        {/* Weather */}
        <Section title="Weather (Open-Meteo)" color="#0ea5e9">
          <Row label="Status" value={weather.status} status={statusColor(weather.status)}/>
          <Row label="Location" value={`${weather.location.city} (${weather.location.lat}, ${weather.location.lon})`}/>
          {weather.error && (
            <div style={{background:"#fef2f2",borderRadius:8,padding:"8px 10px",fontSize:11,color:"#ef4444",wordBreak:"break-all"}}>{weather.error}</div>
          )}
        </Section>

        {/* Tasks sheet */}
        <Section title="Tasks (Google Sheet)" color="#10b981">
          <Row label="Open items" value={tasksSheet?.count ?? "–"} status={tasksSheet?.error ? "error" : "ok"}/>
          <Row label="Last loaded" value={tasksSheet?.loadedAt ? new Date(tasksSheet.loadedAt).toLocaleTimeString() : "never"} status={tasksSheet?.loadedAt ? "ok" : "error"}/>
          {tasksSheet?.error && (
            <div style={{background:"#fef2f2",borderRadius:8,padding:"8px 10px",fontSize:11,color:"#ef4444",wordBreak:"break-all"}}>{tasksSheet.error}</div>
          )}
        </Section>

        {/* Google Calendar */}
        <Section title="Google Calendar" color="#38bdf8">
          <Row label="Client ID" value={gcal.client_id_set?"Set in .env ✓":"Missing GOOGLE_CLIENT_ID"} status={gcal.client_id_set?"ok":"error"}/>
          <Row label="Client Secret" value={gcal.client_secret_set?"Set in .env ✓":"Missing GOOGLE_CLIENT_SECRET"} status={gcal.client_secret_set?"ok":"error"}/>
          <Row label="OAuth tokens" value={gcal.tokens_saved?"Saved ✓":"Not authenticated"} status={gcal.tokens_saved?"ok":"warn"}/>
          {gcal.token_expiry && <Row label="Token expires" value={new Date(gcal.token_expiry).toLocaleString()}/>}
          <Row label="Overall status" value={gcal.status} status={statusColor(gcal.status==="authenticated"?"ok":gcal.status)}/>
          {!gcal.tokens_saved && gcal.client_id_set && (
            <a href="/api/auth/google" target="_blank" rel="noreferrer" style={{alignSelf:"flex-start",fontSize:11,padding:"5px 12px",borderRadius:99,border:"1px solid #38bdf440",background:"#f0f9ff",color:"#0284c7",fontWeight:600,display:"inline-block"}}>
              🔗 Authenticate with Google
            </a>
          )}
        </Section>


        {/* Pushover */}
        {pushover && (
        <Section title="Pushover (Phone Ping)" color="#f97316">
          <Row label="App Token"        value={pushover.app_token_set  ? `Set ✓ (${pushover.app_token_hint})`  : 'Missing PUSHOVER_APP_TOKEN'}  status={pushover.app_token_set ?'ok':'error'}/>
          <Row label="Rabia user key"   value={pushover.rabia_user_set ? `Set ✓ (${pushover.rabia_user_hint})` : 'Missing PUSHOVER_RABIA_USER'}  status={pushover.rabia_user_set?'ok':'error'}/>
          <Row label="Clare user key"   value={pushover.clare_user_set ? `Set ✓ (${pushover.clare_user_hint})` : 'Missing PUSHOVER_CLARE_USER'}   status={pushover.clare_user_set?'ok':'error'}/>
          {(!pushover.app_token_set || !pushover.rabia_user_set || !pushover.clare_user_set) && (
            <div style={{background:'#fff7ed',borderRadius:8,padding:'8px 10px',fontSize:11,color:'#c2410c'}}>
              Add missing keys to <code>.env</code> on the Pi, then restart the server.
            </div>
          )}
        </Section>
        )}

        {/* Environment */}
        <Section title="Environment" color="#6366f1">
          <Row label="Port" value={env.port} mono/>
          <Row label="Node env" value={env.node_env} mono/>
          <Row label="Latitude" value={env.lat} mono/>
          <Row label="Longitude" value={env.lon} mono/>
          <Row label="City" value={env.city}/>
        </Section>


      </div>
    </div>
  );
}

// ─── Find My Tab ─────────────────────────────────────────────────────────────
const DEVICE_ICONS = {
  iphone:  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="6" y="1" width="12" height="22" rx="3" stroke="currentColor" strokeWidth="1.8"/><line x1="10" y1="5" x2="14" y2="5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="12" cy="19" r="1" fill="currentColor"/></svg>,
  ipad:    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="4" y="1" width="16" height="22" rx="3" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/></svg>,
  mac:     <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="2" y="4" width="20" height="13" rx="2" stroke="currentColor" strokeWidth="1.8"/><path d="M8 21h8M12 17v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  watch:   <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="7" y="6" width="10" height="12" rx="3" stroke="currentColor" strokeWidth="1.8"/><line x1="9" y1="4" x2="15" y2="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="9" y1="20" x2="15" y2="20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  airpods: <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M8 6a4 4 0 014 4v4H8V10A4 4 0 018 6z" stroke="currentColor" strokeWidth="1.8"/><path d="M16 6a4 4 0 014 4v4h-4V10a4 4 0 014-4z" stroke="currentColor" strokeWidth="1.8"/></svg>,
  item:    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="3" fill="currentColor" opacity="0.4"/><line x1="12" y1="4" x2="12" y2="2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  device:  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="5" y="2" width="14" height="20" rx="3" stroke="currentColor" strokeWidth="1.8"/></svg>,
};

function BatteryBar({ level, charging }) {
  if (level == null) return null;
  const pct = Math.round(level * 100);
  const col = charging ? '#10b981' : pct > 30 ? '#10b981' : pct > 15 ? '#f59e0b' : '#ef4444';
  return (
    <div style={{ display:'flex', alignItems:'center', gap:4 }}>
      <div style={{ width:28, height:12, border:`1.5px solid ${col}`, borderRadius:3, position:'relative', display:'flex', alignItems:'center', padding:1 }}>
        <div style={{ width:`${pct}%`, height:'100%', background:col, borderRadius:2, transition:'width 0.3s' }}/>
        <div style={{ position:'absolute', right:-4, top:'50%', transform:'translateY(-50%)', width:3, height:6, background:col, borderRadius:'0 2px 2px 0' }}/>
      </div>
      <span style={{ fontSize:11, color:'#64748b' }}>{charging ? '⚡' : ''}{pct}%</span>
    </div>
  );
}

function FindMyTab() {
  const [states, setStates] = useState({ rabia: 'idle', clare: 'idle' });
  const [lastPing, setLastPing] = useState({ rabia: null, clare: null });

  const ping = async (who) => {
    setStates(s => ({ ...s, [who]: 'sending' }));
    try {
      const r = await fetch(`${API}/ping/${who}`, { method: 'POST' });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Failed');
      setLastPing(p => ({ ...p, [who]: new Date() }));
      setStates(s => ({ ...s, [who]: 'sent' }));
      setTimeout(() => setStates(s => ({ ...s, [who]: 'idle' })), 4000);
    } catch(e) {
      setStates(s => ({ ...s, [who]: 'error:' + e.message }));
      setTimeout(() => setStates(s => ({ ...s, [who]: 'idle' })), 5000);
    }
  };

  const cards = [
    { who:'rabia', person:RABIA },
    { who:'clare', person:CLARE },
  ];

  return (
    <div style={{ maxWidth:480, margin:'0 auto', paddingTop:32, display:'flex', flexDirection:'column', gap:16 }}>
      {/* Header */}
      <div style={{ textAlign:'center', marginBottom:8 }}>
        <div style={{ fontSize:44, marginBottom:10 }}>📱</div>
        <div style={{ fontSize:22, fontWeight:800, color:'#1e293b' }}>Ping a Phone</div>
        <div style={{ fontSize:14, color:'#64748b', marginTop:6 }}>
          Sends a Pushover emergency alert — bypasses silent mode<br/>when Critical Alerts is enabled in iOS Settings.
        </div>
      </div>

      {cards.map(({ who, person }) => {
        const st = states[who];
        const sending = st === 'sending';
        const sent    = st === 'sent';
        const errMsg  = st.startsWith('error:') ? st.slice(6) : null;
        const lp      = lastPing[who];

        return (
          <div key={who} style={{
            background:'#fff', borderRadius:20, overflow:'hidden',
            boxShadow:'0 2px 12px rgba(0,0,0,0.07)',
            border: sent ? `2px solid ${person.color}` : '2px solid transparent',
            transition:'border-color 0.3s',
          }}>
            {/* Person header */}
            <div style={{
              background:`linear-gradient(135deg,${person.color}18,${person.color}08)`,
              padding:'16px 20px', display:'flex', alignItems:'center', gap:14,
            }}>
              <Av person={person} size={52}/>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:18, fontWeight:800, color:'#1e293b' }}>{person.name}</div>
                {lp && (
                  <div style={{ fontSize:12, color:'#94a3b8', marginTop:2 }}>
                    Last pinged {lp.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true})}
                  </div>
                )}
              </div>
            </div>

            {/* Ping button */}
            <div style={{ padding:'16px 20px' }}>
              <button
                onClick={() => !sending && ping(who)}
                disabled={sending}
                style={{
                  width:'100%', padding:'14px', borderRadius:14, border:'none',
                  background: sent    ? '#dcfce7'
                            : errMsg  ? '#fef2f2'
                            : sending ? `${person.color}88`
                            : person.color,
                  color:  sent   ? '#16a34a'
                        : errMsg ? '#ef4444'
                        : '#fff',
                  fontSize:16, fontWeight:700, cursor: sending ? 'wait' : 'pointer',
                  fontFamily:'inherit', transition:'all 0.2s',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:10,
                }}
              >
                {sending ? (
                  <>
                    <span style={{ display:'inline-block', animation:'spin 1s linear infinite' }}>⏳</span>
                    Sending…
                  </>
                ) : sent ? (
                  <>✓ Notification sent!</>
                ) : errMsg ? (
                  <>{errMsg}</>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
                      <path d="M13.73 21a2 2 0 01-3.46 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Ping {person.name}&apos;s iPhone
                  </>
                )}
              </button>
            </div>
          </div>
        );
      })}

      {/* Setup hint */}

      <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
    </div>
  );
}



// ─── NAV ─────────────────────────────────────────────────────────────────────
// ─── GUEST MODE ──────────────────────────────────────────────────────────────
// Lights, time and weather only. On the wall screen it is switched on in Settings and left
// by holding a button and entering the PIN (GUEST_PIN in server/.env); a phone opened with
// ?guest in the link always shows it.
// It hides the rest of the app — it is not a lock: the API is still open on the home network.
const GUEST_LINK = new URLSearchParams(window.location.search).has("guest");
const GUEST_HOLD_MS = 3000;

function GuestPinPad({ onUnlock, onCancel }) {
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!pin || busy) return;
    setBusy(true);
    try {
      const r = await fetch(`${API}/guest/unlock`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ pin }) });
      const d = await r.json().catch(() => ({}));
      if (d.ok) return onUnlock();
      setMsg(d.error || "Wrong PIN");
    } catch { setMsg("Couldn't reach the hub. Try again."); }
    setPin(""); setBusy(false);
  };
  const key = { height:64, borderRadius:16, border:"1.5px solid #00000014", background:"#fff", fontSize:26, fontWeight:700, color:"#1e293b", cursor:"pointer", fontFamily:"inherit" };
  return createPortal(
    <div style={{position:"fixed",inset:0,zIndex:2000,background:"rgba(0,0,0,0.5)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'DM Sans','Inter','Ubuntu','Noto Sans',system-ui,sans-serif"}}
         onClick={e => { if (e.target === e.currentTarget) onCancel(); }}>
      <div style={{width:300,background:"#f8fafc",borderRadius:24,padding:22,display:"flex",flexDirection:"column",gap:14,boxShadow:"0 12px 40px rgba(0,0,0,0.3)"}}>
        <div style={{fontSize:18,fontWeight:800,color:"#1e293b",textAlign:"center"}}>Enter PIN to exit</div>
        <div style={{height:36,display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
          {pin ? [...pin].map((_,i) => <span key={i} style={{width:14,height:14,borderRadius:"50%",background:"#1e293b"}}/>)
               : <span style={{fontSize:14,fontWeight:600,color: msg ? "#dc2626" : "#94a3b8"}}>{msg || "Guest mode stays on without it"}</span>}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
          {["1","2","3","4","5","6","7","8","9"].map(n =>
            <button key={n} onClick={() => { setMsg(""); setPin(p => (p + n).slice(0, 12)); }} style={key}>{n}</button>)}
          <button onClick={() => setPin(p => p.slice(0, -1))} aria-label="Delete" style={{...key,fontSize:20,background:"transparent"}}>⌫</button>
          <button onClick={() => { setMsg(""); setPin(p => (p + "0").slice(0, 12)); }} style={key}>0</button>
          <button onClick={submit} disabled={!pin || busy} style={{...key,fontSize:16,fontWeight:800,background:"#1e293b",color:"#fff",opacity:(!pin||busy)?0.4:1}}>OK</button>
        </div>
        <button onClick={onCancel} style={{minHeight:44,border:"none",background:"transparent",color:"#64748b",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Cancel</button>
      </div>
    </div>,
    document.body
  );
}

function HoldToExit({ onExit }) {
  const [holding, setHolding] = useState(false);
  const [asking, setAsking] = useState(false);
  const timer = useRef(null);
  const start = e => { e.preventDefault(); setHolding(true); timer.current = setTimeout(() => { setHolding(false); setAsking(true); }, GUEST_HOLD_MS); };
  const stop  = () => { clearTimeout(timer.current); setHolding(false); };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
    <button onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e=>e.preventDefault()}
      style={{position:"relative",overflow:"hidden",alignSelf:"center",marginTop:8,padding:"14px 22px",minHeight:48,borderRadius:99,
        border:"1.5px solid #00000018",background:"transparent",color:"#64748b",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",touchAction:"none"}}>
      <span style={{position:"absolute",inset:0,background:"#00000012",transformOrigin:"left",transform:`scaleX(${holding?1:0})`,
        transition: holding ? `transform ${GUEST_HOLD_MS}ms linear` : "transform 0.2s"}}/>
      <span style={{position:"relative"}}>{holding ? "Keep holding…" : "Hold to exit guest mode"}</span>
    </button>
    {/* Outside the button: React events from a portal still bubble to its parent component */}
    {asking && <GuestPinPad onUnlock={onExit} onCancel={() => setAsking(false)}/>}
    </>
  );
}

function GuestView({ wx, sun, onExit }) {
  const section = {fontSize:12,fontWeight:800,letterSpacing:1.5,textTransform:"uppercase",color:"#94a3b8",padding:"0 4px"};
  return (
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      <div style={{fontSize:22,fontWeight:800,color:XMAS?HOLLY.ink:"#1e293b",padding:"0 4px"}}>Welcome! 👋</div>
      <div style={section}>Lights</div>
      <LightsTab/>
      <div style={{...section,paddingTop:8}}>Weather</div>
      <WeatherTab wx={wx} sun={sun}/>
      {onExit && <HoldToExit onExit={onExit}/>}
    </div>
  );
}

const NAV = [
  { id:"home",      label:"Home",      color:XMAS?ACCENT2:"#f472b6", icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><polyline points="9 22 9 12 15 12 15 22" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg> },
  { id:"tasks",     label:"Tasks",     color:"#10b981", icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.8"/><line x1="8" y1="9" x2="16" y2="9" stroke="currentColor" strokeWidth="1.5"/><line x1="8" y1="13" x2="13" y2="13" stroke="currentColor" strokeWidth="1.5"/><circle cx="6" cy="9" r="1.2" fill="currentColor"/><circle cx="6" cy="13" r="1.2" fill="currentColor"/></svg> },
  { id:"lights",    label:"Lights",    color:XMAS?HOLLY.gold:"#fbbf24", icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2C8.7 2 6 4.7 6 8c0 2.5 1.4 4.7 3.5 5.9V18h5v-4.1C16.6 12.7 18 10.5 18 8c0-3.3-2.7-6-6-6z" stroke="currentColor" strokeWidth="1.8"/><line x1="9.5" y1="18" x2="14.5" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><line x1="10.5" y1="21" x2="13.5" y2="21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> },
  { id:"weather",   label:"Weather",   color:XMAS?ACCENT:"#0ea5e9", icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10" r="4" stroke="currentColor" strokeWidth="1.8"/><line x1="12" y1="3" x2="12" y2="5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><line x1="19" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><path d="M7 18c0-2.8 2.2-5 5-5s5 2.2 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { id:"groceries", label:"Groceries", color:GROCERY, icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.8"/><path d="M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { id:"calendar",  label:"Calendar",  color:XMAS?ACCENT:"#38bdf8", icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.8"/><line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="1.5"/></svg> },
  { id:"budget",    label:"Budget",    color:"#10b981", icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="2" y="5" width="20" height="14" rx="3" stroke="currentColor" strokeWidth="1.8"/><line x1="2" y1="10" x2="22" y2="10" stroke="currentColor" strokeWidth="1.5"/><circle cx="7" cy="15" r="1.5" fill="currentColor"/><line x1="11" y1="15" x2="17" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> },
  { id:"findmy",    label:"Find My",   color:"#34d399", icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10" r="4" stroke="currentColor" strokeWidth="1.8"/><path d="M12 2C7.6 2 4 5.6 4 10c0 5.4 8 12 8 12s8-6.6 8-12c0-4.4-3.6-8-8-8z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg> },
  { id:"settings",  label:"Settings",     color:"#64748b", icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
];

// ─── NIGHT DARK SCREEN ───────────────────────────────────────────────────────
// Wall screen only: midnight to 6am the display goes into standby (fully dark). A tap
// wakes it at half brightness; it goes dark again after 3 minutes without a touch.
// Motion does not wake it. The server also watches the touchscreen while it is off.
const NIGHT_END_HOUR = 6;
const NIGHT_AWAKE_MS = 3 * 60 * 1000;
const NIGHT_STANDBY = false;
function useNightDark(lastTouch) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    if (!ON_KIOSK) return;
    const check = () => {
      const night = new Date().getHours() < NIGHT_END_HOUR;
      setDark(night && Date.now() - lastTouch.current > NIGHT_AWAKE_MS);
    };
    check();
    const id = setInterval(check, 10_000);
    return () => clearInterval(id);
  }, []);
  // Standby would give a true 0%, but this display drops its touchscreen ~10s into
  // standby, so a tap could not wake it. Keep the display on (black) and only make
  // sure it is on. Set NIGHT_STANDBY to true if waking another way (e.g. motion).
  useEffect(() => {
    if (!ON_KIOSK) return;
    fetch(`${API}/display/${dark && NIGHT_STANDBY ? "off" : "on"}`, { method:"POST" }).catch(()=>{});
  }, [dark]);
  // If the server saw a tap while the display was off, wake up here too.
  useEffect(() => {
    if (!ON_KIOSK || !dark) return;
    const id = setInterval(async () => {
      try {
        const d = await fetch(`${API}/display`).then(r => r.json());
        if (d.wokeAt > lastTouch.current) { lastTouch.current = d.wokeAt; setDark(false); }
      } catch {}
    }, 1500);
    return () => clearInterval(id);
  }, [dark]);
  return [dark, setDark];
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
function AppInner() {
  const [tab,        setTab]        = useState("home");
  const [screensaver,setScreensaver]= useState(false);
  const [navVisible, setNavVisible] = useState(() => localStorage.getItem('navVisible') === 'true');
  const [guestMode, setGuestMode] = useState(() => localStorage.getItem('guestMode') === 'true');
  const guest = GUEST_LINK || guestMode;
  useEffect(() => { localStorage.setItem('guestMode', String(guestMode)); }, [guestMode]);
  const hub  = useHub();
  const wide = useWide();
  const lastTouch = useRef(Date.now());
  const [nightDark, setNightDark] = useNightDark(lastTouch);
  const wakeFromNight = e => {
    e.preventDefault(); e.stopPropagation();
    lastTouch.current = Date.now();
    setNightDark(false); setScreensaver(false); setTab("home");
  };

  useEffect(() => { localStorage.setItem('navVisible', String(navVisible)); }, [navVisible]);

  // Kiosk never reloads on its own — pick up new deploys by watching the bundle name in index.html.
  useEffect(() => {
    const current = document.querySelector('script[src*="/assets/index-"]')?.getAttribute('src');
    if (!current) return;
    const id = setInterval(async () => {
      try {
        const html = await fetch('/', { cache: 'no-store' }).then(r => r.text());
        const latest = html.match(/\/assets\/index-[\w-]+\.js/)?.[0];
        if (latest && !current.endsWith(latest)) location.reload();
      } catch {}
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  // ── Zoom — persisted in localStorage ──
  const isMobile = window.innerWidth < 700;
  const [zoom, setZoom] = useState(() => parseFloat(localStorage.getItem(isMobile ? 'appZoom2Mobile' : 'appZoom2') || (isMobile ? '1.0' : '2.0')));
  useEffect(() => {
    document.body.style.zoom = zoom;
    localStorage.setItem(isMobile ? 'appZoom2Mobile' : 'appZoom2', String(zoom));
  }, [zoom]);
  const zoomIn  = useCallback(() => setZoom(z => Math.min(+(z + 0.05).toFixed(2), 2.0)),  []);
  const zoomOut = useCallback(() => setZoom(z => Math.max(+(z - 0.05).toFixed(2), 0.5)), []);
  const resetZoom = useCallback(() => setZoom(isMobile ? 1.0 : 2.0), []);


  // ── Manual screensaver — suppress motion dismiss for 10s ──
  const startScreensaver = useCallback(() => {
    motionPausedUntil.current = Date.now() + 10_000;
    setScreensaver(true);
    clearTimeout(idleTimer.current); // don't auto-dismiss while manually locked
  }, []);

  // ── Idle screensaver: activate after 2 min of no interaction ──
  const idleTimer = useRef(null);
  const IDLE_MS = 5 * 60 * 1000;
  const motionPausedUntil = useRef(0); // timestamp — suppress motion dismissal until this time

  const resetIdle = useCallback(() => {
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => { setScreensaver(true); setTab("home"); }, IDLE_MS);
  }, []); // no dependency on screensaver — always restarts the timer
  useEffect(() => { resetIdle(); return () => clearTimeout(idleTimer.current); }, []);

  // ── Poll /api/motion every 3s — dismiss screensaver if motion detected ──
  useEffect(() => {
    const poll = setInterval(async () => {
      try {
        const d = await fetch(`${API}/motion`).then(r => r.json());
        if (d.active && Date.now() > motionPausedUntil.current) {
          setScreensaver(false);
          resetIdle(); // restart the idle countdown
        }
      } catch {}
    }, 3000);
    return () => clearInterval(poll);
  }, [resetIdle]);

  // ── JS-driven scroll with momentum ──
  // Handles BOTH touch events (proper touch screens) AND mouse-drag events
  const scrollRef = useRef(null);

  const uidMap = { rabia:'rabia', clare:'clare' };

  // Completes/deletes are held for a few seconds so they can be undone; the task is hidden meanwhile.
  const UNDO_MS = 5000;
  const pendingRef = useRef(new Map());          // task id -> { timer, run }
  const [pendingIds, setPendingIds] = useState(() => new Set());
  const [undoToast, setUndoToast]   = useState(null); // { id, text }
  const visibleTasks = useMemo(() => hub.tasks.filter(t => !pendingIds.has(t.id)), [hub.tasks, pendingIds]);

  const settle = id => {
    pendingRef.current.delete(id);
    setPendingIds(prev => { const n = new Set(prev); n.delete(id); return n; });
  };
  const deferTaskAction = (task, text, request) => {
    const prior = pendingRef.current.get(task.id);
    if (prior) return;
    const run = async () => {
      clearTimeout(pendingRef.current.get(task.id)?.timer);
      try { await request(); hub.setTasks(ts => ts.filter(t => t.id !== task.id)); } catch {}
      settle(task.id);
      setUndoToast(t => (t?.id === task.id ? null : t));
    };
    pendingRef.current.set(task.id, { timer: setTimeout(run, UNDO_MS), run });
    setPendingIds(prev => new Set(prev).add(task.id));
    setUndoToast({ id: task.id, text });
  };
  const undoTaskAction = id => {
    clearTimeout(pendingRef.current.get(id)?.timer);
    settle(id);
    setUndoToast(null);
  };
  // Don't lose a pending action if the kiosk reloads for a new deploy.
  useEffect(() => {
    const flush = () => pendingRef.current.forEach(p => p.run());
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, []);

  const handleCompleteTask = (task, who) => deferTaskAction(task, `Done: ${task.content}`, () =>
    fetch(`${API}/tasks/${task.id}/close`, {
      method:"POST", headers:{"Content-Type":"application/json"}, keepalive:true,
      body:JSON.stringify({assignee:who, is_recurring:!!task.due?.is_recurring, title:task.content, project:task.project_name||''}),
    }));

  const handleDeleteTask = task => deferTaskAction(task, `Deleted: ${task.content}`, () =>
    fetch(`${API}/tasks/${task.id}`, { method:"DELETE", keepalive:true }));

  // ── Pull to refresh (touch, at top of the scroll area) ──
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const reloadRef = useRef(hub.reload);
  reloadRef.current = hub.reload;
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let startY = null, dist = 0;
    const onStart = e => { startY = el.scrollTop <= 0 ? e.touches[0].clientY : null; dist = 0; };
    const onMove  = e => {
      if (startY === null) return;
      dist = Math.max(0, Math.min(110, (e.touches[0].clientY - startY) * 0.5));
      setPull(dist);
    };
    const onEnd = async () => {
      if (startY === null) return;
      startY = null;
      if (dist >= 70) {
        setRefreshing(true);
        await Promise.allSettled(Object.values(reloadRef.current).map(f => f()));
        setRefreshing(false);
      }
      setPull(0);
    };
    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchmove',  onMove,  { passive: true });
    el.addEventListener('touchend',   onEnd);
    el.addEventListener('touchcancel', onEnd);
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchmove',  onMove);
      el.removeEventListener('touchend',   onEnd);
      el.removeEventListener('touchcancel', onEnd);
    };
  }, []);

  // "milk, eggs, bread" adds three separate items.
  const handleAddTask = async body => {
    const parts = String(body.content || "").split(",").map(s => s.trim()).filter(Boolean);
    for (const content of parts)
      await fetch(`${API}/tasks`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ ...body, content })});
    hub.reload.tasks();
  };


  return (
    <div
      style={{ height:"100%", display:"flex", flexDirection:"column", background:APP_BG, fontFamily:"'DM Sans','Inter','Ubuntu','Noto Sans',system-ui,sans-serif", overflow:"hidden" }}
      onMouseMove={resetIdle} onMouseDown={resetIdle} onTouchStart={resetIdle} onKeyDown={resetIdle}
      onPointerDown={()=>{ lastTouch.current = Date.now(); }}
    >
      {ON_KIOSK && !nightDark && new Date().getHours() < NIGHT_END_HOUR && (
        <div style={{position:"fixed",inset:0,zIndex:99990,background:"rgba(0,0,0,0.5)",pointerEvents:"none"}}/>
      )}
      {nightDark && (
        <div onClick={wakeFromNight} onPointerDown={e=>e.stopPropagation()}
          style={{position:"fixed",inset:0,zIndex:100000,background:"#000",cursor:"none"}}>
          {/* The page scrollbar draws above everything, so hide it while dark */}
          <style>{`html,body{overflow:hidden!important;background:#000!important} ::-webkit-scrollbar{display:none!important;width:0!important}`}</style>
        </div>
      )}
      {screensaver && (XMAS
        ? <CozyScreensaver onDismiss={()=>{ setScreensaver(false); setTab("home"); resetIdle(); }}/>
        : <Screensaver onDismiss={()=>{ setScreensaver(false); setTab("home"); resetIdle(); }}/>)}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,600;0,9..40,800;1,9..40,400&family=Inter:wght@400;500;600;700;800&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; -webkit-tap-highlight-color:transparent; }
        html, body { touch-action:none; -webkit-user-select:none; user-select:none; overflow:hidden; }
        input, textarea { user-select:text !important; -webkit-user-select:text !important; touch-action:auto !important; }
        body { background:${APP_BG}; overscroll-behavior:none; }
        * { -webkit-tap-highlight-color: transparent; }
        ${XMAS_CSS}
        button { font-family:inherit; }
        input[type=range]{-webkit-appearance:none;height:5px;border-radius:99px;outline:none;cursor:pointer;}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#fff;border:2.5px solid #fbbf24;box-shadow:0 2px 6px rgba(0,0,0,0.15);}
        ::-webkit-scrollbar{width:6px;height:6px;}
        ::-webkit-scrollbar-thumb{background:#e2e8f0;border-radius:99px;}
        ::-webkit-scrollbar-track{background:transparent;}
        a{text-decoration:none;}
        input:not([type=range]), textarea { font-size: max(16px, 1em); touch-action: manipulation; }
      `}</style>

      {/* Header — always visible */}
      <Header wx={hub.wx} sun={hub.sun} onStartScreensaver={startScreensaver} guest={guest}/>

      <div style={{ flex:1, minHeight:0, display:"flex", overflow:"hidden" }}>

        {/* Sidebar nav — wide screens (Pi / desktop) */}
        {wide && navVisible && !guest && (
          <div style={{ width:72, background:"rgba(255,255,255,0.97)", borderRight:"1px solid rgba(0,0,0,0.07)", display:"flex", flexDirection:"column", flexShrink:0, overflowY:"auto", paddingTop:4 }}>
            {/* Collapse button */}
            <button onClick={()=>setNavVisible(false)} title="Hide nav" style={{display:"flex",alignItems:"center",justifyContent:"center",background:"transparent",border:"none",cursor:"pointer",padding:"8px 0",color:"#cbd5e1",width:"100%"}}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
            {NAV.map(n=>{
              const active = tab===n.id;
              return (
                <button key={n.id} onClick={()=>setTab(n.id)} title={n.label} style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:4, padding:"10px 0", background:active?`${n.color}14`:"transparent", border:"none", borderLeft:`3px solid ${active?n.color:"transparent"}`, cursor:"pointer", color:active?n.color:"#94a3b8", fontFamily:"inherit", transition:"all 0.15s", width:"100%" }}>
                  {n.icon}
                  <span style={{ fontSize:9, fontWeight:active?700:500, letterSpacing:0.1 }}>{n.label}</span>
                </button>
              );
            })}
          </div>
        )}
        {/* Expand button when sidebar hidden */}
        {wide && !navVisible && !guest && (
          <button onClick={()=>setNavVisible(true)} title="Show nav" style={{position:"absolute",left:0,top:"50%",transform:"translateY(-50%)",zIndex:50,background:"rgba(255,255,255,0.95)",border:"1px solid rgba(0,0,0,0.08)",borderLeft:"none",borderRadius:"0 8px 8px 0",padding:"10px 4px",cursor:"pointer",color:"#94a3b8",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"2px 0 8px rgba(0,0,0,0.06)"}}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        )}

        {/* Scrollable content */}
        <div
          ref={scrollRef}
          style={{ flex:1, minHeight:0, overflowY:"auto", WebkitOverflowScrolling:"touch", padding: wide ? "24px 28px 28px" : "16px 16px 100px" }}
        >
          {(pull > 0 || refreshing) && (
            <div style={{ height: refreshing ? 48 : pull, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden",
              fontSize:13, fontWeight:700, color: XMAS ? HOLLY.fir : "#64748b", transition: pull ? "none" : "height 0.2s" }}>
              {refreshing ? "Refreshing…" : pull >= 70 ? "↻ Release to refresh" : "↓ Pull to refresh"}
            </div>
          )}
          {guest && <GuestView wx={hub.wx} sun={hub.sun} onExit={GUEST_LINK ? null : ()=>{ setGuestMode(false); setTab("home"); }}/>}
          {!guest && <>
          {tab==="home"      && <HomeTab evts={hub.evts} tasks={visibleTasks} projs={hub.projs} wx={hub.wx} authOk={hub.authOk} onCompleteTask={handleCompleteTask} onDeleteTask={handleDeleteTask} onSetTab={setTab} wide={wide} uidMap={uidMap} onAddTask={handleAddTask}/>}
          {undoToast && (
            <div key={undoToast.id} style={{ position:"fixed", left:"50%", bottom:24, transform:"translateX(-50%)", zIndex:900,
              display:"flex", alignItems:"center", gap:16, padding:"12px 12px 12px 20px", borderRadius:16, maxWidth:"min(560px, 92vw)",
              background: XMAS ? HOLLY.ink : "#1e293b", color:"#fff", boxShadow:"0 8px 30px rgba(0,0,0,0.3)" }}>
              <span style={{ fontSize:14, fontWeight:600, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{undoToast.text}</span>
              <button onClick={() => undoTaskAction(undoToast.id)}
                style={{ flexShrink:0, padding:"10px 18px", minHeight:44, borderRadius:12, border:"none", fontFamily:"inherit", fontSize:14, fontWeight:800, cursor:"pointer",
                  background: XMAS ? HOLLY.gold : "#fbbf24", color: XMAS ? HOLLY.ink : "#1e293b" }}>
                Undo
              </button>
            </div>
          )}
          {tab==="weather"   && <WeatherTab wx={hub.wx} sun={hub.sun}/>}
          {tab==="groceries" && <GroceriesTab tasks={visibleTasks} projs={hub.projs} onComplete={handleCompleteTask} onDelete={handleDeleteTask} onAdd={handleAddTask}/>}
          {tab==="tasks"     && <TasksTab tasks={visibleTasks} projs={hub.projs} onComplete={handleCompleteTask} onDelete={handleDeleteTask} onAdd={handleAddTask} reload={hub.reload} uidMap={uidMap}/>}
          {tab==="calendar"  && <CalendarTab evts={hub.evts} authOk={hub.authOk} calErrors={hub.calErrors} reload={hub.reload}/>}
          {tab==="lights"    && <LightsTab/>}
          {tab==="budget"    && <BudgetTab/>}
          {tab==="findmy"    && <FindMyTab/>}
          {tab==="settings"  && <SettingsTab zoom={zoom} zoomIn={zoomIn} zoomOut={zoomOut} resetZoom={resetZoom} wide={wide} navVisible={navVisible} setNavVisible={setNavVisible}
                                    onGuestMode={()=>{ setGuestMode(true); setTab("home"); }}/>}
          </>}
        </div>
      </div>

      {/* Bottom nav — narrow screens (mobile) */}
      {!wide && !guest && (
      <div style={{ position:"fixed", bottom:0, left:0, right:0, background:"rgba(255,255,255,0.97)", backdropFilter:"blur(20px)", borderTop:"1px solid rgba(0,0,0,0.07)", display:"flex", padding:"8px 2px calc(env(safe-area-inset-bottom, 0px) + 8px)", zIndex:200 }}>
        {NAV.map(n=>{
          const active=tab===n.id;
          return (
            <button key={n.id} onClick={()=>setTab(n.id)} style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:3,background:"transparent",border:"none",cursor:"pointer",padding:"4px 0",color:active?n.color:"#94a3b8",transition:"color 0.2s",flex:"1 1 0",minWidth:0 }}>
              <div style={{transform:active?"scale(1.1)":"scale(1)",transition:"transform 0.2s"}}>{n.icon}</div>
              <div style={{fontSize:9,fontWeight:active?800:600,letterSpacing:0,maxWidth:"100%",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{n.label}</div>
              {active&&<div style={{width:4,height:4,borderRadius:"50%",background:n.color}}/>}
            </button>
          );
        })}
      </div>
      )}

      {/* Virtual keyboard for the kiosk only — phones have their own */}
      {!isMobile && !guest && <VirtualKeyboard />}

    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner/>
    </ErrorBoundary>
  );
}

// ─── Virtual Keyboard ─────────────────────────────────────────────────────────
// Rendered inside Chromium so it's always above the kiosk window.
// Auto-shows on focusin/touchstart/click on inputs; floating ⌨ button as fallback.

function kbtnStyle(bg, flex=1, color="#1e293b", minW=0) {
  return {
    flex, minWidth: minW, height: 52,
    background: bg, border: "none", borderRadius: 9,
    fontSize: 18, fontWeight: 700, color,
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: 0,
    boxShadow: "0 2px 0 rgba(0,0,0,0.28)",
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
    touchAction: "manipulation",
    fontFamily: "system-ui, -apple-system, sans-serif",
    userSelect: "none",
  };
}

function VirtualKeyboard() {
  const [visible, setVisible] = useState(false);
  const [shift,   setShift]   = useState(false);
  const [layer,   setLayer]   = useState("alpha");
  const targetRef = useRef(null);

  // ── helpers ──────────────────────────────────────────────────────────────────
  const isTextInput = (el) => {
    if (!el) return false;
    const tag  = el.tagName;
    const type = (el.type || "").toLowerCase();
    if (tag === "TEXTAREA") return true;
    if (tag !== "INPUT") return false;
    return !["date","time","range","color","file","submit","button","reset","image","checkbox","radio"].includes(type);
  };

  const attachTarget = useCallback((el) => {
    if (!isTextInput(el)) return;
    targetRef.current = el;
    setVisible(true);
    setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
  }, []);

  // ── event listeners: focusin + touchstart + click (belt-and-suspenders) ─────
  useEffect(() => {
    const onFocusIn   = (e) => attachTarget(e.target);
    const onTouchStart = (e) => { if (isTextInput(e.target)) attachTarget(e.target); };
    const onClick      = (e) => { if (isTextInput(e.target)) attachTarget(e.target); };
    const onFocusOut  = (e) => {
      setTimeout(() => {
        const a = document.activeElement;
        if (!isTextInput(a)) { setVisible(false); targetRef.current = null; }
        else targetRef.current = a;
      }, 200);
    };
    document.addEventListener("focusin",    onFocusIn);
    document.addEventListener("focusout",   onFocusOut);
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("click",      onClick);
    return () => {
      document.removeEventListener("focusin",    onFocusIn);
      document.removeEventListener("focusout",   onFocusOut);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("click",      onClick);
    };
  }, [attachTarget]);

  // ── text injection (works with React-controlled inputs) ──────────────────────
  const injectText = useCallback((char) => {
    const el = targetRef.current;
    if (!el) return;
    const proto  = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    const start  = el.selectionStart ?? el.value.length;
    const end    = el.selectionEnd   ?? el.value.length;
    const newVal = el.value.slice(0, start) + char + el.value.slice(end);
    setter?.call(el, newVal);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.setSelectionRange(start + char.length, start + char.length);
    if (shift && char !== " ") setShift(false);
  }, [shift]);

  const doBackspace = useCallback(() => {
    const el = targetRef.current;
    if (!el) return;
    const proto  = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    const start  = el.selectionStart ?? el.value.length;
    const end    = el.selectionEnd   ?? el.value.length;
    let newVal, pos;
    if (start !== end) { newVal = el.value.slice(0, start) + el.value.slice(end); pos = start; }
    else if (start > 0) { newVal = el.value.slice(0, start - 1) + el.value.slice(start); pos = start - 1; }
    else return;
    setter?.call(el, newVal);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.setSelectionRange(pos, pos);
  }, []);

  const doEnter = useCallback(() => {
    const el = targetRef.current;
    if (!el) return;
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    el.dispatchEvent(new KeyboardEvent("keyup",   { key: "Enter", bubbles: true }));
    if (el.tagName === "TEXTAREA") injectText("\n");
    else setVisible(false);
  }, [injectText]);

  // ── manual toggle: show keyboard pointed at current focused element ──────────
  const manualToggle = useCallback(() => {
    if (visible) {
      setVisible(false);
    } else {
      const a = document.activeElement;
      if (isTextInput(a)) { targetRef.current = a; setVisible(true); }
      else setVisible(true); // show anyway so user can tap an input
    }
  }, [visible]);

  // ── layouts ──────────────────────────────────────────────────────────────────
  const alphaRows = shift
    ? [["Q","W","E","R","T","Y","U","I","O","P"],["A","S","D","F","G","H","J","K","L"],["Z","X","C","V","B","N","M"]]
    : [["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l"],["z","x","c","v","b","n","m"]];
  const numRows = [["1","2","3","4","5","6","7","8","9","0"],["-","/",":",";","(",")","\u0024","&","@","\u0022"],[".",",","?","!","'"]];
  const rows = layer === "alpha" ? alphaRows : numRows;
  const GAP  = 5;

  return (
    <>
      {/* Floating ⌨ toggle — always visible, bottom-left */}
      <button
        onPointerDown={e => { e.preventDefault(); manualToggle(); }}
        style={{
          position: "fixed", bottom: 90, left: 14, zIndex: 99998,
          width: 44, height: 44, borderRadius: "50%",
          background: visible ? "#6366f1" : "rgba(255,255,255,0.92)",
          border: "1px solid rgba(0,0,0,0.10)",
          boxShadow: "0 2px 10px rgba(0,0,0,0.18)",
          fontSize: 20, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          WebkitTapHighlightColor: "transparent",
          touchAction: "manipulation",
          backdropFilter: "blur(12px)",
        }}
      >⌨</button>

      {/* Keyboard panel */}
      {visible && (
        <div style={{
          position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 99999,
          background: "#c7cacc",
          padding: "8px 6px 18px",
          boxShadow: "0 -4px 24px rgba(0,0,0,0.30)",
          userSelect: "none",
          touchAction: "manipulation",
        }}>
          {rows.map((row, ri) => (
            <div key={ri} style={{ display:"flex", gap: GAP, marginBottom: GAP }}>
              {ri === 2 && (
                <button onPointerDown={e=>{ e.preventDefault(); setShift(s=>!s); }}
                  style={kbtnStyle(shift ? "#6366f1" : "#9ca3af", 1.5, "#fff")}>⇧</button>
              )}
              {row.map(ch => (
                <button key={ch} onPointerDown={e=>{ e.preventDefault(); injectText(ch); }}
                  style={kbtnStyle("#fff", 1)}>{ch}</button>
              ))}
              {ri === 2 && (
                <button onPointerDown={e=>{ e.preventDefault(); doBackspace(); }}
                  style={kbtnStyle("#9ca3af", 1.5, "#fff")}>⌫</button>
              )}
            </div>
          ))}
          <div style={{ display:"flex", gap: GAP }}>
            <button onPointerDown={e=>{ e.preventDefault(); setLayer(l => l==="alpha" ? "num" : "alpha"); setShift(false); }}
              style={kbtnStyle("#9ca3af", 1.5, "#fff")}>{layer==="alpha" ? "123" : "ABC"}</button>
            <button onPointerDown={e=>{ e.preventDefault(); injectText(" "); }}
              style={kbtnStyle("#fff", 5)}>space</button>
            <button onPointerDown={e=>{ e.preventDefault(); doEnter(); }}
              style={kbtnStyle("#6366f1", 2, "#fff")}>return</button>
            <button onPointerDown={e=>{ e.preventDefault(); setVisible(false); targetRef.current?.blur(); }}
              style={kbtnStyle("#9ca3af", 1, "#fff")}>✕</button>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Error Boundary ───────────────────────────────────────────────────────────
// Catches any rendering error in the tree and shows a recovery screen instead
// of a white screen. Auto-reloads after 10 s.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, reloading: false };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] Caught error:', error, info?.componentStack);
  }
  componentDidUpdate(_, prev) {
    if (this.state.error && !prev.error && !this.state.reloading) {
      this.setState({ reloading: true });
      setTimeout(() => window.location.reload(), 10000);
    }
  }
  render() {
    if (!this.state.error) return this.props.children;
    const msg = this.state.error?.message || String(this.state.error);
    return (
      <div onClick={() => window.location.reload()}
        style={{ position:"fixed", inset:0, background:"#0f172a", display:"flex", flexDirection:"column",
          alignItems:"center", justifyContent:"center", gap:20, cursor:"pointer", zIndex:99999 }}>
        <svg width="52" height="52" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="#f87171" strokeWidth="1.8"/>
          <line x1="12" y1="7" x2="12" y2="13" stroke="#f87171" strokeWidth="2" strokeLinecap="round"/>
          <circle cx="12" cy="16.5" r="1.2" fill="#f87171"/>
        </svg>
        <div style={{ fontSize:20, fontWeight:800, color:"#f1f5f9" }}>Something went wrong</div>
        <div style={{ fontSize:13, color:"#94a3b8", maxWidth:320, textAlign:"center", fontFamily:"monospace",
          background:"#1e293b", padding:"10px 16px", borderRadius:12, wordBreak:"break-all" }}>
          {msg}
        </div>
        <div style={{ fontSize:13, color:"#64748b" }}>
          {this.state.reloading ? "Reloading in 10 s…" : "Tap to reload"}
        </div>
      </div>
    );
  }
}
