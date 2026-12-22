/*
 * What the visitor reads, apart from the projects (work.ts) and the competitions (results.ts).
 *
 * REAL: name, education, organisations with roles and dates, certificates, Kaggle, the story, the tools.
 * DUMMY: everything marked "dummy" below. Replace it, and replace the matching files in src/assets/dummy.
 */
export { projects } from './work';
const img = import.meta.glob<string>('../assets/dummy/*.jpg', { eager: true, query: '?url', import: 'default' });
/* Real photos live in assets/life and are used first; the rest are placeholders. */
const own = import.meta.glob<string>('../assets/life/*.jpg', { eager: true, query: '?url', import: 'default' });
export const photo = (name: string) => own[`../assets/life/${name}.jpg`] ?? img[`../assets/dummy/${name}.jpg`];
const logos = import.meta.glob<string>('../assets/hang/*.png', { eager: true, query: '?url', import: 'default' });
export const logo = (name: string) => logos[`../assets/hang/${name}.png`];
const work = import.meta.glob<string>('../assets/work/*.jpg', { eager: true, query: '?url', import: 'default' });
export const pic = (name: string) => work[`../assets/work/${name}.jpg`];
/* Certificates */
const awards = import.meta.glob<string>('../assets/awards/*.jpg', { eager: true, query: '?url', import: 'default' });
export const award = (slug: string) => awards[`../assets/awards/${slug}.jpg`];

export const me = {
  name: 'Mochamad Fachri Alfaridzi',
  short: 'Fachri Alfaridzi',
  role: 'Computer Science student at Institut Teknologi Bandung, working in data science and machine learning.',
  statement:
    'I study Computer Science at ITB and work with images, sound, text and tables. This year that meant satellite photos, bird calls, old Indonesian scripts, and a small operating system.',
  email: 'laksamada.dev@gmail.com',
  cv: '/Mochamad_Fachri_Alfaridzi_CV.pdf', // public/, made from the owner's CV source
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mochamad-fachri-alfaridzi/' },
    { label: 'GitHub', href: 'https://github.com/laksamada' },
    { label: 'Kaggle', href: 'https://www.kaggle.com/fachri00' },
  ],
};

export const facts = [
  { k: 'Now', v: 'Third semester, Computer Science, ITB' },
  { k: 'Also', v: 'Data science staff at Arkavidia and HMIF ITB' },
  { k: 'On Kaggle', v: 'Notebooks Expert since June 2026' },
  { k: 'Looking for', v: 'Data science and machine learning internships' }, // dummy
];

/* The first two are real, the others are dummy: photos of campus, teams, trips */
export const life = [
  { src: 'gemastik', text: 'Third place in data mining at Gemastik XIX, November 2026' },
  { src: 'hology', text: 'Second place at Hology 9.0 in Malang, October 2026' },
  { src: 'life-3', text: 'A weekend away from the laptop', wide: true },
  { src: 'life-5', text: 'The usual cafe table' },
];

/* Organisations, roles and dates are real unless marked. The bullet points are dummy. */
export const experience = [
  {
    role: 'Community and Competition Data Science Staff',
    org: 'Himpunan Mahasiswa Informatika (HMIF) ITB',
    when: 'October 2026 to now',
    where: 'Bandung',
    points: [
      'Hosted the final project competition of HMIF Academy on Kaggle, with 43 teams.', // real
      'Run a weekly study session on competition data science for about thirty members.',
      'Keep a shared list of upcoming competitions and help members find teammates.',
      'Review notebooks before submission and collect the lessons in a short guide.',
    ],
    tags: ['Teaching', 'Kaggle', 'Community'],
  },
  {
    role: 'Data Science Staff',
    org: 'Arkavidia',
    when: 'September 2026 to now',
    where: 'Bandung',
    points: [
      'Prepare the data science competition: the problem, the dataset and the scoring.',
      'Test the dataset for leaks and wrong labels before it reaches participants.',
      'Write the starter notebook and answer questions during the event.',
    ],
    tags: ['Python', 'Dataset design', 'Evaluation'],
  },
  {
    role: 'Data Science Intern', // dummy
    org: 'Company name',
    when: 'June to August 2026',
    where: 'Jakarta',
    points: [
      'Built a weekly sales forecast for twelve branches and compared it with the plan the team already used.',
      'Moved three manual reports into one scheduled job, saving about five hours a week.',
      'Presented the results to the operations team and wrote the handover notes.',
    ],
    tags: ['SQL', 'Forecasting', 'Airflow'],
  },
  {
    role: 'Notebooks Expert',
    org: 'Kaggle',
    when: 'June 2026 to now',
    where: 'Online',
    points: [
      'Ten public notebooks with 120 votes and 88 copies made by other people.', // real
      'Five bronze medals, and a best rank of 1,538 among more than 56,000 notebook authors.', // real
    ],
    tags: ['Python', 'Writing', 'Open source'],
  },
  {
    role: 'AI Path Explorer',
    org: 'Google Developer Groups on Campus ITB',
    when: 'May 2026 to now',
    where: 'Bandung',
    points: [
      'Follow the machine learning track and build a small project every month.',
      'Gave a short talk on reading a model card before using a model.',
    ],
    tags: ['TensorFlow', 'Google Cloud'],
  },
  {
    role: 'Teaching Assistant, Introduction to Computation', // dummy
    org: 'Institut Teknologi Bandung',
    when: 'February to June 2026',
    where: 'Bandung',
    points: [
      'Guided two lab groups of twenty-five first-year students through Python exercises.',
      'Wrote practice problems and marked weekly assignments.',
    ],
    tags: ['Python', 'Teaching'],
  },
];

/*
 * Tools, not models. Each one was found in project or course code (review/facts/tools.json); Azure and AWS are added on the owner's word.
 * `icon` is a simple-icons name, `key` puts a word on the keyboard instead, a bar in the word starts a second line, neither means it is only in the list.
 */
export const skills: { group: string; tools: { name: string; icon?: string; key?: string; use?: string }[] }[] = [
  { group: 'AI engineering', tools: [{ name: 'Gemini API', icon: 'siGooglegemini', use: 'Embeddings and grounded answers for RAG' }, { name: 'FAISS', key: 'FAISS', use: 'Finding the right document for a question' }, { name: 'Sentence Transformers', key: 'SBERT', use: 'Embeddings and reranking for search' }, { name: 'MCP', icon: 'siModelcontextprotocol', use: 'Giving local agents tools to search documents' }, { name: 'PaddleOCR', icon: 'siPaddlepaddle', use: 'Reading text from screenshots' }, { name: 'Langfuse', key: 'Lang|fuse', use: 'Tracing model calls: tokens, time and output' }, { name: 'PEFT', key: 'LoRA', use: 'Fine-tuning language models with LoRA and QLoRA' }, { name: 'llama.cpp', key: 'llama|.cpp', use: 'Running small language models on my own PC' }, { name: 'OpenCode' }] },
  { group: 'Cloud and delivery', tools: [{ name: 'Azure', key: 'Azure', use: 'Cloud setup for the Spotter API' }, { name: 'AWS', key: 'AWS', use: 'Cloud services, with the AI Practitioner certificate' }, { name: 'Docker', icon: 'siDocker', use: 'The same setup everywhere' }, { name: 'FastAPI', icon: 'siFastapi', use: 'Putting a model behind an address' }, { name: 'Railway', icon: 'siRailway', use: 'Hosting course project APIs' }, { name: 'Vast.ai', key: 'Vast|.ai', use: 'Renting graphics cards for training' }, { name: 'GitHub Actions' }, { name: 'Vercel' }] },
  { group: 'Machine learning', tools: [{ name: 'PyTorch', icon: 'siPytorch', use: 'Training and fine-tuning' }, { name: 'Hugging Face', icon: 'siHuggingface', use: 'Pretrained models for text and video' }, { name: 'scikit-learn', icon: 'siScikitlearn', use: 'Baselines, folds and metrics' }, { name: 'ONNX', icon: 'siOnnx', use: 'Running a model without its training code' }, { name: 'OpenCV', icon: 'siOpencv', use: 'Preparing images, masks and video' }, { name: 'Optuna', icon: 'siOptuna', use: 'Searching for settings' }, { name: 'SHAP' }] },
  { group: 'Data', tools: [{ name: 'pandas', icon: 'siPandas', use: 'Cleaning and exploring tables' }, { name: 'NumPy', icon: 'siNumpy', use: 'Arrays and linear algebra' }, { name: 'Polars', icon: 'siPolars', use: 'Building features from large credit tables' }, { name: 'DuckDB', icon: 'siDuckdb', use: 'SQL checks and joins on credit data' }, { name: 'PostgreSQL', icon: 'siPostgresql', use: 'Storing reports in a course app' }, { name: 'SQLite' }, { name: 'GeoPandas' }, { name: 'Plotly' }, { name: 'Matplotlib' }, { name: 'Streamlit' }] },
  { group: 'Languages', tools: [{ name: 'Python', icon: 'siPython', use: 'My main language' }, { name: 'TypeScript', icon: 'siTypescript', use: 'Web interfaces, this site included' }, { name: 'C', icon: 'siC', use: 'Kernel and user programs' }, { name: 'LaTeX', icon: 'siLatex', use: 'Papers and reports' }, { name: 'SQL' }, { name: 'x86 assembly' }] },
  { group: 'Web', tools: [{ name: 'React', icon: 'siReact', use: 'Dashboards and a learning game' }, { name: 'Next.js', icon: 'siNextdotjs', use: 'Web demos and dashboards' }, { name: 'Three.js', icon: 'siThreedotjs', use: '3D in the browser, like this keyboard' }, { name: 'React Native' }, { name: 'Node.js' }, { name: 'Astro' }] },
  { group: 'Everyday', tools: [{ name: 'Kaggle', icon: 'siKaggle', use: 'Competitions and notebooks' }, { name: 'Jupyter', icon: 'siJupyter', use: 'Exploring and explaining' }, { name: 'Git', icon: 'siGit', use: 'Every shared project' }, { name: 'GitHub', icon: 'siGithub', use: 'Code and reports' }, { name: 'Linux' }, { name: 'QEMU' }, { name: 'Manim' }] },
];

/* Links for the keyboard that are not project pages: the owner's public code, and a few sections here */
const gh = 'https://github.com/laksamada/';
const helpdesk = { title: 'IT helpdesk assistant', note: 'Answers policy questions from 31 documents and looks up tickets. Code on GitHub.', href: `${gh}assignment-helpdesk-agent-Mochamad-Fachri-Alfaridzi` };
const faq = { title: 'Store FAQ search', note: 'Finds the closest of 59 answers and replies from it. Code on GitHub.', href: `${gh}assignment-semantic-search-Mochamad_Fachri_Alfaridzi` };
const faces = { title: 'Face attendance app', note: 'Registers faces and marks attendance from a webcam. Code on GitHub.', href: `${gh}face-recognition` };
const site = { title: 'This website', note: 'The code of the page you are reading, on GitHub.', href: `${gh}portofolio` };
export const toolLinks: Record<string, { title: string; note: string; href: string }[]> = {
  'Gemini API': [helpdesk, faq],
  FAISS: [helpdesk, faq],
  FastAPI: [helpdesk],
  Docker: [helpdesk, site],
  ONNX: [faces],
  OpenCV: [faces],
  'Hugging Face': [{ title: 'Honey encryption', note: 'Hides a short secret inside natural text from a language model. Code on GitHub.', href: `${gh}honey-encryption` }],
  pandas: [{ title: 'Car data pipeline', note: 'Repairs a messy table of 205 cars. Code on GitHub.', href: `${gh}assignment-data-pipeline-Mochamad-Fachri-Alfaridzi` }],
  TypeScript: [site],
  'Three.js': [site],
  Azure: [{ title: 'Spotter', note: 'Scores each second of exam video, so a proctor knows where to look first.', href: '#p-spotter' }],
  AWS: [{ title: 'AWS Certified AI Practitioner', note: 'Listed with my other certificates.', href: '#education' }],
  Kaggle: [
    { title: 'Notebooks Expert', note: 'Ranked 1,730 of 56,406, with five bronze medals.', href: '#kaggle' },
    { title: 'Predicting Student Health Risk', note: 'Placed 10 of 3,355 teams.', href: '#kaggle' },
  ],
  GitHub: [{ title: 'My GitHub', note: 'Course work, papers and side projects.', href: 'https://github.com/laksamada' }],
};

export const education = [
  { what: 'Bachelor of Engineering, Computer Science', where: 'Institut Teknologi Bandung', when: '2025 to 2029', text: 'Courses so far: algorithms and data structures, probability and statistics, linear algebra, databases.' }, // dummy text
  { what: 'Senior high school, science', where: 'SMAS Bina Insani', when: '2022 to 2025', text: 'Active in the mathematics and informatics clubs.' }, // dummy text
];
export const certificates = [
  { what: 'AWS Certified AI Practitioner', where: 'Amazon Web Services' },
  { what: 'SQL (Advanced)', where: 'Issuer name' }, // issuer is dummy
  { what: 'SUP Max Data Scientist', where: 'Issuer name' }, // issuer is dummy
];

/* dummy */
export const notes = [
  { title: 'Check your folds before you check your model', text: 'Three quick tests that catch most leaks in a new dataset.', when: 'November 2026', min: 6 },
  { title: 'What a confusion matrix does not tell you', text: 'Why I look at twenty wrong answers before I change anything.', when: 'October 2026', min: 5 },
  { title: 'Reading a paper in forty minutes', text: 'The order I read in, and the questions I write down first.', when: 'August 2026', min: 4 },
];

/* The longer story on the About page. Facts only; rewrite it in your own words. */
export const story = [
  'I am in my third semester of Computer Science at ITB. In 2026 I joined nine data competitions, most of them in a team of three, and we finished first in five.',
  'The problems were different every time: old scripts, bird calls, paddy fields, river areas, exam videos. The question behind them stayed the same. Will this score still hold on data the model has never seen? Several of the project pages are mostly about that.',
  'Outside competitions I wrote an operating system with three classmates and a paper on following objects through video with linear algebra. On Kaggle I share notebooks and take part in the monthly Playground series.',
];
export const habits = [
  { h: 'Look at the data first', t: 'I read a few hundred rows by eye before I plot anything.' },
  { h: 'Start with something simple', t: 'A plain model sets the bar. Anything bigger has to beat it clearly.' },
  { h: 'Write it down', t: 'Every experiment gets a line in a log, including the ones that failed.' },
  { h: 'Explain it to someone', t: 'Before I share a result I explain it to a teammate in two sentences.' },
];
