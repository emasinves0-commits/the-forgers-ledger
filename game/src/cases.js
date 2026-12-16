// cases.js — the twelve seized paintings, in the order Port Sable Mutual files
// them. Difficulty rises two ways at once: more forgeries per plate, and less
// claim clock to prove them in — while every proof burns 4 more seconds.

export const CASES = [
  { scene: 'harbour', title: 'Harbour at Dawn', diffs: 7, seconds: 150, claim: 420, note: 'the easy one, Marta says' },
  { scene: 'market', title: 'Market Square, Noon', diffs: 7, seconds: 145, claim: 460, note: 'pears, pigeons, one clock' },
  { scene: 'bakery', title: 'Halden & Son, Morning', diffs: 8, seconds: 140, claim: 520, note: 'she signed the awning, almost' },
  { scene: 'station', title: 'Northbound, 6:40', diffs: 8, seconds: 135, claim: 580, note: 'a train that left twice' },
  { scene: 'observatory', title: 'Mt. Halden Observatory', diffs: 8, seconds: 135, claim: 640, note: 'she renamed the mountain' },
  { scene: 'harbour', title: 'Harbour at Dawn, Again', diffs: 9, seconds: 130, claim: 700, note: 'the second copy is worse' },
  { scene: 'storm', title: 'The Lighthouse in Weather', diffs: 9, seconds: 125, claim: 780, note: 'painted during the gale, she claims' },
  { scene: 'market', title: 'Market Square, Market Day', diffs: 10, seconds: 120, claim: 840, note: 'every lantern accounted for' },
  { scene: 'bakery', title: 'Halden & Son, Fête Day', diffs: 10, seconds: 115, claim: 920, note: 'the cat is the wrong colour' },
  { scene: 'station', title: 'Southbound, Allegedly', diffs: 11, seconds: 110, claim: 1000, note: 'the signal lies' },
  { scene: 'observatory', title: 'Mt. Vane, As She Calls It', diffs: 11, seconds: 105, claim: 1120, note: 'eleven small treasons' },
  { scene: 'storm', title: 'The Beam, Swung', diffs: 12, seconds: 100, claim: 1400, note: 'the master forgery' },
];

export const TAUNTS = {
  start: '“Circle carefully, adjuster. Every proof you find, I burn a page.”',
  find: [
    '“One page burned. The clock is mine, not yours.”',
    '“You found that? Then the next one shrinks.”',
    '“Ines painted it plain. I painted it true.”',
    '“Careful — proof makes me quicker.”',
  ],
  wrong: [
    '“That was in the original, darling. Suspicion noted.”',
    '“Circle the town at random, why not.”',
    '“The ledger charges you for that guess.”',
  ],
  hint: '“Buying my secrets back? The price rises, adjuster.”',
  lowTime: '“Hear the pages curling? That is your clock.”',
  caseWon: '“Paid in full. I shall forge the receipt.”',
  caseLost: '“The claim lapses. Port Sable keeps my version.”',
};

export function gradeFor(crowns, casesWon) {
  if (casesWon === 12 && crowns >= 9000) return ['S', 'Master Adjuster — Marta asks for your autograph'];
  if (casesWon >= 10) return ['A', 'Senior Adjuster — the ledger balances'];
  if (casesWon >= 7) return ['B', 'Adjuster — Port Sable Mutual survives'];
  if (casesWon >= 4) return ['C', 'Junior Adjuster — Marta keeps half the town'];
  return ['D', 'Dismissed — she repaints your portrait next'];
}
