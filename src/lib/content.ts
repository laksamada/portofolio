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
  email: 'your.email@example.com',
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
 * Only tools found in the project code or course work. Add one by naming it here and in `uses` of a project in work.ts.
 * `icon` is a simple-icons name, `key` puts a word on the keyboard instead, neither means it is only in the list.
 */
export const skills: { group: string; tools: { name: string; icon?: string; key?: string; use?: string }[] }[] = [
  { group: 'Languages', tools: [{ name: 'Python', icon: 'siPython', use: 'My main language' }, { name: 'C', icon: 'siC', use: 'Kernel and user programs' }, { name: 'TypeScript', icon: 'siTypescript', use: 'Web interfaces' }, { name: 'x86 assembly', key: 'asm', use: 'The parts of a kernel that C cannot reach' }, { name: 'LaTeX', icon: 'siLatex', use: 'Papers and reports' }, { name: 'SQL' }] },
  { group: 'Machine learning', tools: [{ name: 'scikit-learn', icon: 'siScikitlearn', use: 'Baselines, folds and metrics' }, { name: 'LightGBM', key: 'LGBM', use: 'Boosted trees, usually the first strong model' }, { name: 'XGBoost', key: 'XGB', use: 'Boosted trees, as a second opinion' }, { name: 'CatBoost', key: 'Cat', use: 'Boosted trees for categories' }, { name: 'Optuna', icon: 'siOptuna', use: 'Searching for settings' }, { name: 'SHAP', key: 'SHAP', use: 'Which inputs moved a prediction' }, { name: 'RealMLP' }, { name: 'TabPFN' }] },
  { group: 'Deep learning', tools: [{ name: 'PyTorch', icon: 'siPytorch', use: 'Training and fine-tuning' }, { name: 'TensorFlow', icon: 'siTensorflow', use: 'Running pretrained sound models' }, { name: 'ONNX', icon: 'siOnnx', use: 'Running a model without its training code' }, { name: 'CUDA', icon: 'siNvidia', use: 'Training on my own and rented graphics cards' }, { name: 'timm', key: 'timm', use: 'Pretrained image models' }, { name: 'torchaudio' }] },
  { group: 'Images and language', tools: [{ name: 'Hugging Face', icon: 'siHuggingface', use: 'Pretrained models for text and video' }, { name: 'DINOv3', icon: 'siMeta', use: 'A vision model from Meta that I keep coming back to' }, { name: 'YOLO', icon: 'siUltralytics', use: 'Finding people and body keypoints' }, { name: 'OpenCV', icon: 'siOpencv', use: 'Preparing images and masks' }, { name: 'SAM 2.1' }, { name: 'IndoBERT' }, { name: 'Albumentations' }, { name: 'librosa' }] },
  { group: 'Data and charts', tools: [{ name: 'pandas', icon: 'siPandas', use: 'Cleaning and exploring tables' }, { name: 'NumPy', icon: 'siNumpy', use: 'Arrays and linear algebra' }, { name: 'SciPy', icon: 'siScipy', use: 'Statistics and solvers' }, { name: 'Plotly', icon: 'siPlotly', use: 'Charts to explore' }, { name: 'Matplotlib' }, { name: 'Seaborn' }] },
  { group: 'Systems', tools: [{ name: 'Linux', icon: 'siLinux', use: 'Where our file system tests run' }, { name: 'GNU tools', icon: 'siGnu', use: 'GCC, Make and GDB' }, { name: 'QEMU', icon: 'siQemu', use: 'A computer to break safely' }] },
  { group: 'Web and delivery', tools: [{ name: 'Next.js', icon: 'siNextdotjs', use: 'The team’s web demo' }, { name: 'Three.js', icon: 'siThreedotjs', use: '3D scenes in the browser' }, { name: 'FastAPI', icon: 'siFastapi', use: 'Putting a model behind an address' }, { name: 'Docker', icon: 'siDocker', use: 'The same setup everywhere' }, { name: 'GitHub Actions', icon: 'siGithubactions', use: 'Checks on every change' }, { name: 'Vercel' }] },
  { group: 'Everyday', tools: [{ name: 'Kaggle', icon: 'siKaggle', use: 'Competitions and notebooks' }, { name: 'Jupyter', icon: 'siJupyter', use: 'Exploring and explaining' }, { name: 'Git', icon: 'siGit', use: 'Every shared project' }, { name: 'GitHub', icon: 'siGithub', use: 'Code and reports' }] },
];

/* Extra links for the keyboard that are not projects. Real results only. */
export const toolLinks: Record<string, { title: string; note: string; href: string }[]> = {
  Kaggle: [
    { title: 'Notebooks Expert', note: 'Ranked 1,730 of 56,406, with five bronze medals.', href: '#kaggle' },
    { title: 'Predicting Student Health Risk', note: 'Placed 10 of 3,355 teams.', href: '#kaggle' },
  ],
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
