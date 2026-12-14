export type Piece = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L'
export type Img = { src: string; w: number; h: number }
// A frame is one wide shot, or a pair of mobile shots shown side by side.
export type Frame = Img | [Img, Img]

export type Project = {
  slug: string
  title: string
  year: string
  group: 'jobs' | 'solo' | 'old'
  piece: Piece
  summary: string
  body: string[]
  website?: string
  platform?: string
  stack: string
  reel: Frame[]
}

const img = (name: string, w: number, h: number): Img => ({ src: `/images/work/${name}.png`, w, h })

export const groups = [
  { id: 'jobs', level: '03', title: 'Jobs' },
  { id: 'solo', level: '02', title: 'Solo & Collabs' },
  { id: 'old', level: '01', title: 'Old work' }
] as const

export const projects: Project[] = [
  {
    slug: 'homebanking',
    title: 'HomeBanking',
    year: '2020 – Present',
    group: 'jobs',
    piece: 'T',
    summary: 'Digital platform for Banco Hipotecario (Mortgage Bank)',
    body: ['Planning, building new features, improving code and hot fixing.'],
    website: 'https://hb.hipotecario.com.ar/hb/',
    platform: 'Web',
    stack: 'Angular, TypeScript, JavaScript, RxJS, HTML, CSS, SCSS, Material, REST APIs, Bootstrap, Spring Boot',
    reel: [
      img('homebanking_01', 2880, 1578),
      img('homebanking_06', 1524, 873),
      img('homebanking_04', 1525, 875),
      img('homebanking_07', 1539, 875),
      img('homebanking_02', 1523, 874),
      img('homebanking_03', 1540, 874)
    ]
  },
  {
    slug: 'dpo',
    title: 'DPO Energy',
    year: '2019 – 2020',
    group: 'jobs',
    piece: 'S',
    summary: 'A marketplace for renewable and alternative sources of energy',
    body: ['Marketplace for renewable energy.', "Creating the web app's components, services and modules from scratch."],
    website: 'https://dpoenergy.com/',
    platform: 'Web',
    stack: 'Angular, TypeScript, JavaScript, RxJS, HTML, CSS, SCSS, Material, REST APIs, Bootstrap, Spring Boot',
    reel: [
      img('dpo_01', 2855, 1532),
      img('dpo_02', 2350, 1570),
      img('dpo_03', 2854, 1398),
      img('dpo_04', 1875, 1574),
      img('dpo_05', 1981, 1576)
    ]
  },
  {
    slug: 'lenovo',
    title: 'Lenovo',
    year: '2017 – 2019',
    group: 'jobs',
    piece: 'I',
    summary: "Lenovo's USA & Canada e-commerce sites",
    body: [
      'USA & Canada e-commerce.',
      'Created new product pages and templates. Improved site performance, implemented third party widgets, tag management, A/B testing and responsive design.'
    ],
    website: 'https://www.lenovo.com/us/en/',
    stack: 'JavaScript, HTML, CSS, Hybris, Tealium, Blue Triangle, Adobe Test & Target',
    reel: [
      img('lenovo_01', 2848, 1589),
      img('lenovo_02', 2848, 1577),
      img('lenovo_03', 2843, 1405),
      img('lenovo_04', 2836, 1385)
    ]
  },
  {
    slug: 'ford',
    title: 'Ford',
    year: '2016 – 2017',
    group: 'jobs',
    piece: 'J',
    summary: 'Desktop and mobile web app for the Ford North America site',
    body: ['Automotive industry.', 'Desktop and mobile web app.'],
    website: 'https://www.ford.com/',
    platform: 'Web',
    stack: 'JavaScript, CSS3, XML, Freemarker, AEM, Java',
    reel: [
      img('ford_01', 2848, 1572),
      img('ford_02', 2839, 1565),
      [img('ford_03', 796, 1579), img('ford_04', 792, 1573)],
      img('ford_05', 2870, 1569)
    ]
  },
  {
    slug: 'lincoln',
    title: 'The Lincoln Motor Company',
    year: '2016 – 2017',
    group: 'jobs',
    piece: 'L',
    summary: 'Redesign of the Lincoln USA and Canada sites. Desktop and mobile.',
    body: ['Automotive industry.', 'Desktop and mobile web app.'],
    website: 'https://www.lincoln.com/',
    platform: 'Web',
    stack: 'JavaScript, CSS3, XML, Freemarker, AEM, Java',
    reel: [
      img('lincoln_01', 2851, 1565),
      [img('lincoln_02', 796, 1576), img('lincoln_03', 797, 1577)],
      img('lincoln_05', 2847, 1572),
      img('lincoln_04', 2846, 1575)
    ]
  },
  {
    slug: 'sklz',
    title: 'SKLZ',
    year: '2019',
    group: 'solo',
    piece: 'Z',
    summary: 'Training tools and equipment',
    body: ['E-commerce dedicated to training and drills equipment for different sports. Part of the Implus Footcare brands.'],
    website: 'https://sklz.com/',
    platform: 'Web',
    stack: 'HTML, CSS, SCSS, JavaScript, jQuery, Bootstrap, Webpack, Sitecore, .NET',
    reel: [
      img('sklz_02', 2843, 1584),
      img('sklz_03', 2848, 1574),
      img('sklz_04', 2851, 1580),
      img('sklz_05', 2849, 1574)
    ]
  },
  {
    slug: 'dabliu',
    title: 'Dabliu',
    year: '2016',
    group: 'solo',
    piece: 'O',
    summary: 'Men underwear brand based in Buenos Aires, Argentina',
    body: ['Men underwear brand based in Buenos Aires, Argentina.'],
    website: 'https://carlosgorrin.github.io/Dabliu/',
    platform: 'Web',
    stack: 'HTML, CSS, Sass, JavaScript, Bootstrap',
    reel: [
      img('dabliu_01', 2849, 1580),
      [img('dabliu_03', 798, 1578), img('dabliu_04', 795, 1576)],
      img('dabliu_02', 2853, 1573)
    ]
  },
  {
    slug: 'coolroboten',
    title: 'Cool Roboten',
    year: '2016',
    group: 'solo',
    piece: 'T',
    summary: 'Website makers',
    body: [
      "Project focuses on improving web making and providing stylish, responsive web solutions that exceed clients' expectations."
    ],
    website: 'http://carlosgorrin.github.io/Cool-Roboten-website/',
    platform: 'Web',
    stack: 'JavaScript, HTML, SCSS, Bootstrap',
    reel: [
      img('coolroboten_01', 2855, 1578),
      img('coolroboten_02', 2858, 1577),
      img('coolroboten_03', 2854, 1582),
      img('coolroboten_04', 2850, 1576)
    ]
  },
  {
    slug: 'pippo',
    title: 'Lord Filippo the Conquer',
    year: '2016',
    group: 'solo',
    piece: 'S',
    summary: 'A Bull Terrier website',
    body: [
      'A little fun project I did to showcase my Bull Terrier to the world and catapult him into a famous stud, an internet sensation or a brand ambassador for dog food. No exploitation... it was his idea.'
    ],
    website: 'https://carlosgorrin.github.io/Lord-Filippo-the-Conquer/',
    platform: 'Web',
    stack: 'HTML, CSS, Bootstrap',
    reel: [img('pippo_01', 2849, 1573), [img('pippo_02', 771, 1576), img('pippo_03', 770, 1573)]]
  },
  {
    slug: 'kft',
    title: 'KFT Fitness',
    year: '2015',
    group: 'old',
    piece: 'L',
    summary: 'Personal trainers that wanted to improve their online presence, and so they did',
    body: [
      'A group of personal trainers wanted to improve their online presence by creating a website that includes testimonials, photos, and a brief description of their methods, locations, and services.'
    ],
    platform: 'Web',
    stack: 'HTML, CSS, SCSS, JavaScript, jQuery, Skeleton',
    reel: [img('kft_01', 2603, 1576)]
  },
  {
    slug: 'dumau',
    title: 'Dumau',
    year: '2012 – 2014',
    group: 'old',
    piece: 'I',
    summary: 'Ice cream shop & cafe',
    body: ["Unfortunately, I wasn't paid in ice cream."],
    platform: 'Web',
    stack: 'HTML, CSS, JavaScript, jQuery',
    reel: [img('dumau_01', 2686, 1400), img('dumau_02', 2690, 1398)]
  },
  {
    slug: 'kinema',
    title: 'Kinema Studio',
    year: '2012 – 2014',
    group: 'old',
    piece: 'J',
    summary: 'Graphic design, web, photography, shooting and editing video',
    body: [
      'A creative collective that was born from the idea of combining the areas of expertise and interests of each member, to have fun while working on mixed media projects.'
    ],
    platform: 'Web',
    stack: 'HTML, CSS, jQuery',
    reel: [img('kinema_01', 2847, 1555), img('kinema_02', 2849, 1540)]
  }
]

export const intro = [
  'I design and develop custom web apps with a focus on user experience, mobile compatibility, performance optimization, and accessibility. I prioritize clean and reusable code.',
  'My work involves collaborating with clients and professionals worldwide. This global outlook has enriched my problem-solving skills and allowed me to create secure, innovative, and inclusive solutions for various projects.',
  'In recent years, my interest in cybersecurity has grown, which expanded further following the successful completion of the Google Cybersecurity Professional Certificate. I continuously expand my technical toolkit, currently exploring cloud infrastructure (AWS, Azure), containerization (Docker, Kubernetes), and AI & machine learning frameworks (TensorFlow).',
  'I am available for exciting projects of any size and complexity, whether you want to create a website, launch a brand, or improve your web app. Please feel free to contact me with your ideas.'
]

export const stack = {
  main: 'TypeScript, JavaScript, Angular, React, Java, Python, SQL, Node, RxJS, HTML, CSS, Sass, Tailwind, Material, jQuery, Bootstrap, Git, JSON, REST APIs',
  also: 'React Native, Spring Boot, Tealium, Adobe Test & Target, Blue Triangle, Freemarker, .NET, Razor, and CMSs like WordPress, Hybris, Adobe Experience Manager and Sitecore'
}

export const links = [
  { label: 'GitHub', handle: '@CarlosGorrin', href: 'https://github.com/CarlosGorrin' },
  { label: 'LinkedIn', handle: '@carlosgorrin', href: 'https://www.linkedin.com/in/carlosgorrin/' }
]

export const chapters = [
  { title: 'Caracas', text: 'Born in Caracas, Venezuela.' },
  { title: 'Ink', text: 'Began my career doing graphic and editorial design work.' },
  { title: 'Degrees', text: "Completed a Bachelor's Degree in Graphic Design and Business Administration." },
  { title: 'Buenos Aires', text: 'Moved to Buenos Aires, Argentina to attend Film School.' },
  { title: 'Kinema', text: 'Founded Kinema Studio, focusing on graphic design, web, photography, shooting, and editing video.' },
  { title: 'Cool Roboten', text: 'Started Cool Roboten, specializing in creating custom websites for a diverse clientele.' },
  { title: 'Wunderman', text: 'Joined Wunderman to develop sites for Ford and Lincoln in the USA and Canada.' },
  { title: 'Lenovo', text: "Contributed to Lenovo's USA & Canada e-commerce operations." },
  { title: 'DPO', text: 'Engaged in the DPO Project at Asap, a marketplace for natural resources.' },
  { title: 'Security', text: 'Earned the Google Cybersecurity Professional Certificate.' },
  {
    title: 'Banco Hipotecario',
    text: 'Currently at Banco Hipotecario (Mortgage Bank), leading and mentoring teams on various projects and features for Homebanking, with a focus on personal investments.'
  }
]

export const interests = [
  { label: 'Tech' },
  { label: 'Cybersecurity' },
  { label: 'Photography', href: 'https://www.flickr.com/photos/cgorrin/albums' },
  { label: 'Film' },
  { label: 'Music' },
  { label: 'Art' },
  { label: 'Graphic Design', href: 'https://www.deviantart.com/usingtheforce/gallery' },
  { label: 'Tattoos' },
  { label: 'Watches' },
  { label: 'MMA' },
  { label: 'Formula 1' }
]
