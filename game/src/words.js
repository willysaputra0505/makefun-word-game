// Word bank for Word Forge v2: every word is split into the syllable tiles the
// player forges with, plus the clue the player reads. Words are everyday
// English, chosen so each syllable reads cleanly on a tile.

export const WORDS = [
  { word: 'SUNSET', syllables: ['SUN', 'SET'], clue: 'The sun going down in the evening' },
  { word: 'BANANA', syllables: ['BA', 'NA', 'NA'], clue: 'A long yellow fruit monkeys love' },
  { word: 'GUITAR', syllables: ['GUI', 'TAR'], clue: 'Six-string instrument you strum' },
  { word: 'COMPUTER', syllables: ['COM', 'PU', 'TER'], clue: 'Machine that runs programs and games' },
  { word: 'BUTTERFLY', syllables: ['BUT', 'TER', 'FLY'], clue: 'Insect with bright wings, once a caterpillar' },
  { word: 'MOUNTAIN', syllables: ['MOUN', 'TAIN'], clue: 'A very tall hill you can climb' },
  { word: 'RAINBOW', syllables: ['RAIN', 'BOW'], clue: 'Colours arched across the sky after rain' },
  { word: 'POPCORN', syllables: ['POP', 'CORN'], clue: 'Snack that bursts in the cinema' },
  { word: 'DRAGON', syllables: ['DRA', 'GON'], clue: 'Fire-breathing beast of old tales' },
  { word: 'CASTLE', syllables: ['CAS', 'TLE'], clue: 'A king or queen lives in this stone home' },
  { word: 'PLANET', syllables: ['PLA', 'NET'], clue: 'Earth is one; it circles a star' },
  { word: 'ROBOT', syllables: ['RO', 'BOT'], clue: 'A machine that moves and works like a person' },
  { word: 'TIGER', syllables: ['TI', 'GER'], clue: 'Striped big cat of the jungle' },
  { word: 'WIZARD', syllables: ['WI', 'ZARD'], clue: 'A spell-caster with a pointy hat' },
  { word: 'LANTERN', syllables: ['LAN', 'TERN'], clue: 'A lamp you carry into the dark' },
  { word: 'PUZZLE', syllables: ['PUZ', 'ZLE'], clue: 'A game of pieces that fit together' },
  { word: 'VOLCANO', syllables: ['VOL', 'CA', 'NO'], clue: 'A mountain that can erupt with lava' },
  { word: 'MYSTERY', syllables: ['MYS', 'TER', 'Y'], clue: 'Something strange nobody can explain yet' },
  { word: 'COMPASS', syllables: ['COM', 'PASS'], clue: 'It always points north' },
  { word: 'HARBOR', syllables: ['HAR', 'BOR'], clue: 'Where ships rest safe from the sea' },
  { word: 'THUNDER', syllables: ['THUN', 'DER'], clue: 'The loud boom that follows lightning' },
  { word: 'MEADOW', syllables: ['MEA', 'DOW'], clue: 'A grassy field full of wild flowers' },
  { word: 'CRYSTAL', syllables: ['CRYS', 'TAL'], clue: 'A clear sparkling stone' },
  { word: 'ROCKET', syllables: ['RO', 'CKET'], clue: 'It blasts off toward the stars' },
  { word: 'PIRATE', syllables: ['PI', 'RATE'], clue: 'Sails the seas hunting for treasure' },
  { word: 'JUNGLE', syllables: ['JUN', 'GLE'], clue: 'A dense green forest full of wild life' },
  { word: 'SAPPHIRE', syllables: ['SAP', 'PHIRE'], clue: 'A deep-blue precious gem' },
  { word: 'SPIDER', syllables: ['SPI', 'DER'], clue: 'Eight-legged weaver of webs' },
  { word: 'TORNADO', syllables: ['TOR', 'NA', 'DO'], clue: 'A spinning storm that touches the ground' },
  { word: 'OCTOPUS', syllables: ['OC', 'TO', 'PUS'], clue: 'Eight arms and three hearts in the sea' },
  { word: 'PENGUIN', syllables: ['PEN', 'GUIN'], clue: 'A bird that swims but cannot fly' },
  { word: 'SANDWICH', syllables: ['SAND', 'WICH'], clue: 'Lunch between two slices of bread' },
  { word: 'BICYCLE', syllables: ['BI', 'CY', 'CLE'], clue: 'Two wheels you pedal to go places' },
  { word: 'BALLOON', syllables: ['BAL', 'LOON'], clue: 'It floats up when you fill it with air' },
  { word: 'CANDLE', syllables: ['CAN', 'DLE'], clue: 'Wax and a wick that lights the dark' },
  { word: 'DIAMOND', syllables: ['DI', 'A', 'MOND'], clue: 'The hardest, brightest gem of all' },
  { word: 'ELEPHANT', syllables: ['E', 'LE', 'PHANT'], clue: 'The largest land animal, with a trunk' },
  { word: 'FALCON', syllables: ['FAL', 'CON'], clue: 'A swift hunter bird of the skies' },
  { word: 'GARDEN', syllables: ['GAR', 'DEN'], clue: 'Where flowers and vegetables grow' },
  { word: 'HONEY', syllables: ['HO', 'NEY'], clue: 'Sweet gold that bees make' },
  { word: 'ISLAND', syllables: ['IS', 'LAND'], clue: 'Land with water all around it' },
  { word: 'JACKET', syllables: ['JA', 'CKET'], clue: 'You wear it when the wind is cold' },
  { word: 'KETTLE', syllables: ['KET', 'TLE'], clue: 'It whistles when the water boils' },
  { word: 'LADDER', syllables: ['LAD', 'DER'], clue: 'Climb up and down on its rungs' },
  { word: 'MIRROR', syllables: ['MIR', 'ROR'], clue: 'It shows your own face back to you' },
  { word: 'BANJO', syllables: ['BAN', 'JO'], clue: 'A twanging string instrument' },
  { word: 'PANTHER', syllables: ['PAN', 'THER'], clue: 'A dark big cat that hunts at night' },
  { word: 'WALNUT', syllables: ['WAL', 'NUT'], clue: 'A hard-shelled nut from a tall tree' },
  { word: 'CAMEL', syllables: ['CA', 'MEL'], clue: 'A desert traveller with humps' },
];

// Alloy pairs: two words that share exactly one syllable. The shared tile is
// forged once and lands on both anvils — the heart of the alloy round. Each
// pair's shared syllable is the first word's last syllable and the second
// word's first syllable, so one tile links the two words.
export const ALLOYS = [
  {
    a: { word: 'RAINBOW', syllables: ['RAIN', 'BOW'], clue: 'Colours arched across the sky after rain' },
    b: { word: 'BOWTIE', syllables: ['BOW', 'TIE'], clue: 'A smart knot worn at the neck' },
    shared: 'BOW',
  },
  {
    a: { word: 'SUNSET', syllables: ['SUN', 'SET'], clue: 'The sun going down in the evening' },
    b: { word: 'SETBACK', syllables: ['SET', 'BACK'], clue: 'An obstacle that sets you back' },
    shared: 'SET',
  },
  {
    a: { word: 'FIREWORK', syllables: ['FIRE', 'WORK'], clue: 'It bursts bright in the night sky' },
    b: { word: 'WORKSHOP', syllables: ['WORK', 'SHOP'], clue: 'A room where things are built and fixed' },
    shared: 'WORK',
  },
  {
    a: { word: 'MOONLIGHT', syllables: ['MOON', 'LIGHT'], clue: 'The pale glow of the moon at night' },
    b: { word: 'LIGHTHOUSE', syllables: ['LIGHT', 'HOUSE'], clue: 'A tower whose lamp guides ships home' },
    shared: 'LIGHT',
  },
  {
    a: { word: 'BUTTERFLY', syllables: ['BUT', 'TER', 'FLY'], clue: 'Insect with bright wings, once a caterpillar' },
    b: { word: 'FLYTRAP', syllables: ['FLY', 'TRAP'], clue: 'A plant that snaps shut on flies' },
    shared: 'FLY',
  },
  {
    a: { word: 'KEYBOARD', syllables: ['KEY', 'BOARD'], clue: 'You type your words on it' },
    b: { word: 'BOARDWALK', syllables: ['BOARD', 'WALK'], clue: 'A wooden walkway beside the sea' },
    shared: 'BOARD',
  },
];

// Syllables that never belong to an answer: the decoy tiles that tempt a
// wrong forge. Kept short so they fit the same tile size.
export const DECOYS = ['ZAP', 'WOB', 'FLIP', 'GRUM', 'SNEE', 'QUIL', 'BLOP', 'TINK', 'MUR', 'ZIG', 'FLAM', 'DRO', 'NIX', 'VEL'];
