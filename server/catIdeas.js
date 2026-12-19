// DIY cat enrichment & toy ideas for the home page card.
// Ideas are shown in list order; checking one off moves everyone to the next.
// Progress is kept on disk so the wall screen and phones show the same idea.
// Keep ids stable: they are what gets stored. Add new ideas anywhere.
const fs   = require('fs');
const path = require('path');

const STATE_FILE = path.join(__dirname, 'cat_ideas_state.json');

const IDEAS = [
  { id:'tp-roll-treats',   title:'Toilet roll treat tube',     need:'Toilet roll, kibble',              how:'Fold both ends shut, cut 2 or 3 kibble-sized holes and drop some food in. They bat it around to get it out.' },
  { id:'box-castle',       title:'Cardboard box castle',       need:'2–4 boxes, scissors',              how:'Cut cat-sized doors and a few peep holes, then push the boxes together so the doors line up. Remove tape and staples first.' },
  { id:'muffin-tin',       title:'Muffin tin puzzle',          need:'Muffin tin, large balls, treats',  how:'Put a treat in some of the cups and cover every cup with a ball too big to swallow. They lift the balls to find the food.' },
  { id:'bird-tv',          title:'Window bird theatre',        need:'A window, a chair or perch',       how:'Move a perch to the window with the most going on outside. A bird feeder in view makes it even better.' },
  { id:'sock-kicker',      title:'Catnip sock kicker',         need:'Old long sock, fabric scraps, catnip', how:'Stuff the sock with scraps and a spoon of catnip, then knot it tightly. Make it about forearm length for bunny kicks.' },
  { id:'towel-roll',       title:'Towel roll-up snuffle',      need:'Hand towel, kibble',               how:'Scatter kibble on a flat towel and roll it up loosely. They nose and paw it open. Roll it tighter once it gets easy.' },
  { id:'ice-fishing',      title:'Ice cube hockey',            need:'Ice cubes, baking tray',           how:'Let them chase ice cubes around a tray or the bathtub. Freeze a little plain tuna water inside for extra interest.' },
  { id:'paper-bag-cave',   title:'Crinkly paper bag cave',     need:'Large paper bag',                  how:'Cut the handles off, lay the bag on its side and toss a toy in. Roll the opening back so it stays up.' },
  { id:'egg-carton',       title:'Egg carton forager',         need:'Cardboard egg carton, kibble',     how:'Drop a few pieces of kibble in each cup and leave it open. Later, close the lid and cut paw holes in the top.' },
  { id:'hunt-dinner',      title:'Hide-and-hunt dinner',       need:'Part of a normal meal',            how:'Split some of their dry dinner into 5 or 6 small piles around the house. Start easy, then use shelves and corners.' },
  { id:'fleece-wand',      title:'Fleece strip wand',          need:'Dowel or stick, fleece',           how:'Tie wide fleece strips firmly to one end. Drag it away from them like prey, and put it away after playing.' },
  { id:'tub-pingpong',     title:'Bathtub ping-pong',          need:'Ping-pong ball, dry bathtub',      how:'Drop the ball in an empty tub. The curved sides keep sending it back to them.' },
  { id:'tp-pyramid',       title:'Toilet roll pyramid',        need:'6–10 toilet rolls, non-toxic glue', how:'Glue the rolls into a pyramid or inside a shoebox and let it dry fully. Hide treats in different tubes.' },
  { id:'cushion-course',   title:'Living room obstacle course', need:'Cushions, boxes, treats',         how:'Set up a jump, a tunnel and a climb, then lead them through with a wand or treats. Two or three rounds is plenty.' },
  { id:'shoebox-whack',    title:'Whack-a-mole shoebox',       need:'Shoebox, scissors, a wand toy',    how:'Cut paw-sized holes in the lid, then poke the toy up through different holes from an opening in the side.' },
  { id:'blanket-fort',     title:'Blanket tunnel',             need:'2 chairs, a blanket',              how:'Drape the blanket over the chairs to make a low tunnel. Send a toy through one end and wait at the other.' },
  { id:'cardboard-scratch', title:'Corrugated scratch pad',    need:'Cardboard, non-toxic glue',        how:'Cut equal strips, glue them side by side with the wavy edges facing up, and let it dry. Rub in some catnip.' },
  { id:'lick-mat',         title:'Frozen lick plate',          need:'Silicone mat, wet food',           how:'Spread wet food thinly into the grooves of a mat and freeze for 20 minutes. Slow, calming licking.' },
  { id:'scent-box',        title:'Outdoor scent box',          need:'Small box, a stick or dry leaves', how:'Bring in a clean stick or leaves from an untreated area for a supervised sniff. Skip anything from lilies or unknown plants.' },
  { id:'clicker-target',   title:'Teach "touch"',              need:'A spoon, tiny treats',             how:'Hold out the spoon. When they sniff it, say "yes" and treat. After a few goes they will follow it anywhere.' },
  { id:'box-ball-pit',     title:'Cat ball pit',               need:'Low box, ping-pong balls',         how:'Fill a box a third full of ping-pong balls and bury a few treats or a toy at the bottom.' },
  { id:'cat-grass',        title:'Grow cat grass',             need:'Oat or wheat seeds, pot, soil',    how:'Scatter seeds on damp soil, cover lightly and keep by a window. It is ready to nibble in about 7–10 days.' },
  { id:'sock-ball',        title:'Crinkle sock ball',          need:'Baby sock, packing paper',         how:'Scrunch paper into the sock, knot the end tightly and trim the tail. Light enough to carry and throw.' },
  { id:'cup-shuffle',      title:'Three-cup shuffle',          need:'3 plastic cups, a treat',          how:'Hide the treat under one cup while they watch, then let them choose. Add a slow shuffle when they catch on.' },
  { id:'paper-pile',       title:'Crinkle paper pit',          need:'Plain packing paper, a box',       how:'Scrunch the paper into a box and toss a few treats in. They dive, dig and pounce.' },
  { id:'bottle-tipper',    title:'Plastic tub treat tipper',   need:'Yoghurt tub with lid, kibble',     how:'Cut two smooth-edged holes in a clean tub and add kibble. It dispenses as it rolls. Check the edges for sharp bits.' },
  { id:'shirt-tent',       title:'T-shirt cat tent',           need:'Box, old T-shirt',                 how:'Stretch the T-shirt over an open box so the neck hole becomes the door. Add a cushion inside.' },
  { id:'shadow-play',      title:'Shadow puppet chase',        need:'Lamp, your hands',                 how:'Make slow shadows along the wall or floor. Finish with a real toy or a treat so they get a catch.' },
  { id:'braided-fleece',   title:'Braided fleece tail',        need:'3 fleece strips',                  how:'Braid the strips tightly and knot both ends. Store it with catnip in a jar between play sessions.' },
  { id:'shelf-route',      title:'Make a high route',          need:'Sturdy furniture, non-slip mats',  how:'Clear the tops of steady furniture so they can step from one to the next. Leave a treat at the highest spot.' },
  { id:'water-bobbing',    title:'Bobbing toy bowl',           need:'Wide bowl, water, a floating ball', how:'Float a ping-pong ball in an inch of water on a towel. Good for paw dippers. Empty it afterwards.' },
  { id:'box-maze',         title:'Flat box maze',              need:'Shallow box, card strips, kibble', how:'Wedge card strips inside to make little walls, scatter kibble and let them paw it through to the opening.' },
  { id:'cat-tv-night',     title:'Cat TV night',               need:'TV or tablet, a bird video',       how:'Play 10 minutes of birds or fish at low volume, then follow it with a wand game so they can catch something.' },
  { id:'toy-rotation',     title:'Toy rotation box',           need:'A lidded box, catnip',             how:'Put away all but 3 toys with a pinch of catnip. Swap them weekly and the old ones feel new again.' },
  { id:'felt-mouse',       title:'No-sew fleece mouse',        need:'Fleece square, catnip',            how:'Put a pinch of catnip in the middle, roll it up and tie a wide fleece strip around it very tightly.' },
  { id:'door-pom',         title:'Doorway dangler',            need:'Fleece strip, soft toy',           how:'Tie a toy to a wide fleece strip and hang it at paw height from a door handle while you are in the room. Take it down after.' },
];

function load() {
  try {
    const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    return { done: Array.isArray(s.done) ? s.done : [] };
  } catch { return { done: [] }; }
}
function save(state) {
  const tmp = STATE_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state));
  fs.renameSync(tmp, STATE_FILE);
}

function current() {
  const { done } = load();
  const idea = IDEAS.find(i => !done.includes(i.id)) || IDEAS[0];
  const tried = IDEAS.filter(i => done.includes(i.id)).length;
  return { idea, tried: tried % IDEAS.length, total: IDEAS.length };
}

// Only the idea on screen can be checked off, so two devices tapping the same
// one (or a double tap) don't skip an idea.
function complete(id) {
  if (current().idea.id !== id) return current();
  let done = [...load().done, id];
  if (IDEAS.every(i => done.includes(i.id))) done = []; // all tried: start over
  save({ done });
  return current();
}

function undo(id) {
  if (!IDEAS.some(i => i.id === id)) return current();
  const { done } = load();
  // An empty list right after a check-off means the list just started over.
  const base = done.length ? done : IDEAS.map(i => i.id);
  if (base.includes(id)) save({ done: base.filter(d => d !== id) });
  return current();
}

module.exports = { IDEAS, current, complete, undo };
