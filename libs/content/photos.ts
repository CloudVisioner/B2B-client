/** Alt texts of our own stock photos (docs/image-credits.md). Keys are translated where they are shown. */
import { msg } from '../i18n';

export const MARKET_ALTS: Record<string, string[]> = {
  nabi: [msg('A hand holding a phone in a bright home office'), msg('A developer working at a wide monitor'), msg('A phone camera screen held outdoors'), msg('Two hands using a phone with a dark chart screen')],
  baekdu: [msg('A technician connecting cables to a network rack'), msg('Grey cables plugged into a network switch'), msg('A technician working on a server rack in low light'), msg('Yellow fibre cables behind a metal mesh door')],
  greenlight: [msg('A developer reading code on a large screen'), msg('A person working with several screens in blue light'), msg('A laptop showing code next to a mug'), msg('Code on a laptop screen seen from the side')],
  dasom: [msg('A wooden gavel beside two law books'), msg('A justice statue with law books and a globe'), msg('A gavel in front of stacked books'), msg('Small brass scales and a gavel on a dark table')],
  sodam: [msg('A man with a headset working at a laptop'), msg('A woman with headphones speaking in a video call'), msg('A notebook, coffee and laptop on a wooden desk'), msg('A tidy desk with a chair and a lamp')],
  gangnaru: [msg('A long warehouse aisle with tall shelves'), msg('Rows of orange storage racks'), msg('A forklift inside a large warehouse'), msg('Tall stacks of wooden pallets')],
  tidepool: [msg('A small photo studio with two soft lights'), msg('A camera photographing wine glasses and grapes'), msg('A row of red lipsticks on a white background'), msg('Glasses with coloured clip lenses on light blue')],
  maedup: [msg('Guests seated in rows at a talk'), msg('A woman applauding in the audience'), msg('An audience in red seats seen from above'), msg('Empty wooden chairs set up for an event')],
  quillstone: [msg('A hand writing notes next to a cup of coffee'), msg('A notebook, pen and crumpled paper'), msg('A fountain pen on an open notebook'), msg('A desk with glasses, coffee and a laptop from above')],
  pixelgrain: [msg('A designer looking at a wall of screen sketches'), msg('A notebook with wireframe sketches and a phone'), msg('Paper screen cards, pencils and scissors on a dark desk'), msg('Close view of paper screen cards and pencils')],
  lantern: [msg('A woman adjusting a camera with a teleprompter'), msg('A cinema camera on a tripod by a lake'), msg('A camera filming a singer on stage'), msg('A camera filming a concert with blue lights')],
  inkharbor: [msg('Rollers of a printing press with red ink'), msg('Open tins of printing ink'), msg('A fan of colour sample cards'), msg('An old letterpress machine in a workshop')],
};

export const ARTICLE_ALTS: Record<string, string> = {
  request: msg('Two monitors on a dark desk lit by a blue glow'),
  quotes: msg('A city business district with lit towers at dusk'),
  website: msg('A laptop and a tablet on a white desk showing a picture gallery'),
  questions: msg('A team meeting at a table with laptops showing charts'),
  assistant: msg('Close view of a computer chip on a circuit board'),
  remote: msg('Glowing blue and purple optical fibres'),
};
