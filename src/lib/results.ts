/* The competitions. Placement, date and team come from src/data/competitions.json. */
import raw from '../data/competitions.json';

const HOST: Record<string, { short: string; field: string; host: string }> = {
  'findit-2026': { short: 'FIND IT!', field: 'Data analytics', host: 'Universitas Gadjah Mada' },
  'omahti-2026': { short: 'OmahTI Academy', field: 'Data science and AI', host: 'Universitas Gadjah Mada' },
  'gemastik-xix-2026': { short: 'Gemastik XIX', field: 'Data mining', host: 'Ministry of Higher Education' },
  'minetoday-2026': { short: 'MineToday', field: 'Data mining', host: 'IPB University' },
  'spss-2026': { short: 'SPSS SMILE', field: 'Machine learning', host: 'BINUS University' },
  'infest-usk-2026': { short: 'INFEST XII', field: 'Data science', host: 'Universitas Syiah Kuala' },
  'schematics-2026': { short: 'Schematics', field: 'Data science', host: 'Institut Teknologi Sepuluh Nopember' },
  'ifest-unpad-2026': { short: 'IFEST', field: 'Data analysis', host: 'Universitas Padjadjaran' },
  'hology-9-holomine': { short: 'Hology 9.0', field: 'Data mining', host: 'Universitas Brawijaya' },
};

/* What each competition asked for. Gemastik still needs its real task. */
const TEXT: Record<string, string> = {
  'findit-2026': 'Tell a real face from a printed photo, a screen, a mask or a mannequin, with training labels that were often wrong.',
  'omahti-2026': 'Predict the nightly price of Airbnb listings in Singapore from property details and guest comments.',
  'gemastik-xix-2026': 'The data mining division of the national student technology contest.',
  'minetoday-2026': 'Rank 17 course modules for each student from a short quiz and a chat.',
  'spss-2026': 'Decide if a short Indonesian economic headline is good, bad or neutral news.',
  'infest-usk-2026': 'Tell which of seven Indonesian scripts a picture shows, on a test set that was tinted, blurred and partly covered.',
  'schematics-2026': 'Recognise three Indonesian birds in forest recordings, and answer unknown for every other species.',
  'ifest-unpad-2026': 'Rank river areas by the risk that next month brings far less water than normal.',
  'hology-9-holomine': 'Mark every paddy field in satellite photos of Sepatan Timur, Tangerang.',
};
/** The project page that tells the full story of a competition. */
export const STORY: Record<string, string> = {
  'findit-2026': 'spoof', 'minetoday-2026': 'modules', 'spss-2026': 'economy', 'infest-usk-2026': 'scripts',
  'schematics-2026': 'birds', 'ifest-unpad-2026': 'water', 'hology-9-holomine': 'paddy',
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const PLACE = ['', 'First', 'Second', 'Third', 'Fourth'];
const ORD = ['', '1st', '2nd', '3rd', '4th'];

export const results = raw.map((c) => ({
  ...HOST[c.slug],
  slug: c.slug,
  date: c.date ?? '',
  place: c.placement,
  ord: c.placement ? ORD[c.placement] : 'Finalist',
  result: c.placement ? `${PLACE[c.placement]} place` : 'Finalist',
  when: c.date ? `${MONTHS[Number(c.date.slice(5, 7)) - 1]} ${c.date.slice(0, 4)}` : '2026',
  team: c.team,
  text: TEXT[c.slug],
}));
