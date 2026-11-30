/**
 * All marketing copy lives here so it can be edited (or localised) without touching components.
 * Brand copy for the presentation.
 */
export const SITE = {
  brand: 'Bhutan Design',
  product: '01',
  email: 'thinleynorbu610@gmail.com',
  nav: [
    { id: 'anatomy', label: 'Anatomy' },
    { id: 'assembly', label: 'Assembly' },
    { id: 'intelligence', label: 'Intelligence' },
    { id: 'engineering', label: 'Engineering' },
    { id: 'contact', label: 'Contact' },
  ],
  hero: {
    eyebrow: 'Humanoid platform',
    headline: ['Engineered', 'for the', 'future.'],
    sub: 'Where intelligence meets engineering. Discover the next generation of intelligent machines.',
  },
  anatomy: {
    eyebrow: 'The Anatomy',
    title: 'Every part earns its place.',
    sub: 'More than seventy components, each one designed to be strong, serviceable and quiet. Taken apart, the machine explains itself.',
  },
  assembly: {
    eyebrow: 'The Assembly',
    finalTitle: 'Built part by part.',
    finalLine: 'Systems online.',
  },
  intelligence: {
    eyebrow: 'Intelligence',
    title: ['It doesn’t just move.', 'It understands.'],
    sub: 'It closes the loop between what it senses, what it decides and what it does, continuously and on the machine itself.',
    items: [
      { k: 'Perceive', t: 'Depth, heat and motion fused into one live model of the room, in every light.' },
      { k: 'Reason', t: 'An onboard planner turns plain-language goals into safe, ordered steps.' },
      { k: 'Act', t: 'Compliant, precise hands and legs that adapt to the object, the floor and the person.' },
    ],
    stats: [
      { v: '< 12 ms', l: 'Sensor to motor' },
      { v: '360°', l: 'Spatial awareness' },
      { v: '100%', l: 'Runs onboard' },
    ],
  },
  engineering: {
    eyebrow: 'Engineering details',
    title: 'Precision you can feel.',
    sub: 'Materials, sensors and mechanisms chosen for strength, repairability and a very long life.',
    groups: [
      {
        k: 'Structure',
        rows: [
          ['Endoskeleton', 'Machined 7075 aluminium'],
          ['Armour', 'Al-Mg alloy, 1.6 mm, brushed'],
          ['Bearings', 'Graphite-filled PEEK, chrome axles'],
          ['Height / mass', '1.76 m / 64 kg'],
        ],
      },
      {
        k: 'Actuation',
        rows: [
          ['Degrees of freedom', '38 body, 16 per hand'],
          ['Drive', 'Quasi-direct, 280 N·m peak (hip)'],
          ['Knees', 'Roller-screw linear actuators'],
          ['Power', '2.4 kWh hot-swap pack'],
        ],
      },
      {
        k: 'Sensing',
        rows: [
          ['Vision', 'Stereo + LiDAR + thermal'],
          ['Touch', 'Fingertip force, 6-axis feet'],
          ['Balance', 'Dual redundant 1 kHz IMU'],
          ['Compute', '500 TOPS, fully onboard'],
        ],
      },
    ],
    note: 'This is a concept product. All specifications are illustrative.',
  },
  final: {
    eyebrow: '01',
    headline: ['The future is', 'already standing.'],
    sub: 'Early access opens soon. Tell us what you would build with it.',
    cta: 'Request early access',
    replay: 'Watch it build again',
  },
  contact: {
    eyebrow: 'Contact',
    title: ['Let’s build', 'something together.'],
    sub: 'Questions, collaboration or early access — send a message and I’ll get back to you.',
    send: 'Send message',
  },
  credit: {
    name: 'Thinley Norbu',
    role: 'Student, Gyalpozhing College of Information Technology',
    short: 'GCIT',
    /** other teams and projects, shown in the footer (logo sits above each) */
    work: [
      { name: 'Lop-Rig', role: 'Backend Developer', logo: '/logo-loprig.png', w: 447, h: 128 },
      { name: 'Nexora', role: 'Nexora Team member', logo: '/logo-nexora.png', w: 234, h: 160 },
    ],
  },
  footer: {
    tagline: 'A scroll-driven 3D concept, assembled and rendered live in your browser.',
  },
} as const
