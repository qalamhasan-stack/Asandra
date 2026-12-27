export const chapters = [
  [
    'Dr. Asandra',
    '/dr-asandra',
    [
      ['About Dr. Asandra', '/dr-asandra'],
      ['The care team', '/care-team'],
      ['Our approach', '/approach'],
    ],
  ],
  [
    'Women',
    '/women',
    [
      ['Perimenopause', '/women-perimenopause'],
      ['Menopause', '/women-menopause'],
      ['Symptoms', '/women-symptoms'],
      ['BHRT', '/women-bhrt'],
      ['Testosterone for women', '/women-testosterone'],
    ],
  ],
  [
    'Men',
    '/men',
    [
      ['Andropause', '/men-andropause'],
      ['Low testosterone', '/men-low-testosterone'],
      ['TRT', '/men-trt'],
      ['Symptoms', '/men-symptoms'],
    ],
  ],
  [
    'Longevity',
    '/longevity',
    [
      ['Advanced diagnostics', '/longevity-diagnostics'],
      ['Peptide therapy', '/peptides'],
      ['Sermorelin', '/peptides-sermorelin'],
      ['GLP-1 weight loss', '/peptides-glp-1'],
    ],
  ],
  [
    'Journal',
    '/journal',
    [
      ['The Evidence', '/journal#evidence'],
      ['Articles', '/journal#articles'],
      ['Videos and talks', '/videos'],
      ['Patient stories', '/journal#stories'],
    ],
  ],
  [
    'Visit',
    '/request',
    [
      ['How it works', '/how-it-works'],
      ['Locations', '/locations'],
      ['Press', '/dr-asandra#press'],
      ['Contact', '/request'],
    ],
  ],
] as const

// The full-screen menu has its own chapter order and includes overview links.
const [doctor, women, men, longevity, journal] = chapters
export const menuChapters = [
  {
    number: 'I',
    title: doctor[0],
    lead: 'The physician behind the standard.',
    links: [...doctor[2], ['Locations', '/locations']],
  },
  {
    number: 'II',
    title: women[0],
    lead: 'You’re not imagining it.',
    links: [["Women's health", women[1]], ...women[2]],
  },
  {
    number: 'III',
    title: men[0],
    lead: 'Not quite yourself lately?',
    links: [["Men's health", men[1]], ...men[2]],
  },
  {
    number: 'IV',
    title: longevity[0],
    lead: 'More good years.',
    links: [['Longevity medicine', longevity[1]], ...longevity[2]],
  },
  {
    number: 'V',
    title: 'How It Works',
    lead: 'Six steps. No surprises.',
    links: [
      ['How it works', '/how-it-works'],
      ['Request a consultation', '/request'],
    ],
  },
  {
    number: 'VI',
    title: journal[0],
    lead: 'Written by Dr. Asandra, for his patients.',
    links: [
      ['Articles', journal[1]],
      ['Videos and talks', '/videos'],
    ],
  },
] as const
