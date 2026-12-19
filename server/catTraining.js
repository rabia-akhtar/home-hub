// Clicker training plans for the home page: two on show at a time, each broken
// into steps that can be ticked off over days or weeks. A plan stays up until it
// is checked off, then the next one in the list takes its place.
// Keep ids stable and don't reorder steps: both are stored.
const fs   = require('fs');
const path = require('path');

const STATE_FILE = path.join(__dirname, 'cat_training_state.json');
const SLOTS = 2;

const PLANS = [
  { id:'inhaler', title:'Inhaler training', note:'Practise without medicine. Back up a step if they pull away, and keep giving prescribed doses the way your vet showed you.', steps:[
    { t:'Charge the clicker',            how:'Click, then treat straight away. Repeat 10 times, until they look for the treat when they hear the click.' },
    { t:'Make friends with the mask',    how:'Put the mask and spacer on the floor, with no inhaler attached. Click and treat for looking, sniffing or walking up to it.' },
    { t:'Nose into the mask',            how:'Hold the mask still with a lickable treat on the inside rim. Click when their nose goes in by choice. Let them come to it.' },
    { t:'Mask touches the face',         how:'Rest the mask gently over nose and mouth for 1 second, click, take it away, treat. Repeat until they stay relaxed.' },
    { t:'Build up the time',             how:'Go from 1 second to 2, 3, 5, then 10. Click while they are still calm, and mix in easy short ones.' },
    { t:'Get used to the puff sound',    how:'Away from their face, shake the inhaler and puff it across the room. Click and treat. Bring the sound closer over several days.' },
    { t:'Full practice run',             how:'Attach the inhaler but do not press it. Mask on, count the breaths your vet asked for (often 7 to 10), click, big treat.' },
    { t:'The real thing',                how:'Shake, attach, press once as your vet showed you, and count the breaths. Finish with their favourite treat every time.' },
  ]},
  { id:'pill-syringe', title:'Pill & syringe training', note:'Practise with treats, not medicine. Ask your vet before crushing a pill or hiding it in food.', steps:[
    { t:'Happy chin and cheek touches',  how:'Touch their chin or cheek for 1 second, click, treat. Build up to resting a hand over the top of the head.' },
    { t:'Meet the syringe',              how:'Hold out a clean, empty syringe with no needle. Click and treat for sniffing it, then for touching it with their nose.' },
    { t:'Lick from the tip',             how:'Put lickable treat on the tip and let them lick it off. Then press out tiny amounts as they lick.' },
    { t:'Syringe at the cheek',          how:'Slide the tip into the side of the mouth, behind the long canine tooth, for 1 second. Click, take it out, treat.' },
    { t:'Small sips from the side',      how:'Give a little plain water or tuna water slowly into the cheek, with pauses to swallow. Keep the head level and never squirt it down the throat.' },
    { t:'Lift the lip, open the mouth',  how:'Lift the lip, click, treat. Later, press the lower jaw down gently for a moment, click, treat.' },
    { t:'Practice pill',                 how:'Hide a pill-sized bit of treat in a soft treat. Offer one plain, one with the "pill", then one plain, quickly in a row.' },
    { t:'The real thing',                how:'Give the medicine the way you practised. Follow a pill with food or a little water so it does not stick, then a big treat.' },
  ]},
  { id:'touch', title:'Teach "touch"', note:'A nose target is the base for most other tricks.', steps:[
    { t:'Offer the target',   how:'Hold a spoon or finger an inch from their nose. Click when they sniff it, then treat.' },
    { t:'Add some distance',  how:'Move it a few inches away so they have to lean, then take a step.' },
    { t:'Follow it',          how:'Have them follow the target for 2 or 3 steps before you click.' },
    { t:'Add the word',       how:'Say "touch" just before you hold it out. Practise in different rooms.' },
  ]},
  { id:'carrier', title:'Love the carrier', note:'Leave the carrier out all the time while you work on this.', steps:[
    { t:'Treats around it',     how:'Leave the carrier open with the door off or tied back. Click and treat for going near it.' },
    { t:'Head in, then paws in', how:'Toss treats just inside, then further back. Click each time they go deeper.' },
    { t:'Settle inside',        how:'Feed several small treats in a row while they stay in. Add a familiar blanket.' },
    { t:'Close the door',       how:'Close it for 1 second, treat through the door, open it. Build up to a minute.' },
    { t:'Lift and carry',       how:'Lift it for a moment, put it down, treat. Work up to a walk around the house.' },
    { t:'Short car trip',       how:'Sit in the parked car, then go around the block. Finish with a favourite meal.' },
  ]},
  { id:'nails', title:'Calm nail trims', note:'Only trim the clear tip, and stay away from the pink part.', steps:[
    { t:'Touch a paw',         how:'Touch a paw for 1 second, click, treat. Repeat with all four over a few days.' },
    { t:'Press out a claw',    how:'Press a toe gently until the claw shows, click, let go, treat.' },
    { t:'Meet the clippers',   how:'Click and treat for sniffing them. Snip a piece of dry spaghetti nearby for the sound.' },
    { t:'Clippers touch claw', how:'Touch the clippers to a claw without cutting, click, treat.' },
    { t:'Trim one',            how:'Trim one tip, click, big treat, stop there. Add one claw at a time.' },
  ]},
  { id:'mat', title:'Go to your mat', note:'Handy for mealtimes, visitors and medicine time.', steps:[
    { t:'Any paw on the mat', how:'Put a mat down and click for any paw on it. Toss the treat off so they come back.' },
    { t:'All four paws',      how:'Wait for all four paws before you click.' },
    { t:'Sit or lie down',    how:'Click for settling on it, and treat on the mat.' },
    { t:'Stay a little',      how:'Wait 2, 5, then 10 seconds before the click.' },
    { t:'Add the word',       how:'Say "mat" as they head over, then try it from across the room.' },
  ]},
  { id:'wheel', title:'Cat wheel practice', note:'Keep it short, and let them hop off whenever they like.', steps:[
    { t:'Make friends with it', how:'Hold the wheel still. Click and treat for sniffing it and for stepping on.' },
    { t:'Stand on it',          how:'Treat several times while they stand on the still wheel.' },
    { t:'First steps',          how:'Use a treat or wand in front of them to get 1 or 2 slow steps, then click.' },
    { t:'Keep walking',         how:'Ask for 5 steps, then 10, before each click.' },
    { t:'Add a cue',            how:'Say "wheel" as they hop on, and fade out the lure.' },
  ]},
  { id:'brush', title:'Tooth brushing', note:'Use cat toothpaste only. Human toothpaste is not safe for cats.', steps:[
    { t:'Taste the paste',    how:'Let them lick cat toothpaste off your finger. Click and treat.' },
    { t:'Lift the lip',       how:'Lift the lip for 1 second, click, treat.' },
    { t:'Finger on the teeth', how:'Rub one tooth with a little paste on your finger, click, treat.' },
    { t:'Bring in the brush', how:'Let them lick the brush, then touch it to one tooth.' },
    { t:'Brush a few',        how:'Brush the outside of the big back teeth for a few seconds a side, and build up.' },
  ]},
  { id:'recall', title:'Come when called', note:'Never call them for something they dislike.', steps:[
    { t:'Pick a special sound', how:'Choose a word or whistle you do not use otherwise. Say it, then treat. Repeat 10 times.' },
    { t:'Two steps away',       how:'Call from a couple of steps away. Click as they arrive, then treat.' },
    { t:'Across the room',      how:'Add distance slowly, with a really good treat.' },
    { t:'From another room',    how:'Call from out of sight, and have a treat ready every time.' },
  ]},
  { id:'high-five', title:'High five', note:'Easiest with a cat who already uses their paws.', steps:[
    { t:'Paw at a treat',    how:'Hide a treat in your closed fist. Click when a paw touches it, then open up.' },
    { t:'Switch to a palm',  how:'Hold up an open palm instead. Click for any paw touch.' },
    { t:'Raise it up',       how:'Lift your palm a little higher each time.' },
    { t:'Add the word',      how:'Say "high five" just before you put your hand up.' },
  ]},
];

const plan = id => PLANS.find(p => p.id === id);

function load() {
  let s = {};
  try { s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) || {}; } catch { /* first run */ }
  const st = {
    done:   Array.isArray(s.done)   ? s.done   : [],
    active: Array.isArray(s.active) ? s.active.filter(plan).slice(0, SLOTS) : [],
    prev:   Array.isArray(s.prev)   ? s.prev   : [],   // what each slot showed before, for undo
    steps:  s.steps && typeof s.steps === 'object' ? s.steps : {},
  };
  while (st.active.length < SLOTS) st.active.push(next(st));
  return st;
}
function save(st) {
  const tmp = STATE_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(st));
  fs.renameSync(tmp, STATE_FILE);
}

// Next plan not finished and not on show; starts the list over once all are done.
function next(st) {
  const free = () => PLANS.find(p => !st.done.includes(p.id) && !st.active.includes(p.id));
  let p = free();
  if (!p) {
    const justDone = st.done[st.done.length - 1];
    st.done = [justDone];
    p = free();
    st.done = [];
  }
  delete st.steps[p.id];
  return p.id;
}

function view(st) {
  return { cards: st.active.map(id => Object.assign({}, plan(id), { checked: st.steps[id] || [] })) };
}

function current() { return view(load()); }

function setStep(id, n, checked) {
  const st = load();
  const p = plan(id);
  if (!p || !st.active.includes(id) || !(n >= 0 && n < p.steps.length)) return view(st);
  const set = new Set(st.steps[id] || []);
  if (checked) set.add(n); else set.delete(n);
  st.steps[id] = [...set].sort((a, b) => a - b);
  save(st);
  return view(st);
}

function complete(id) {
  const st = load();
  const slot = st.active.indexOf(id);
  if (slot < 0) return view(st); // already checked off elsewhere
  st.done.push(id);
  st.active[slot] = next(st);
  st.prev[slot] = id;
  save(st);
  return view(st);
}

function undo(id) {
  const st = load();
  const slot = st.prev.indexOf(id);
  if (slot < 0 || st.active.includes(id)) return view(st);
  st.active[slot] = id;
  st.prev[slot] = null;
  st.done = st.done.filter(d => d !== id);
  save(st);
  return view(st);
}

module.exports = { PLANS, current, setStep, complete, undo };
