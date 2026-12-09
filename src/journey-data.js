/*
  SYNAPSE WORKFLOW PAGE: content file
  ------------------------------------------------------------------
  This is the only file you need to edit to update the workflow page.
  Every field is optional. Empty fields are simply not shown.
  Only write things that really happened.

  Chapter fields
    id            "01" ... "09" (used for links like workflow.html#ch-04)
    title         chapter title
    categories    one or more keys from CATEGORIES below
    period        e.g. "Feb 2026". Leave "" until confirmed (not shown while empty).
    summary       one sentence shown on the collapsed card
    intro         short paragraph shown at the top of the panel
    work          short written description of the work completed
    objectives    ["...", "..."]
    requirements  ["...", "..."]
    steps         ["...", "..."]  (ordered workflow)
    tools         ["Unity", "..."]
    implementation ["...", "..."] (technical notes)
    code          [{ title, lang, code }]
    contributors  [{ who: "yanghan" | "tanming" | "chiahhui", did: "what they did" }]
    challenges    [{ problem, solution }]
    results       ["...", "..."]
    flowchart     { title, nodes: ["Step A", "Step B"], note }
    related       ["03", "05"]
*/

export const CATEGORIES = {
  planning: 'Planning',
  design: 'Design',
  technical: 'Programming',
  art: 'Art and animation',
  audio: 'Audio and UI',
  testing: 'Testing',
  web: 'Website',
};

export const TEAM = {
  yanghan: {
    name: 'Teh Yang Han',
    role: 'Game Developer',
    blurb: 'Responsible for the game mechanics, Unity scripting and game implementation, and for building this website.',
    photo: 'assets/team-tehyanghan.webp',
    initials: 'TH',
  },
  tanming: {
    name: 'Loi Tan Ming',
    role: 'Game Designer',
    blurb: 'Responsible for level design, 3D modelling, animation and visual effects.',
    photo: 'assets/team-loitanming.webp',
    initials: 'LM',
  },
  chiahhui: {
    name: 'Chiah Hui',
    role: 'Game Designer',
    blurb: 'Responsible for sound effects and UI/UX design.',
    photo: 'assets/team-chiahhui.webp',
    initials: 'CH',
  },
};

export const CHAPTERS = [
  {
    id: '01',
    title: 'Project Initiation & Planning',
    categories: ['planning'],
    period: '',
    summary: 'Forming the team and agreeing who owns which part of the game.',
    intro: 'Synapse was built by a team of three, each owning a part of the game.',
    objectives: [],
    requirements: [],
    steps: [],
    tools: [],
    implementation: [],
    code: [],
    contributors: [],
    challenges: [],
    results: [
      'A three-person team with defined roles: one developer and two designers.',
    ],
    flowchart: null,
    related: ['02'],
  },
  {
    id: '02',
    title: 'Game Concept & Pre-production',
    categories: ['planning', 'design'],
    period: '',
    summary: 'Settling the premise, the stage structure and the central shrink ability.',
    intro:
      'Synapse is a first-person 3D puzzle adventure set in a medieval dungeon. Its central idea is an ability to shrink, which changes what you can reach and how enemies treat you.',
    objectives: [
      'Build the game around one ability that changes how every room is solved.',
      'Structure the game as a tutorial followed by three levels.',
    ],
    requirements: [],
    steps: [],
    tools: [],
    implementation: [],
    code: [],
    contributors: [],
    challenges: [],
    results: [
      'Four stages: Prisoner Trail (tutorial), Prison Spire, The Cave and Warmage Court.',
      'Eight achievements and three lore books (Names, Gates and Commands).',
    ],
    flowchart: {
      title: 'Stage progression',
      nodes: ['Prisoner Trail (tutorial)', 'Prison Spire (Level 1)', 'The Cave (Level 2)', 'Warmage Court (Level 3)'],
      note: 'The order in which a player moves through the finished game.',
    },
    related: ['01', '03', '06'],
  },
  {
    id: '03',
    title: 'Technical Setup & Architecture',
    categories: ['technical'],
    period: '',
    summary: 'Preparing the Unity project and the structure the gameplay is built on.',
    intro: '',
    objectives: [],
    requirements: [],
    steps: [],
    tools: ['Unity'],
    implementation: [],
    code: [],
    contributors: [
      { who: 'yanghan', did: 'Unity scripting and game implementation (assigned role).' },
    ],
    challenges: [],
    results: [],
    flowchart: null,
    related: ['02', '04'],
  },
  {
    id: '04',
    title: 'Core Gameplay Development',
    categories: ['technical', 'design'],
    period: '',
    summary: 'Building the shrink ability and the puzzle systems around it.',
    intro:
      'The core of the game is the amulet, which unlocks the ability to shrink. Most puzzle and enemy systems were built to respond to the player\u2019s size.',
    objectives: [],
    requirements: [],
    steps: [],
    tools: ['Unity'],
    implementation: [
      'Shrink: the player becomes a fifth of their size, jumps 5 m instead of 2 m, has a narrower view, and the ability has a cooldown.',
      'The shrink ability stays locked until the player collects the amulet.',
      'Pushable blocks and weight plates provide simple physics puzzles.',
      'The Cave hunter chases the player. Stun floors knock it down.',
      'Winged boots give one airborne charge. A double jump potion gives limited extra jumps.',
      'Warmage attacks are telegraphed with warnings before they land.',
    ],
    code: [],
    contributors: [
      { who: 'yanghan', did: 'Game mechanics and Unity scripting (assigned role).' },
    ],
    challenges: [],
    results: [
      'A shrink mechanic with a clear trade-off: access and jump height against view and cooldown.',
    ],
    flowchart: null,
    related: ['03', '06', '08'],
  },
  {
    id: '05',
    title: '3D Modelling & Asset Creation',
    categories: ['art'],
    period: '',
    summary: 'Creating the props, collectibles and set pieces the levels are made from.',
    intro: '',
    objectives: [],
    requirements: [],
    steps: [],
    tools: [],
    implementation: [],
    code: [],
    contributors: [
      { who: 'tanming', did: '3D modelling (assigned role).' },
    ],
    challenges: [],
    work: 'Created the three lore books (Names, Gates and Commands), the eight achievement icons and the winged boots collectible used in The Cave.',
    results: [
      'Three lore books and eight achievement icons.',
      'Winged boots, a collectible used in The Cave.',
    ],
    flowchart: null,
    related: ['06', '07'],
  },
  {
    id: '06',
    title: 'Level Design & Environment',
    categories: ['design', 'art'],
    period: '',
    summary: 'Four stages, each built around a different way of using the same tools.',
    intro:
      'A tutorial and three levels, each testing the player in a different way. The tutorial teaches movement and interaction, the later levels ask for exploration, evasion and timing.',
    objectives: [],
    requirements: [],
    steps: [],
    tools: [],
    implementation: [
      'Prisoner Trail: a chained, open-sky walkway that teaches movement and interaction before anything can go wrong.',
      'Prison Spire: a tall tower of cells and stone, where the player first finds out they can shrink.',
      'The Cave: dark tunnels with a hunter that tracks the player. A cave map fills in as sectors are explored.',
      'Warmage Court: the final hall, where everything learned is tested while the court fights back.',
    ],
    code: [],
    contributors: [
      { who: 'tanming', did: 'Level design (assigned role).' },
    ],
    challenges: [],
    work: 'Designed and assembled the four stages: Prisoner Trail, Prison Spire, The Cave and Warmage Court, each with its own look and its own set of challenges.',
    results: ['Four playable stages.'],
    flowchart: null,
    related: ['02', '05', '07'],
  },
  {
    id: '07',
    title: 'VFX, Animation, UI/UX & Audio',
    categories: ['art', 'audio'],
    period: '',
    summary: 'Effects, animation, interface and sound that make the dungeon feel alive.',
    intro: '',
    objectives: [],
    requirements: [],
    steps: [],
    tools: [],
    implementation: [],
    code: [],
    contributors: [
      { who: 'tanming', did: 'Animation and visual effects (assigned role).' },
      { who: 'chiahhui', did: 'Sound effects and UI/UX design (assigned role).' },
    ],
    challenges: [],
    results: [],
    flowchart: null,
    related: ['05', '06', '08'],
  },
  {
    id: '08',
    title: 'Testing & Optimisation',
    categories: ['testing'],
    period: '',
    summary: 'Playtesting the game and tuning it using player feedback.',
    intro: '',
    objectives: [],
    requirements: [],
    steps: [],
    tools: ['Supabase (playtest feedback)'],
    implementation: [
      'The website collects playtest feedback with eight ratings: overall enjoyment, puzzle design, controls, environment and visual effects, sound and music, difficulty balance, achievements and rewards, and motivation to keep exploring.',
    ],
    code: [],
    contributors: [],
    challenges: [],
    results: [],
    flowchart: null,
    related: ['04', '09'],
  },
  {
    id: '09',
    title: 'Website, Deployment & FYP Exhibition',
    categories: ['web'],
    period: '',
    summary: 'Building this website, publishing it, and showing the game at the exhibition.',
    intro:
      'The promotional site is a static page built with Vite. It talks to Supabase for the leaderboard, feedback and sign-in, and is published to GitHub Pages by an automated workflow.',
    objectives: [],
    requirements: [],
    steps: [],
    tools: ['Vite', 'HTML, CSS and JavaScript', 'Supabase (Postgres, Auth, Storage)', 'GitHub Pages', 'GitHub Actions'],
    implementation: [
      'Leaderboard and playtest feedback are stored in Supabase Postgres with row-level security.',
      'Visitors can sign in to submit and manage their own leaderboard runs.',
      'Every push to the main branch builds and publishes the site.',
    ],
    code: [
      {
        title: 'Build commands used by the deploy workflow',
        lang: 'bash',
        code: 'npm ci\nnpm run build   # outputs ./dist',
      },
    ],
    contributors: [
      { who: 'yanghan', did: 'Website development (assigned role).' },
    ],
    challenges: [],
    results: [],
    flowchart: {
      title: 'Deployment pipeline',
      nodes: ['Push to main', 'Install with npm ci', 'Build with Vite', 'Upload ./dist', 'Publish to GitHub Pages'],
      note: 'Taken from .github/workflows/deploy.yml.',
    },
    related: ['08'],
  },
];
