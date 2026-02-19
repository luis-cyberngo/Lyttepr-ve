import type { Question, Level } from './types'

// ─── Seeded pseudo-random (mulberry32) ──────────────────────────────────────
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pickRandom<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)]
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ─── Topic bank ─────────────────────────────────────────────────────────────
const TOPICS = [
  'transport',
  'jobb',
  'skole_barnehage',
  'lege_helse',
  'butikk_tilbud',
  'bolig_leie',
  'vær',
  'avtaler',
  'fritid',
  'offentlige_tjenester',
  'reise',
  'familie',
  'beskjed_sms',
  'kort_dialog',
] as const

type Topic = (typeof TOPICS)[number]

// ─── A2 template bank ────────────────────────────────────────────────────────
interface Template {
  topic: Topic
  build: (rng: () => number) => {
    spørsmål: string
    lyttetekst: string
    correct: string
    distractors: [string, string, string]
  }
}

const NAMES_FEMALE = ['Anna', 'Maria', 'Ingrid', 'Sofie', 'Kari', 'Hanne', 'Lena', 'Marte']
const NAMES_MALE = ['Erik', 'Lars', 'Ole', 'Petter', 'Jonas', 'Henrik', 'Magnus', 'Tor']
const NAMES_ALL = [...NAMES_FEMALE, ...NAMES_MALE]

const DAYS = ['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag']
// month names reserved for future templates
// const MONTHS = ['januar','februar','mars','april','mai','juni','juli','august','september','oktober','november','desember']
const TRANSPORT = ['buss', 'trikk', 'tog', 'T-bane', 'ferje']
const STORES = ['REMA 1000', 'Kiwi', 'Meny', 'Spar', 'Coop Extra']
const CITIES = ['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Tromsø']

function hour(rng: () => number, start = 7, end = 20) {
  return Math.floor(rng() * (end - start) + start)
}
function minute(rng: () => number) {
  const mins = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]
  return pickRandom(mins, rng)
}
function timeStr(h: number, m: number) {
  return `${h < 10 ? '0' + h : h}:${m < 10 ? '0' + m : m}`
}
function addMinutes(h: number, m: number, add: number) {
  const total = h * 60 + m + add
  return { h: Math.floor(total / 60) % 24, m: total % 60 }
}

// ─── A2 Templates ───────────────────────────────────────────────────────────
const A2_TEMPLATES: Template[] = [
  // 1 – transport: which bus?
  {
    topic: 'transport',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const busNr = [11, 12, 17, 20, 21, 31, 37, 41, 46]
      const correct = String(pickRandom(busNr, rng))
      const wrong = shuffle(busNr.map(String).filter((b) => b !== correct), rng).slice(0, 3) as [string, string, string]
      const h = hour(rng); const m = minute(rng)
      return {
        spørsmål: `Hvilken buss tar ${name}?`,
        lyttetekst: `${name} sier: "Jeg tar buss nummer ${correct} til sentrum klokken ${timeStr(h, m)}."`,
        correct: `Buss ${correct}`,
        distractors: wrong.map((w) => `Buss ${w}`) as [string, string, string],
      }
    },
  },
  // 2 – transport: departure time
  {
    topic: 'transport',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const transp = pickRandom(TRANSPORT, rng)
      const h = hour(rng); const m = minute(rng)
      const t1 = timeStr(h, m)
      const offsets = [10, 15, 20, 30]
      const wrongs = shuffle(offsets, rng).slice(0, 3).map((o) => {
        const r = addMinutes(h, m, o); return timeStr(r.h, r.m)
      }) as [string, string, string]
      return {
        spørsmål: `Når går ${transp}en?`,
        lyttetekst: `"${transp}en går klokken ${t1}," sier ${name}.`,
        correct: t1,
        distractors: wrongs,
      }
    },
  },
  // 3 – jobb: start time
  {
    topic: 'jobb',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const h = hour(rng, 7, 10); const m = pickRandom([0, 30], rng)
      const t = timeStr(h, m)
      const wrongs = [15, 30, 60].map((o) => {
        const r = addMinutes(h, m, o); return timeStr(r.h, r.m)
      }) as [string, string, string]
      return {
        spørsmål: `Når begynner ${name} på jobb?`,
        lyttetekst: `${name} sier: "Jeg begynner på jobb klokken ${t} i morgen."`,
        correct: t,
        distractors: wrongs,
      }
    },
  },
  // 4 – jobb: what day off
  {
    topic: 'jobb',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const day = pickRandom(DAYS, rng)
      const others = shuffle(DAYS.filter((d) => d !== day), rng).slice(0, 3) as [string, string, string]
      return {
        spørsmål: `Hvilken dag har ${name} fri?`,
        lyttetekst: `${name} sier: "Jeg har fri på ${day}."`,
        correct: day.charAt(0).toUpperCase() + day.slice(1),
        distractors: others.map((d) => d.charAt(0).toUpperCase() + d.slice(1)) as [string, string, string],
      }
    },
  },
  // 5 – skole_barnehage: pickup time
  {
    topic: 'skole_barnehage',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const h = hour(rng, 14, 17); const m = pickRandom([0, 15, 30, 45], rng)
      const t = timeStr(h, m)
      const wrongs = [15, 30, 45].map((o) => {
        const r = addMinutes(h, m, o); return timeStr(r.h, r.m)
      }) as [string, string, string]
      return {
        spørsmål: `Når henter ${name} barnet fra barnehagen?`,
        lyttetekst: `${name} sier: "Jeg henter barnet fra barnehagen klokken ${t}."`,
        correct: t,
        distractors: wrongs,
      }
    },
  },
  // 6 – lege_helse: appointment day
  {
    topic: 'lege_helse',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const day = pickRandom(DAYS, rng)
      const others = shuffle(DAYS.filter((d) => d !== day), rng).slice(0, 3) as [string, string, string]
      return {
        spørsmål: `Hvilken dag er ${name}s legetime?`,
        lyttetekst: `"Hei, ${name}. Du har time hos legen på ${day} klokken halv tre."`,
        correct: day.charAt(0).toUpperCase() + day.slice(1),
        distractors: others.map((d) => d.charAt(0).toUpperCase() + d.slice(1)) as [string, string, string],
      }
    },
  },
  // 7 – lege_helse: appointment time
  {
    topic: 'lege_helse',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const h = hour(rng, 9, 15); const m = pickRandom([0, 15, 30, 45], rng)
      const t = timeStr(h, m)
      const wrongs = [30, 60, 90].map((o) => {
        const r = addMinutes(h, m, o); return timeStr(r.h, r.m)
      }) as [string, string, string]
      return {
        spørsmål: `Hva er klokkeslettet for ${name}s legetime?`,
        lyttetekst: `Resepsjonisten sier: "Din time er klokken ${t}, ${name}."`,
        correct: t,
        distractors: wrongs,
      }
    },
  },
  // 8 – butikk_tilbud: price
  {
    topic: 'butikk_tilbud',
    build: (rng) => {
      const store = pickRandom(STORES, rng)
      const item = pickRandom(['melk', 'brød', 'ost', 'epler', 'kaffe'], rng)
      const price = Math.floor(rng() * 30 + 10)
      const wrongs = [price + 5, price - 3, price + 10].filter((p) => p > 0) as [number, number, number]
      return {
        spørsmål: `Hva koster ${item} på ${store} i dag?`,
        lyttetekst: `"God dag! I dag er ${item} på tilbud på ${store} for bare ${price} kroner!"`,
        correct: `${price} kr`,
        distractors: wrongs.map((p) => `${p} kr`) as [string, string, string],
      }
    },
  },
  // 9 – butikk_tilbud: opening hours
  {
    topic: 'butikk_tilbud',
    build: (rng) => {
      const store = pickRandom(STORES, rng)
      const closeH = pickRandom([20, 21, 22, 23], rng)
      const wrongs = [closeH - 1, closeH + 1, closeH - 2].map((h) => `${h}:00`) as [string, string, string]
      return {
        spørsmål: `Når stenger ${store}?`,
        lyttetekst: `"${store} er åpen fra ni om morgenen til klokken ${closeH} om kvelden."`,
        correct: `${closeH}:00`,
        distractors: wrongs,
      }
    },
  },
  // 10 – bolig_leie: rent
  {
    topic: 'bolig_leie',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const rent = Math.floor(rng() * 5 + 8) * 1000
      const wrongs = [rent + 500, rent - 500, rent + 1000]
      return {
        spørsmål: `Hvor mye betaler ${name} i husleie?`,
        lyttetekst: `${name} sier: "Jeg betaler ${rent} kroner i måneden i husleie."`,
        correct: `${rent} kr`,
        distractors: wrongs.map((p) => `${p} kr`) as [string, string, string],
      }
    },
  },
  // 11 – vær: what weather
  {
    topic: 'vær',
    build: (rng) => {
      const weather = pickRandom(['regn', 'sol', 'snø', 'skyer', 'vind', 'tåke'], rng)
      const city = pickRandom(CITIES, rng)
      const others = ['regn', 'sol', 'snø', 'skyer', 'vind', 'tåke'].filter((w) => w !== weather)
      const wrong3 = shuffle(others, rng).slice(0, 3) as [string, string, string]
      return {
        spørsmål: `Hva er været i ${city} i dag?`,
        lyttetekst: `"Værmeldingen for ${city}: I dag blir det ${weather} og temperaturer rundt ti grader."`,
        correct: weather.charAt(0).toUpperCase() + weather.slice(1),
        distractors: wrong3.map((w) => w.charAt(0).toUpperCase() + w.slice(1)) as [string, string, string],
      }
    },
  },
  // 12 – avtaler: meeting time
  {
    topic: 'avtaler',
    build: (rng) => {
      const [n1, n2] = shuffle([...NAMES_ALL], rng).slice(0, 2)
      const h = hour(rng, 10, 18); const m = pickRandom([0, 15, 30], rng)
      const t = timeStr(h, m)
      const wrongs = [30, 60, 90].map((o) => {
        const r = addMinutes(h, m, o); return timeStr(r.h, r.m)
      }) as [string, string, string]
      return {
        spørsmål: `Når skal ${n1} og ${n2} møtes?`,
        lyttetekst: `${n1} sier: "Hei ${n2}, kan vi møtes klokken ${t}?" ${n2} svarer: "Ja, det passer bra!"`,
        correct: t,
        distractors: wrongs,
      }
    },
  },
  // 13 – fritid: activity
  {
    topic: 'fritid',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const activities = ['svømming', 'fotball', 'yoga', 'løping', 'dans', 'skiing', 'sykling', 'klatring']
      const act = pickRandom(activities, rng)
      const others = shuffle(activities.filter((a) => a !== act), rng).slice(0, 3) as [string, string, string]
      return {
        spørsmål: `Hva driver ${name} med på fritiden?`,
        lyttetekst: `${name} forteller: "På fritiden driver jeg med ${act}. Jeg trener tre ganger i uken."`,
        correct: act.charAt(0).toUpperCase() + act.slice(1),
        distractors: others.map((a) => a.charAt(0).toUpperCase() + a.slice(1)) as [string, string, string],
      }
    },
  },
  // 14 – beskjed_sms: reason
  {
    topic: 'beskjed_sms',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const reason = pickRandom(['syk', 'på reise', 'på jobb', 'hjemme med barn'], rng)
      const others = ['syk', 'på reise', 'på jobb', 'hjemme med barn'].filter((r) => r !== reason)
      const wrong3 = shuffle(others, rng).slice(0, 3) as [string, string, string]
      return {
        spørsmål: `Hvorfor kan ikke ${name} komme?`,
        lyttetekst: `SMS fra ${name}: "Hei! Jeg kan dessverre ikke komme i dag. Jeg er ${reason}."`,
        correct: reason.charAt(0).toUpperCase() + reason.slice(1),
        distractors: wrong3.map((r) => r.charAt(0).toUpperCase() + r.slice(1)) as [string, string, string],
      }
    },
  },
  // 15 – familie: number of children
  {
    topic: 'familie',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const n = Math.floor(rng() * 4 + 1)
      const numbers = ['ett', 'to', 'tre', 'fire', 'fem'].filter((_, i) => i + 1 !== n)
      const wrong3 = shuffle(numbers, rng).slice(0, 3) as [string, string, string]
      const nStr = ['ett', 'to', 'tre', 'fire', 'fem'][n - 1]
      return {
        spørsmål: `Hvor mange barn har ${name}?`,
        lyttetekst: `${name} sier: "Jeg har ${nStr} barn. Det eldste er seks år gammelt."`,
        correct: nStr.charAt(0).toUpperCase() + nStr.slice(1),
        distractors: wrong3.map((w) => w.charAt(0).toUpperCase() + w.slice(1)) as [string, string, string],
      }
    },
  },
  // 16 – reise: destination
  {
    topic: 'reise',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const city = pickRandom(CITIES, rng)
      const others = shuffle(CITIES.filter((c) => c !== city), rng).slice(0, 3) as [string, string, string]
      return {
        spørsmål: `Hvor skal ${name} reise?`,
        lyttetekst: `${name} forteller: "I helgen skal jeg reise til ${city} for å besøke familien."`,
        correct: city,
        distractors: others,
      }
    },
  },
  // 17 – offentlige_tjenester: opening hours
  {
    topic: 'offentlige_tjenester',
    build: (rng) => {
      const service = pickRandom(['biblioteket', 'Nav-kontoret', 'kommunehuset', 'skattekontoret'], rng)
      const openH = pickRandom([8, 9, 10], rng)
      const closeH = pickRandom([15, 16, 17, 18], rng)
      const wrongs = [
        `${openH}–${closeH - 1}`,
        `${openH + 1}–${closeH}`,
        `${openH}–${closeH + 1}`,
      ] as [string, string, string]
      return {
        spørsmål: `Når er ${service} åpent?`,
        lyttetekst: `"${service.charAt(0).toUpperCase() + service.slice(1)} er åpent fra klokken ${openH} til ${closeH}, mandag til fredag."`,
        correct: `${openH}–${closeH}`,
        distractors: wrongs,
      }
    },
  },
  // 18 – kort_dialog: where to meet
  {
    topic: 'kort_dialog',
    build: (rng) => {
      const [n1, n2] = shuffle([...NAMES_ALL], rng).slice(0, 2)
      const places = ['kafeen', 'biblioteket', 'parken', 'stasjonen', 'butikken', 'jobben']
      const place = pickRandom(places, rng)
      const others = shuffle(places.filter((p) => p !== place), rng).slice(0, 3) as [string, string, string]
      return {
        spørsmål: `Hvor skal ${n1} og ${n2} møtes?`,
        lyttetekst: `${n1}: "Hei ${n2}, vi møtes ved ${place}, ikke sant?" ${n2}: "Ja, det er greit."`,
        correct: place.charAt(0).toUpperCase() + place.slice(1),
        distractors: others.map((p) => p.charAt(0).toUpperCase() + p.slice(1)) as [string, string, string],
      }
    },
  },
]

// ─── B1 Templates ────────────────────────────────────────────────────────────
const B1_TEMPLATES: Template[] = [
  // 1 – jobb: hensikt/plan
  {
    topic: 'jobb',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const plans = [
        { action: 'søke om foreldrepermisjon', reason: 'for å være hjemme med det nye barnet' },
        { action: 'ta et kurs i Excel', reason: 'for å bli bedre på rapportering' },
        { action: 'bytte jobb', reason: 'fordi hun vil ha nye utfordringer' },
        { action: 'jobbe overtid neste uke', reason: 'fordi det er en viktig frist' },
        { action: 'snakke med sjefen', reason: 'om lønn og arbeidsforhold' },
      ]
      const plan = pickRandom(plans, rng)
      const correctAns = plan.reason.replace('for å', 'For å').replace('fordi', 'Fordi')
      const wrongs = plans.filter((p) => p !== plan).slice(0, 3).map((p) =>
        p.reason.charAt(0).toUpperCase() + p.reason.slice(1)
      ) as [string, string, string]
      return {
        spørsmål: `Hvorfor vil ${name} ${plan.action}?`,
        lyttetekst: `${name} forklarer: "Jeg planlegger å ${plan.action} ${plan.reason}. Det er viktig for meg akkurat nå."`,
        correct: correctAns.charAt(0).toUpperCase() + correctAns.slice(1),
        distractors: wrongs,
      }
    },
  },
  // 2 – bolig_leie: complaint / årsak
  {
    topic: 'bolig_leie',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const issues = [
        { problem: 'varmen ikke fungerer', complaint: 'det er kaldt i leiligheten' },
        { problem: 'taket lekker', complaint: 'det er fuktighet på veggen' },
        { problem: 'støy fra naboene', complaint: 'hun ikke klarer å sove' },
        { problem: 'heisen er i stykker', complaint: 'det er vanskelig å bære handleposer' },
      ]
      const issue = pickRandom(issues, rng)
      const others = issues.filter((i) => i !== issue).slice(0, 3)
      return {
        spørsmål: `Hva er ${name}s problem med leiligheten?`,
        lyttetekst: `${name} ringer utleier: "Hei, jeg ringer fordi ${issue.complaint}. Det ser ut til at ${issue.problem}. Kan du reparere det snart?"`,
        correct: issue.problem.charAt(0).toUpperCase() + issue.problem.slice(1),
        distractors: others.map((o) => o.problem.charAt(0).toUpperCase() + o.problem.slice(1)) as [string, string, string],
      }
    },
  },
  // 3 – lege_helse: årsak til time
  {
    topic: 'lege_helse',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const reasons = [
        { reason: 'vondt i ryggen', extra: 'etter at han løftet noe tungt' },
        { reason: 'hoste og feber', extra: 'i over en uke' },
        { reason: 'allergi', extra: 'som blir verre hvert år' },
        { reason: 'søvnproblemer', extra: 'som påvirker arbeidet hans' },
        { reason: 'stresshodepine', extra: 'nesten hver dag' },
      ]
      const r = pickRandom(reasons, rng)
      const others = reasons.filter((x) => x !== r).slice(0, 3)
      return {
        spørsmål: `Hva plager ${name}?`,
        lyttetekst: `${name} snakker med legen: "Jeg har hatt ${r.reason} ${r.extra}. Det begynner å påvirke hverdagen min, og jeg lurer på hva jeg bør gjøre."`,
        correct: r.reason.charAt(0).toUpperCase() + r.reason.slice(1),
        distractors: others.map((o) => o.reason.charAt(0).toUpperCase() + o.reason.slice(1)) as [string, string, string],
      }
    },
  },
  // 4 – skole_barnehage: årsak/plan
  {
    topic: 'skole_barnehage',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const situations = [
        { topic_desc: 'bytte barnehage', reason: 'fordi den nye er nærmere jobben' },
        { topic_desc: 'søke om ekstra norskundervisning', reason: 'fordi barnet sliter med språket' },
        { topic_desc: 'melde barnet på SFO', reason: 'fordi begge foreldrene jobber fulltid' },
        { topic_desc: 'ta barnet ut av skolen tre dager', reason: 'på grunn av en familiereise' },
      ]
      const s = pickRandom(situations, rng)
      const others = situations.filter((x) => x !== s).slice(0, 3)
      return {
        spørsmål: `Hvorfor vil ${name} ${s.topic_desc}?`,
        lyttetekst: `${name} snakker med kontaktlæreren: "Jeg ønsker å ${s.topic_desc} ${s.reason}. Er det noe spesielt jeg må gjøre?"`,
        correct: s.reason.charAt(0).toUpperCase() + s.reason.slice(1),
        distractors: others.map((o) => o.reason.charAt(0).toUpperCase() + o.reason.slice(1)) as [string, string, string],
      }
    },
  },
  // 5 – transport: plan/årsak forsinkelse
  {
    topic: 'transport',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const reasons = [
        'togstreik på grunn av teknisk feil',
        'veiene er glatte etter snøfall',
        'en ulykke blokkerer motorveien',
        'kartet viste feil avgang',
        'bussen var full og kjørte forbi',
      ]
      const correct = pickRandom(reasons, rng)
      const others = shuffle(reasons.filter((r) => r !== correct), rng).slice(0, 3) as [string, string, string]
      return {
        spørsmål: `Hvorfor er ${name} forsinket?`,
        lyttetekst: `${name} ringer kollegaen: "Hei, jeg kommer litt sent fordi det er ${correct}. Jeg prøver å finne en alternativ rute nå."`,
        correct: correct.charAt(0).toUpperCase() + correct.slice(1),
        distractors: others.map((r) => r.charAt(0).toUpperCase() + r.slice(1)) as [string, string, string],
      }
    },
  },
  // 6 – fritid: hensikt
  {
    topic: 'fritid',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const activities = [
        { activity: 'melde seg på et kurs i norsk kokekunst', goal: 'lære mer om norsk matkultur' },
        { activity: 'trene mer regelmessig', goal: 'forbedre helsen sin' },
        { activity: 'starte en lesegruppe', goal: 'møte nye mennesker og lese norske bøker' },
        { activity: 'begynne å frivilliggjøre i en veldighetsorganisasjon', goal: 'bidra til lokalsamfunnet' },
        { activity: 'ta et kurs i fotografering', goal: 'lære et nytt kreativt fag' },
      ]
      const a = pickRandom(activities, rng)
      const others = activities.filter((x) => x !== a).slice(0, 3)
      return {
        spørsmål: `Hva er ${name}s mål med aktiviteten?`,
        lyttetekst: `${name} forteller vennen sin: "Jeg har bestemt meg for å ${a.activity}. Jeg vil gjerne ${a.goal}, og dette virker som en fin mulighet."`,
        correct: a.goal.charAt(0).toUpperCase() + a.goal.slice(1),
        distractors: others.map((o) => o.goal.charAt(0).toUpperCase() + o.goal.slice(1)) as [string, string, string],
      }
    },
  },
  // 7 – offentlige_tjenester: procedure/krav
  {
    topic: 'offentlige_tjenester',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const services = [
        {
          service: 'fornye oppholdstillatelse',
          requirement: 'levere søknaden tre måneder før den utløper',
          wrongs: ['betale en avgift på Nav', 'møte opp uten avtale', 'sende en e-post til politiet'],
        },
        {
          service: 'få frikortet',
          requirement: 'ha betalt over 3 490 kroner i egenandeler',
          wrongs: ['søke hos fastlegen sin', 'vente til neste år', 'registrere seg på helsenorge.no'],
        },
        {
          service: 'registrere seg som arbeidssøker på Nav',
          requirement: 'gjøre det digitalt på nav.no',
          wrongs: ['møte opp personlig', 'ringe Nav direkte', 'sende brev med CV'],
        },
      ]
      const s = pickRandom(services, rng)
      return {
        spørsmål: `Hva må ${name} gjøre for å ${s.service}?`,
        lyttetekst: `Veileder sier: "For å ${s.service}, må du ${s.requirement}. Husk å ha med gyldig legitimasjon."`,
        correct: s.requirement.charAt(0).toUpperCase() + s.requirement.slice(1),
        distractors: s.wrongs as [string, string, string],
      }
    },
  },
  // 8 – reise: hensikt
  {
    topic: 'reise',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const trips = [
        { dest: 'Bergen', purpose: 'delta på en konferanse om bærekraftig energi' },
        { dest: 'Tromsø', purpose: 'se nordlyset og ta ferie med familien' },
        { dest: 'Stavanger', purpose: 'besøke en gammel venn fra studietiden' },
        { dest: 'Trondheim', purpose: 'gå på et kurs i prosjektledelse' },
        { dest: 'Oslo', purpose: 'ha et jobbintervju hos en ny arbeidsgiver' },
      ]
      const trip = pickRandom(trips, rng)
      const others = trips.filter((t) => t !== trip).slice(0, 3)
      return {
        spørsmål: `Hva er formålet med ${name}s tur til ${trip.dest}?`,
        lyttetekst: `${name} forteller: "Neste uke reiser jeg til ${trip.dest} for å ${trip.purpose}. Jeg gleder meg veldig."`,
        correct: trip.purpose.charAt(0).toUpperCase() + trip.purpose.slice(1),
        distractors: others.map((o) => o.purpose.charAt(0).toUpperCase() + o.purpose.slice(1)) as [string, string, string],
      }
    },
  },
  // 9 – butikk_tilbud: complaint / hensikt
  {
    topic: 'butikk_tilbud',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const complaints = [
        { item: 'jakken', problem: 'en defekt glidelås', solution: 'bytte varen om til en ny' },
        { item: 'TV-en', problem: 'sprekker i skjermen', solution: 'få pengene tilbake' },
        { item: 'skoene', problem: 'feil størrelse', solution: 'bytte til riktig størrelse' },
        { item: 'mobiltelefonen', problem: 'batteriet lader ikke', solution: 'reparere den under garanti' },
      ]
      const c = pickRandom(complaints, rng)
      const others = complaints.filter((x) => x !== c).slice(0, 3)
      return {
        spørsmål: `Hva er ${name}s hensikt med å gå til butikken?`,
        lyttetekst: `${name} sier til ekspeditøren: "Jeg kjøpte ${c.item} her for to dager siden, men den har ${c.problem}. Jeg vil gjerne ${c.solution}."`,
        correct: `${c.solution.charAt(0).toUpperCase() + c.solution.slice(1)}`,
        distractors: others.map((o) => o.solution.charAt(0).toUpperCase() + o.solution.slice(1)) as [string, string, string],
      }
    },
  },
  // 10 – familie: årsak/plan
  {
    topic: 'familie',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const situations = [
        { plan: 'flytte til en større leilighet', reason: 'familien venter nytt barn og trenger mer plass' },
        { plan: 'sende barna på sommerskole', reason: 'de vil at barna skal lære norsk raskere' },
        { plan: 'hente foreldrene fra hjemlandet', reason: 'de vil bo nærmere familien i Norge' },
        { plan: 'ta permisjon fra jobben', reason: 'de vil tilbringe mer tid med barna' },
      ]
      const s = pickRandom(situations, rng)
      const others = situations.filter((x) => x !== s).slice(0, 3)
      return {
        spørsmål: `Hvorfor planlegger ${name} å ${s.plan}?`,
        lyttetekst: `${name} forklarer: "Vi har bestemt oss for å ${s.plan} fordi ${s.reason}. Det er den beste løsningen for oss nå."`,
        correct: s.reason.charAt(0).toUpperCase() + s.reason.slice(1),
        distractors: others.map((o) => o.reason.charAt(0).toUpperCase() + o.reason.slice(1)) as [string, string, string],
      }
    },
  },
  // 11 – avtaler: årsak endring
  {
    topic: 'avtaler',
    build: (rng) => {
      const [n1, n2] = shuffle([...NAMES_ALL], rng).slice(0, 2)
      const changes = [
        { from: 'mandag klokken 14', to: 'tirsdag klokken 10', reason: 'et uventet møte dukket opp' },
        { from: 'fredag ettermiddag', to: 'torsdag morgen', reason: 'barnet er syk og trenger tilsyn' },
        { from: 'klokken 12', to: 'klokken 15', reason: 'toget er forsinket' },
      ]
      const ch = pickRandom(changes, rng)
      const others = changes.filter((x) => x !== ch).slice(0, 2)
      const wrongExtra = 'det er feil adresse på invitasjonen'
      return {
        spørsmål: `Hvorfor vil ${n1} flytte møtet?`,
        lyttetekst: `${n1} ringer ${n2}: "Hei ${n2}, jeg ringer fordi ${ch.reason}. Kan vi flytte møtet fra ${ch.from} til ${ch.to}?"`,
        correct: ch.reason.charAt(0).toUpperCase() + ch.reason.slice(1),
        distractors: [
          ...others.map((o) => o.reason.charAt(0).toUpperCase() + o.reason.slice(1)),
          wrongExtra.charAt(0).toUpperCase() + wrongExtra.slice(1),
        ] as [string, string, string],
      }
    },
  },
  // 12 – beskjed_sms: innhold
  {
    topic: 'beskjed_sms',
    build: (rng) => {
      const name = pickRandom(NAMES_ALL, rng)
      const messages = [
        {
          situation: 'ikke kan hente barna',
          main_info: 'naboen henter barna i dag',
          wrongs: ['barna er hos legen', 'skolen er stengt', 'barna er hos besteforeldrene'],
        },
        {
          situation: 'en viktig pakke ankommer',
          main_info: 'pakken ligger hos naboen i etasje to',
          wrongs: ['pakken er på postkontoret', 'pakken ble returnert til avsender', 'de forsøkte å levere to ganger'],
        },
        {
          situation: 'handlelisten skal oppdateres',
          main_info: 'de mangler melk og egg',
          wrongs: ['de trenger bare brød', 'butikken er stengt', 'bestillingen er allerede lagt inn'],
        },
      ]
      const msg = pickRandom(messages, rng)
      return {
        spørsmål: `Hva er den viktigste informasjonen i meldingen til ${name}?`,
        lyttetekst: `Textmelding: "Hei ${name}! ${msg.situation.charAt(0).toUpperCase() + msg.situation.slice(1)}. ${msg.main_info.charAt(0).toUpperCase() + msg.main_info.slice(1)}. Ta kontakt hvis du lurer på noe."`,
        correct: msg.main_info.charAt(0).toUpperCase() + msg.main_info.slice(1),
        distractors: msg.wrongs as [string, string, string],
      }
    },
  },
]

// ─── Generator ───────────────────────────────────────────────────────────────
export function generateQuestions(level: Level, seed: number): Question[] {
  const rng = mulberry32(seed)
  const templates = level === 'A2' ? A2_TEMPLATES : B1_TEMPLATES
  const totalNeeded = 10

  // Ensure at least 6 different topics in 10 questions
  // Strategy: pick 6 unique topics, then fill remaining 4 from all
  const availableTopics = [...new Set(templates.map((t) => t.topic))]
  const shuffledTopics = shuffle(availableTopics, rng)
  const selectedTopics = shuffledTopics.slice(0, Math.min(6, shuffledTopics.length))

  // Pick one template per selected topic
  const selectedTemplates: Template[] = selectedTopics.map((topic) => {
    const matching = templates.filter((t) => t.topic === topic)
    return pickRandom(matching, rng)
  })

  // Fill remaining slots without consecutive same topic
  const remaining = totalNeeded - selectedTemplates.length
  const extraTemplates: Template[] = []
  for (let i = 0; i < remaining; i++) {
    const lastTopic = (extraTemplates.length > 0
      ? extraTemplates[extraTemplates.length - 1]
      : selectedTemplates[selectedTemplates.length - 1]
    ).topic
    const candidates = templates.filter((t) => t.topic !== lastTopic)
    extraTemplates.push(pickRandom(candidates, rng))
  }

  const allTemplates = shuffle([...selectedTemplates, ...extraTemplates], rng)

  // No consecutive same topic
  const reordered: Template[] = []
  const pool = [...allTemplates]
  for (let i = 0; i < pool.length; i++) {
    const lastTopic = reordered.length > 0 ? reordered[reordered.length - 1].topic : null
    const idx = pool.findIndex((t) => t.topic !== lastTopic)
    if (idx === -1) {
      reordered.push(...pool.splice(0))
    } else {
      reordered.push(...pool.splice(idx, 1))
    }
  }

  return reordered.slice(0, totalNeeded).map((tmpl, i) => {
    const built = tmpl.build(rng)
    // shuffle options but keep track of correct
    const rawOptions: Array<{ text: string; isCorrect: boolean }> = [
      { text: built.correct, isCorrect: true },
      { text: built.distractors[0], isCorrect: false },
      { text: built.distractors[1], isCorrect: false },
      { text: built.distractors[2], isCorrect: false },
    ]
    const shuffled = shuffle(rawOptions, rng)
    const correctIndex = shuffled.findIndex((o) => o.isCorrect) as 0 | 1 | 2 | 3

    return {
      id: i + 1,
      topic: tmpl.topic,
      spørsmål: built.spørsmål,
      lyttetekst: built.lyttetekst,
      options: shuffled.map((o) => o.text) as [string, string, string, string],
      correctIndex,
    }
  })
}

export { TOPICS as TOPICS_LIST }
