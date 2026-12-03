// Word bank for Word Forge: every word is split into the syllable tiles the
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
];

// Syllables that never belong to an answer: the decoy tiles that tempt a
// wrong forge. Kept short so they fit the same tile size.
export const DECOYS = ['ZAP', 'WOB', 'FLIP', 'GRUM', 'SNEE', 'QUIL', 'BLOP', 'TINK', 'MUR', 'ZIG'];
