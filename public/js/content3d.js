export function buildContent(at, end) {
  const CHAPTERS = [
    {
      start: at('ch1', 1.5), end: at('ch2'),
      cardCaption: 'I/II, Liberty Leading the People',
      thumb: 'assets/paintings/liberty-thumb.webp',
      overlay: {
        year: '1830',
        title: 'Liberty Leading the People',
        label: ['Oil on canvas', '260 × 325 cm', 'Musée du Louvre, Paris'],
        image: 'assets/paintings/liberty.webp',
        alt: 'Liberty Leading the People by Eugène Delacroix: a bare-footed woman with the tricolour and a musket leads armed Parisians over a barricade and the dead.',
        text: [
          'Delacroix painted it in the autumn after the July Revolution of 1830 and showed it at the Salon of 1831. The state bought it, then kept it out of sight for years.',
          'The boy with two pistols is often said to be where Victor Hugo found his Gavroche. Far off on the right, in the smoke, stand the towers of Notre-Dame.',
        ],
      },
    },
    {
      start: at('ch2'), end: at('out'),
      cardCaption: 'II/II, Napoleon Crossing the Alps',
      thumb: 'assets/paintings/napoleon-thumb.webp',
      overlay: {
        year: '1801–1805',
        title: 'Napoleon Crossing the Alps',
        label: ['Oil on canvas', 'Five versions'],
        image: 'assets/paintings/napoleon.webp',
        alt: 'Napoleon Crossing the Alps after Jacques-Louis David: Bonaparte in an orange-red cloak on a rearing white horse, pointing up the mountain.',
        text: [
          'The King of Spain ordered the first one in 1800. Napoleon liked it enough to have David paint more: five in all, between 1801 and 1805.',
          'David’s canvas stands upright, taller than it is wide. The film opens it out into the mountains on either side; the names in the rock are his.',
        ],
      },
    },
  ];

  const CARD_RANGES = [
    [at('ch1', 1.9), at('ch1', 4.4)],
    [at('ch2', 6.6), at('ch2', 10.6)],
  ];

  const RAIL_RANGE = [at('ch1', 1.6), at('out', 0.4)];

  const SCENES = [
    {
      id: 'hero', type: 'title', ranges: [[0, at('in', 1.6)], [at('return', 4.84), end + 1]],
      label: 'Eugène Delacroix, 1830', title: 'Liberty Leading<br>the People',
      body: 'A barricade in Paris, a pass in the Alps, and thirty years run backwards between them.', width: 244, phoneWidth: 240,
    },
    {
      id: 'liberty', type: 'title', range: [at('ch1', 1.9), at('ch1', 4.3)],
      label: 'Eugène Delacroix, 1830', title: 'Liberty, with<br>the tricolour',
      body: 'Half allegory, half woman of the street: bare feet, a Phrygian cap, a musket with a bayonet. She steps over the dead towards us.', width: 244, phoneWidth: 308, scrim: 0.85,
    },
    {
      id: 'glorieuses', type: 'title', range: [at('ch1', 5.4), at('ch1', 7.8)],
      label: 'Paris, 27–29 July 1830', title: 'Les Trois<br>Glorieuses',
      body: 'Three days of barricades and Charles X was finished. Delacroix did not fight. He painted it that autumn instead.', width: 244, phoneWidth: 308, scrim: 0.75,
    },
    { id: 'flag', type: 'center', range: [at('ch1', 8.2), at('ch1', 9.6)], text: 'For fifteen years the tricolour was banned. That summer it came back.', phoneWidth: 280, scrim: 0.75 },
    { id: 'back', type: 'center', range: [at('ch1', 9.9), at('ch2', 1.2)], text: 'Now run the clock back thirty years.', phoneWidth: 260 },
    { id: 'pass', type: 'center', range: [at('ch2', 1.7), at('ch2', 3.9)], text: 'May 1800. The Great St Bernard Pass.', phoneWidth: 280 },
    {
      id: 'army', type: 'title', range: [at('ch2', 4.3), at('ch2', 6.4)],
      label: 'The Alps, May 1800', title: 'An army<br>in the snow',
      body: 'Bonaparte took his army over the pass to fall on the Austrians in Italy. The guns went up in pieces, dragged through the snow.', width: 244, phoneWidth: 308, scrim: 0.7,
    },
    {
      id: 'napoleon', type: 'title', range: [at('ch2', 7.0), at('ch2', 10.4)],
      label: 'Jacques-Louis David, 1801–05', title: 'Napoleon Crossing<br>the Alps',
      body: 'He went over on a mule. He asked David for a hero calm on a fiery horse. The rock adds two who came this way before: Hannibal, Charlemagne.', width: 244, phoneWidth: 320, scrim: 0.85,
    },
    {
      id: 'finale', type: 'title', range: [at('out', 3.9), at('return', 0.55)],
      label: 'Paris 1830 · the Alps 1800', title: 'History, <br class="wide">run backwards.',
      body: 'Four years after the pass he crowned himself Emperor. Thirty years after it, Paris was behind the barricades.', width: 244, phoneWidth: 320,
      bodyRange: [at('out', 3.9), at('finale', 3.1)],
    },
  ];

  const AGAIN_RANGE = [at('finale', 3.1), at('return', 0.55)];
  const AGAIN_MS = 5200;
  const HINT_AGAIN_RANGE = [at('out', 3.9), at('return', 4.84)];
  const TOUCH_RANGES = [[0, at('in', 1.2)], [at('out', 4.2), at('return', 0.9)], [at('return', 4.84), end + 1]];

  return { CHAPTERS, CARD_RANGES, RAIL_RANGE, SCENES, AGAIN_RANGE, AGAIN_MS, HINT_AGAIN_RANGE, TOUCH_RANGES };
}
