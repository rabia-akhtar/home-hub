// DIY cat enrichment & toy ideas for the home page card.
// Ideas are shown in list order; checking one off moves everyone to the next.
// Skipping sends an idea to the back of the line (after every idea not yet skipped).
// Progress is kept on disk so the wall screen and phones show the same idea.
// Keep ids stable: they are what gets stored. Add new ideas anywhere.
const fs   = require('fs');
const path = require('path');

const STATE_FILE = path.join(__dirname, 'cat_ideas_state.json');

const IDEAS = [
  // From TikTok creators (by/video = credit). Photos are stills from their videos and
  // live only on the Pi in server/cat_photos/<id>.jpg, not in this public repo.
  { id:'slit-tube', title:'Slit-tube treat roller', need:'Kitchen roll tube, scissors, treats', photo:true, by:'cat.murgel', video:'7701017218015907094',
    how:'Cut a slit down the whole length of the tube and push a few treats inside. They roll and paw it until the treats fall out.' },
  { id:'spoon-board', title:'Lickable spoon board', need:'Chopping board, 5 or 6 spoons, lickable treat', photo:true, by:'mochiandcheddar1', video:'7717557953548635405',
    how:'Set the spoons out on a board with a dab of lickable treat or wet food on each. They work their way round. Takes a minute.' },
  { id:'tube-honeycomb', title:'Toilet roll honeycomb', need:'Shoebox, 20 or so toilet rolls, treats', photo:true, by:'cat.murgel', video:'7643807029039025430',
    how:'Pack a shoebox with toilet rolls until they hold each other in place. Stand it on its side and hide treats in different tubes.' },
  { id:'ring-ball', title:'Toilet roll treat ball', need:'1 toilet roll, scissors, treats', photo:true, by:'cats.explained', video:'7229790868407012654',
    how:'Cut the roll into 5 or 6 rings. Slot them inside each other at different angles to make a ball, with a treat in the middle.' },
  { id:'box-windows', title:'Peekaboo puzzle box', need:'Closed box, marker, craft knife, treats', photo:true, by:'cat_tigrous', video:'7369561091166194962',
    how:'Draw circles and squares on the top and sides, cut them out and drop treats in. Make the holes wider than a paw. Keep the cat away while you cut.' },
  { id:'frozen-plate', title:'Frozen lick plate', need:'Plate, lickable treat, kibble', photo:true, by:'cat.murgel', video:'7598227478355692822',
    how:'Spread lickable treat thinly over a plate, press in a few bits of kibble and freeze for 30 minutes.' },
  { id:'tab-tube', title:'Fold-end treat tube', need:'Kitchen roll tube, scissors, treats', photo:true, by:'bre_an_muffin', video:'7393078855424134442',
    how:'Snip slits around both ends and fold the tabs in to close them. Cut 2 or 3 small holes along the side and add treats.' },
  { id:'puzzle-board', title:'Cardboard puzzle board', need:'Flat cardboard, toilet rolls, card scraps, non-toxic glue', photo:true, by:'bengalpawsandclaws', video:'7687233032616512789',
    how:'Glue on short tubes, folded tents and a spiral of card. Let it dry fully, then hide treats in, under and between them.' },
  { id:'plate-gap', title:'Plate sandwich', need:'2 plates, a small bowl, treats', photo:true, by:'cat.murgel', video:'7650541989733174550',
    how:'Put treats on a plate, set a small upturned bowl in the middle and rest a second plate on top. They fish the treats out of the gap. Use plates that will not break.' },
  { id:'swing-tubes', title:'Swinging treat cups', need:'Box, 4 toilet rolls, a wooden skewer, treats', photo:true, by:'akaimochi.studio', video:'7648829609559002382',
    how:'Stand 2 rolls in a box as posts. Close the bottoms of 2 more and hang them between the posts on a skewer, so they tip when pushed. Snip off the sharp ends.' },
  { id:'snuffle-mat', title:'Fleece snuffle mat', need:'Cardboard, old fleece, scissors', photo:true, by:'cat.murgel', video:'7484705461149781270',
    how:'Poke rows of holes in the cardboard and tie a short fleece strip through each pair until it is full. Scatter kibble in it.' },
  { id:'tissue-box', title:'Tissue box treat dip', need:'Empty tissue box, treats', photo:true, by:'cat.murgel', video:'7469797136129871126',
    how:'Take out any plastic film, drop in some treats and let them reach in through the slot. Ready in seconds.' },
  { id:'card-tunnel', title:'Cardboard tunnel', need:'2 or 3 big boxes, strong tape', photo:true, by:'novas_nebula', video:'7619893614092537118',
    how:'Cut the boxes into flat panels and roll them so they bend. Tape them end to end, then join them into a tube. Keep tape ends on the outside.' },
  { id:'water-mat', title:'Fish pond water mat', need:'Large zip bag, water, paper, clear tape', photo:true, by:'cat.murgel', video:'7528778354825153814',
    how:'Draw small fish, seal them in clear tape and cut them out. Put them in a zip bag with some water, press out the air and tape the seal shut. Put it away after play.' },
  { id:'triangle-puzzle', title:'Wobbly triangle puzzle', need:'Toilet roll, tape, scissors, treats', photo:true, by:'isymakesthings', video:'7374400450465975585',
    how:'Flatten and tape one end shut. Flatten the other end the opposite way to make a triangle and tape it. Cut a treat-sized hole. Tape is safer than staples.' },
  { id:'spin-track', title:'Ball track', need:'Cardboard, a plate to trace, a ball, non-toxic glue', photo:true, by:'cat.murgel', video:'7646836260916530454',
    how:'Cut 2 plate-sized circles. Glue a low ring in the middle and a wall around part of the edge, put a ball in and glue the lid on. Leave a gap for paws.' },
  { id:'string-tubes', title:'Tube washing line', need:'4 toilet rolls, string, 2 chairs, treats', photo:true, by:'cat.murgel', video:'7583024391651364118',
    how:'Thread the rolls on a string, tie it between 2 chairs at head height and pop a treat in each. Stay with them, and put the string away after.' },
  { id:'string-web', title:'Treat web box', need:'Shallow box, thick yarn, treats', photo:true, by:'cat.murgel', video:'7654227907459550486',
    how:'Poke holes around the sides and criss-cross yarn through them. Drop treats in to fish out. Stay with them, and put the yarn away after.' },
  { id:'wall-tubes', title:'Wall tubes', need:'3 toilet rolls, removable tape, treats', photo:true, by:'cat.murgel', video:'7466088476312685846',
    how:'Tape the rolls to a wall or door at different heights, sticking out sideways. Put a treat in each so they have to stretch for it.' },
  { id:'lick-swing', title:'Frozen lick swing', need:'Large jar lid, string, lickable treat', photo:true, by:'cat.murgel', video:'7667964730945834262',
    how:'Make a hole in the lid and smooth it. Fill it with lickable treat and kibble, and freeze. Hang it at nose height. Stay with them, and take it down after.' },
  { id:'bottle-spin', title:'Spinning bottle feeder', need:'Plastic bottle, string, 2 chairs, kibble', photo:true, by:'cat.murgel', video:'7647957737413807382',
    how:'Cut a few paw-sized holes with smooth edges and add kibble. Run a string through and tie it between 2 chairs so it spins. Take it down after.' },
  { id:'towel-fold', title:'Towel treat fold', need:'Hand towel, treats', photo:true, by:'catnamedhabanero', video:'7554717966084885791',
    how:'Lay treats on a towel and fold or roll it up loosely. They nose and paw it open. Roll it tighter once it gets easy.' },

  { id:'box-castle',       title:'Cardboard box castle',       need:'2–4 boxes, scissors',              how:'Cut cat-sized doors and a few peep holes, then push the boxes together so the doors line up. Remove tape and staples first.' },
  { id:'muffin-tin',       title:'Muffin tin puzzle',          need:'Muffin tin, large balls, treats',  how:'Put a treat in some of the cups and cover every cup with a ball too big to swallow. They lift the balls to find the food.' },
  { id:'bird-tv',          title:'Window bird theatre',        need:'A window, a chair or perch',       how:'Move a perch to the window with the most going on outside. A bird feeder in view makes it even better.' },
  { id:'sock-kicker',      title:'Catnip sock kicker',         need:'Old long sock, fabric scraps, catnip', how:'Stuff the sock with scraps and a spoon of catnip, then knot it tightly. Make it about forearm length for bunny kicks.' },
  { id:'ice-fishing',      title:'Ice cube hockey',            need:'Ice cubes, baking tray',           how:'Let them chase ice cubes around a tray or the bathtub. Freeze a little plain tuna water inside for extra interest.' },
  { id:'paper-bag-cave',   title:'Crinkly paper bag cave',     need:'Large paper bag',                  how:'Cut the handles off, lay the bag on its side and toss a toy in. Roll the opening back so it stays up.' },
  { id:'egg-carton',       title:'Egg carton forager',         need:'Cardboard egg carton, kibble',     how:'Drop a few pieces of kibble in each cup and leave it open. Later, close the lid and cut paw holes in the top.' },
  { id:'hunt-dinner',      title:'Hide-and-hunt dinner',       need:'Part of a normal meal',            how:'Split some of their dry dinner into 5 or 6 small piles around the house. Start easy, then use shelves and corners.' },
  { id:'fleece-wand',      title:'Fleece strip wand',          need:'Dowel or stick, fleece',           how:'Tie wide fleece strips firmly to one end. Drag it away from them like prey, and put it away after playing.' },
  { id:'tub-pingpong',     title:'Bathtub ping-pong',          need:'Ping-pong ball, dry bathtub',      how:'Drop the ball in an empty tub. The curved sides keep sending it back to them.' },
  { id:'tp-pyramid',       title:'Toilet roll pyramid',        need:'6–10 toilet rolls, non-toxic glue', how:'Glue the rolls into a pyramid or inside a shoebox and let it dry fully. Hide treats in different tubes.' },
  { id:'cushion-course',   title:'Living room obstacle course', need:'Cushions, boxes, treats',         how:'Set up a jump, a tunnel and a climb, then lead them through with a wand or treats. Two or three rounds is plenty.' },
  { id:'blanket-fort',     title:'Blanket tunnel',             need:'2 chairs, a blanket',              how:'Drape the blanket over the chairs to make a low tunnel. Send a toy through one end and wait at the other.' },
  { id:'cardboard-scratch', title:'Corrugated scratch pad',    need:'Cardboard, non-toxic glue',        how:'Cut equal strips, glue them side by side with the wavy edges facing up, and let it dry. Rub in some catnip.' },
  { id:'scent-box',        title:'Outdoor scent box',          need:'Small box, a stick or dry leaves', how:'Bring in a clean stick or leaves from an untreated area for a supervised sniff. Skip anything from lilies or unknown plants.' },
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
    return { done: Array.isArray(s.done) ? s.done : [], skipped: Array.isArray(s.skipped) ? s.skipped : [] };
  } catch { return { done: [], skipped: [] }; }
}
function save(state) {
  const tmp = STATE_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state));
  fs.renameSync(tmp, STATE_FILE);
}

// Untried ideas in list order, with skipped ones moved to the back in the order they were skipped.
function queue({ done, skipped }) {
  const left = IDEAS.filter(i => !done.includes(i.id));
  const back = skipped.map(id => left.find(i => i.id === id)).filter(Boolean);
  return [...left.filter(i => !skipped.includes(i.id)), ...back];
}

function current() {
  const state = load();
  const { done } = state;
  const idea = queue(state)[0] || IDEAS[0];
  const tried = IDEAS.filter(i => done.includes(i.id)).length;
  return { idea, tried: tried % IDEAS.length, total: IDEAS.length };
}

// Only the idea on screen can be checked off, so two devices tapping the same
// one (or a double tap) don't skip an idea.
function complete(id) {
  if (current().idea.id !== id) return current();
  const { done: was, skipped } = load();
  let done = [...was, id];
  if (IDEAS.every(i => done.includes(i.id))) done = []; // all tried: start over
  save({ done, skipped: skipped.filter(s => s !== id) });
  return current();
}

function skip(id) {
  if (current().idea.id !== id) return current();
  const state = load();
  save({ done: state.done, skipped: [...state.skipped.filter(s => s !== id), id] });
  return current();
}

function undo(id) {
  if (!IDEAS.some(i => i.id === id)) return current();
  const { done, skipped } = load();
  // An empty list right after a check-off means the list just started over.
  const base = done.length ? done : IDEAS.map(i => i.id);
  if (base.includes(id)) save({ done: base.filter(d => d !== id), skipped });
  return current();
}

module.exports = { IDEAS, current, complete, skip, undo };
