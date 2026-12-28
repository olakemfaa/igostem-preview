// The chat helper. It matches questions to the academy's own facts. It never guesses: no match means "ask the school".
import { SCHOOLS } from './data.js';
const PH = Object.fromEntries(Object.entries(SCHOOLS).map(([k, s]) => [k, s.phone])), at = k => `${SCHOOLS[k].name} is at ${SCHOOLS[k].street}, ${SCHOOLS[k].town}. The number is ${PH[k]}.`;
const NUMBERS = 'Show me the phone numbers', MAILTO = 'info@gostemacademy.com';
const A = {
  hours: ['All four schools are open Monday to Friday, 7:00 AM to 7:00 PM. The school day runs from 8:45 to 3:30, with care before and after.', ['Is there after care?', 'When are you closed?', 'Book a tour']],
  weekend: ['The schools are open Monday to Friday, so there’s no weekend care.', ['What are your hours?', 'Book a tour']],
  holidays: ['The days left on the 2026-27 calendar are January 1, January 18, February 15, March 26, May 31, June 18 and July 5. The schools also close at 1:00 PM on Thanksgiving Eve, December 24 and December 31.', ['What are your hours?']],
  where: ['There are four schools in New Jersey: Edison, Chesterfield, Montgomery and Robbinsville. Which one is closest to you?', ['Edison', 'Chesterfield', 'Montgomery', 'Robbinsville']],
  edison: [at('edison') + ' It’s in the Oak Tree Center plaza, less than a mile from the Metropark station.', ['What are your hours?', 'Book a tour in Edison']],
  chesterfield: [at('chesterfield'), ['What are your hours?', 'Book a tour in Chesterfield']],
  montgomery: [at('montgomery'), ['What are your hours?', 'Book a tour in Montgomery']],
  robbinsville: [at('robbinsville'), ['What are your hours?', 'Book a tour in Robbinsville']],
  contact: [`Edison is ${PH.edison}, Chesterfield ${PH.chesterfield}, Montgomery ${PH.montgomery} and Robbinsville ${PH.robbinsville}. You can also email ${MAILTO}.`, ['Where are the schools?', 'Book a tour']],
  ages: ['From 4 months to 13 years. How old is your child? I’ll tell you which program fits.', ['8 months', '2 years old', '4 years old', '8 years old']],
  infant: ['Infants are 4 to 18 months. Teachers follow your baby’s own feeding and nap times, with one teacher for every four babies. You’ll see feedings, naps, diapers and photos in the Tadpoles app.', ['What do I bring for a baby?', 'Tour the infant room']],
  toddler: ['Toddlers are 18 to 36 months, with one teacher for every six. The day has circle time, art, a theme activity, a nap from 12:30 to 3:00 and two trips outside.', ['Do you help with potty training?', 'Tour the toddler room']],
  preschool: ['Preschool starts at 3, once your child is potty-trained. They work on letters, numbers, science and art, mostly through play. Pre-K adds sight words, writing names and simple math.', ['What’s the curriculum?', 'Tour the preschool room']],
  kinder: ['Full-day kindergarten and first grade follow the Next Generation Science Standards. Reading and math come with robotics, programming, chess, karate and yoga. The school year runs from September to June.', ['Is there after care?', 'Tour the kindergarten room']],
  school: ['Before care is 7:00 to 8:15 AM, with free play. After care is 3:30 to 7:00 PM, with homework help, gym time, engineering, robotics, chess, art and programming. It’s for ages 6 to 13.', ['What is the bridge project?', 'Tell me about summer camp', 'Book a tour']],
  camp: ['Summer camp is for ages 4 to 13. Past topics include Engineers at Work, Wacky Inventions, robotics, animation, pottery and puppets, plus karate, soccer and field trips.', ['When does camp start?', 'Tour summer camp']],
  campdates: ['Camp for 2027 starts on June 21. Your school can tell you the weeks and prices.', [NUMBERS, 'Book a tour']],
  price: ['It depends on the program and the school, and I won’t guess. Your school can give you the current rate, or you can ask on a tour.', [NUMBERS, 'Book a tour']],
  subsidy: ['I don’t know which subsidies or payment plans each school takes. Please ask your school before you visit.', [NUMBERS, 'Book a tour']],
  spots: ['Openings change, so I can’t promise a spot. Call your school for today’s answer, or book a tour and ask while you’re there.', [NUMBERS, 'Book a tour']],
  food: ['Pack a lunch or order the hot lunch. Families can order pizza on Fridays. The schools serve breakfast from 8:30 to 8:55, plus snacks, fresh fruit and water. No juice.', ['What about allergies?', 'Can I send food?']],
  allergy: ['Peanuts and tree nuts aren’t allowed in the building. List any allergy on the enrollment form, and talk it through with your school before the first day.', ['What do they eat?', NUMBERS]],
  ownfood: ['Yes, food from home is fine if it has no peanuts or tree nuts and isn’t in glass. For babies, you send all food, formula and bottles until 18 months, labeled with a name and date.', ['What do they eat?']],
  nap: ['Babies nap on their own schedule. Toddlers nap from 12:30 to 3:00. Preschool rests between 12:00 and 2:30, and Pre-K and kindergarten between 1:00 and 2:30. Nobody is made to sleep.', ['What’s the rest of the day like?', 'Book a tour']],
  potty: ['Yes, from around age 2. Teachers ask about every 45 minutes. Children need to be potty-trained before they start preschool.', ['Tell me about the toddler program']],
  teachers: ['The whole child care team has CPR training, and first aid training for infants and children. You can meet the teachers on a tour.', ['How many children per teacher?', 'Book a tour']],
  ratio: ['For each teacher: 4 infants, 6 toddlers, 10 preschoolers, 12 Pre-K children, or 15 in kindergarten, after care and camp. The transition room has 8.', ['Is the staff trained?', 'Book a tour']],
  safety: ['Every family has its own door code and signs in and out at a kiosk. Anyone else picking up has to be on file and show photo ID.', ['Are there cameras?', 'Can I stop by anytime?']],
  camera: ['The Edison school is monitored with cameras and a security system. For the other schools, or to ask who can see the cameras, please call.', [NUMBERS]],
  germs: ['The schools have a set routine for cleaning toys and surfaces. Ask to see how it works on your tour.', ['What if my child is sick?']],
  sick: ['Keep your child home with a fever of 100.4 or higher, or anything catching. They can come back after 24 hours without symptoms and without medicine.', ['How do you clean the toys?']],
  report: ['Through the Tadpoles app. You’ll get photos, videos and updates, and for babies every feeding, nap and diaper. There are two parent-teacher conferences a year too.', ['Can I stop by anytime?', 'Book a tour']],
  opendoor: ['Yes. Parents can visit at any point in the day.', ['Book a tour']],
  day: ['Doors open at 7:00. Breakfast is at 8:30, the school day starts at 8:45, lunch is around noon, then rest, a snack and more play. After care runs from 3:30 to 7:00. The Daily schedule page has each class.', ['Show me the schedule', 'What about naps?']],
  curriculum: ['Children learn by doing. The schools use the HighScope approach, plus a STEM theme each month, such as space, forces or the human body. There’s also art, music, soccer, dance, karate and yoga.', ['What is the bridge project?', 'Book a tour']],
  bridge: ['Children plan a bridge, build it from popsicle sticks and tape, and test it. If it falls, they work out why and try again. You can test one at the top of the home page.', ['Show me the bridge', 'Book a tour']],
  outside: ['They go outside or to the gym in the morning and again in the afternoon. Outside means between 35 and 95 degrees. Children here after 5:00 get another turn.', ['What’s the rest of the day like?']],
  screens: ['None under age 2. Up to 20 minutes from ages 2 to 3, and up to an hour from age 3.', ['What will they learn?']],
  uniform: ['Preschool, Pre-K and kindergarten children wear a uniform. Your school can tell you how to order it.', [NUMBERS]],
  reviews: ['One parent, J. Ruiz, wrote: “The teachers are so great and welcoming every day my son loves going and has so much fun.” There are more on the About us page.', ['Show me the quotes', 'Book a tour']],
  video: ['There’s a video of campers building on the Summer camp page.', ['Show me the video']],
  jobs: [`Email your resume to ${MAILTO} and say which school you’re near.`, ['Where are the schools?']],
  special: ['Please call your school and tell them about your child. They can say what support they’re able to give, and you can see the room before you decide.', [NUMBERS, 'Book a tour']],
  enroll: ['Start with a tour. Then there’s an enrollment form, a health record with immunizations, and a contract to sign. You can register online or at the school.', ['Book a tour', 'How much is it?']],
  parttime: ['Yes, there’s a part-time day that starts at 8:30. The days, end time and price depend on the program, so please ask your school. There’s back-up care for one-off days too.', ['What is back-up care?', NUMBERS]],
  backup: ['Back-up care is for days when your usual care falls through. It’s open 7:00 AM to 7:00 PM and isn’t for sick children. Call your school to check for space.', [NUMBERS]],
  transport: ['I don’t have details on buses or which schools they serve. Please ask your school.', [NUMBERS, 'Is there after care?']],
  bring: ['For babies: diapers, wipes, labeled bottles and food, two crib sheets, bibs and three extra sets of clothes. For older children: a nap sheet, sneakers, spare clothes and lunch. Label everything.', ['What do they eat?', 'Book a tour']],
  hello: ['Hi! Ask me about ages, hours, lunch, naps or anything else. I can book a tour too.', ['What ages do you take?', 'Where are the schools?', 'Book a tour']],
  thanks: ['You’re welcome! Anything else?', ['Book a tour']],
  human: ['Of course. Call the school nearest you.', [NUMBERS]],
  bot: ['I’m an automatic helper. I only know what the academy has published, and I’ll say so when I don’t know something.', ['Talk to a person']],
  privacy: ['This is a design preview, so nothing you type here is saved or sent.', ['Book a tour']]
};
// [topic, words, weight]
const R = [
  ['weekend', /\b(weekends?|saturdays?|sundays?)\b/, 4], ['holidays', /\b(holidays?|christmas|thanksgiving|closed|closing days?|snow days?|calendar)\b/, 4], ['hours', /\b(hours?|open|opens|close|closes|what time|how (late|early)|drop[- ]?off|pick[- ]?up)\b/, 2],
  ['edison', /\b(edison|oak tree|metropark)\b/, 6], ['chesterfield', /\bchesterfield\b/, 6], ['montgomery', /\b(montgomery|skillman|206)\b/, 6], ['robbinsville', /\brobb?insville\b/, 6], ['where', /\b(where|address(es)?|located?|locations?|directions?|parking|map|far|which towns?|near(est|by)?)\b/, 3], ['contact', /\b(phone( numbers?)?|call|email|e-mail|contact|number to)\b/, 2.5], ['human', /\b(human|real person|a person|someone|somebody|representative|talk to|speak (to|with))\b/, 3],
  ['camp', /\b(camps?|summer)\b/, 3], ['campdates', /\b(camp|summer)\b.*\b(dates?|when|start|weeks? open)\b|\b(when|dates?)\b.*\b(camp|summer)\b/, 7], ['price', /\b(price|prices|pricing|cost|costs|tuition|fee|fees|rates?|how much|expensive|afford|per (week|month)|discount)\b/, 5],
  ['subsidy', /\b(subsid(y|ies|ized)|voucher|financial aid|payment plan|fsa|assistance|ccap|child care assistance|4cs?)\b/, 7], ['spots', /\b(spots?|openings?|availab\w*|wait ?list|full|space for|room for (my|a|our|another))\b/, 4],
  ['allergy', /\b(allerg\w*|nuts?|peanuts?|gluten|dairy|vegetarian|vegan|halal|kosher|epi ?pen|diet)\b/, 6], ['ownfood', /\b(send|bring|pack|provide)\b.*\b(food|lunch|snacks?|milk|formula|breast ?milk|bottles?)\b|\b(formula|breast ?milk|bottles?)\b/, 6], ['food', /\b(food|eat|eats|eating|meals?|lunch|breakfast|snacks?|menu|hungry|feed|fed)\b/, 3],
  ['nap', /\b(naps?|sleep\w*|rest time|nap ?time|crib|cots?)\b/, 4], ['potty', /\b(potty|toilet|diapers?|bathroom|pull-?ups)\b/, 5], ['screens', /\b(screens?|screen ?time|tv|television|tablets?|ipads?)\b/, 6], ['uniform', /\b(uniforms?|dress code|wear)\b/, 5], ['bridge', /\b(bridges?|popsicle)\b/, 7], ['backup', /\b(back[- ]?up( care)?|drop[- ]?in (care|day)|emergency care|bright horizons|sitter|nanny)\b/, 7], ['ratio', /\b(ratio|how many (kids|children|teachers|babies)|class size|children per|group size|per teacher)\b/, 6], ['teachers', /\b(teachers?|staff|certified|qualified|qualifications?|caregivers?|who (will|is|are|watches|takes)|trained|experienced?|background checks?)\b/, 3],
  ['camera', /\b(cameras?|webcam|live ?stream|cctv|watch (my|him|her|them))\b/, 6], ['safety', /\b(safe|safety|secure|security|locked|door code|strangers?|who can pick|authorized)\b/, 4], ['sick', /\b(sick|fever|ill|cold|flu|covid|medicine|medication|vaccin\w*|immuni[sz]\w*)\b/, 5], ['germs', /\b(germs?|clean|cleaning|cleaned|saniti[sz]\w*|hygiene|disinfect\w*)\b/, 4],
  ['report', /\b(report|reports|updates?|daily email|pictures?|photos?|newsletters?|conferences?|how (his|her|their|my child.?s) day|know how|app|tadpoles)\b/, 4], ['opendoor', /\b(stop (by|in)|drop in|any ?time|visit during|unannounced|open door|check on)\b/, 5], ['curriculum', /\b(curriculum|learn|learning|teach|taught|lessons?|montessori|academics?|abc'?s?|reading|math|science|highscope|high scope|engineering|coding|programming|robot\w*|spanish)\b/, 3],
  ['outside', /\b(outside|outdoors?|playground|play ground|gym|fresh air|exercise|recess)\b/, 4], ['day', /\b(schedule|routine|typical day|daily|day like|whole day|rest of the day)\b/, 3], ['reviews', /\b(reviews?|testimonials?|other parents|parents (say|think)|recommend|references?|quotes)\b/, 5], ['video', /\b(videos?|virtual tour|vimeo)\b/, 5],
  ['jobs', /\b(jobs?|hiring|career|careers|apply|resume|work (here|there|for you))\b/, 5], ['special', /\b(autis\w*|special needs|iep|speech (delay|therapy)|disabilit\w*|adhd|developmental|wheelchair)\b/, 8], ['enroll', /\b(enrol\w*|register|registration|sign up|signup|start(ing)? date|how do (i|we) start|join)\b/, 4], ['parttime', /\b(part[- ]?time|half[- ]?day|days a week|(two|three|2|3) days)\b/, 6],
  ['transport', /\b(transport\w*|bus|van|which schools?)\b/, 4], ['bring', /\b(what (do|should|else) (i|we|do i) (bring|pack)|packing|supplies|change of clothes)\b/, 7], ['school', /\b(after[- ]?school|before[- ]?school|school[- ]?age|homework|after ?care|before ?care|before (and|or|&) after( ?care| school)?|delayed opening)\b/, 6],
  ['infant', /\b(infants?|bab(y|ies)|newborns?|tummy)\b/, 2.6], ['toddler', /\b(toddlers?)\b/, 2.6], ['preschool', /\b(pre-?school\w*|pre-?k)\b/, 2.6], ['kinder', /\b(kindergart\w*|kinder)\b/, 2.8], ['ages', /\b(ages?|how old|how young|youngest|oldest|age range|minimum age)\b/, 3.4],
  ['privacy', /\b(privacy|save my|my (data|information)|store)\b/, 6], ['bot', /\b(are you (a )?(real|robot|bot|ai|human)|chatbot)\b/, 8], ['thanks', /\b(thanks?|thank you|thx|great|perfect|awesome)\b/, 1], ['hello', /^\s*(hi|hello|hey|hola|good (morning|afternoon|evening))\b/, 1]
];
const BOOK = /\b(book|schedule|arrange|set ?up|request|take|want|like)\b.*\b(tours?|visit|appointment)\b|^\s*(a )?(tour|visit)\b|\b(can|could) (i|we) (visit|come (see|by|in)|see (the|your))|\btour the\b/;
const ROOM = { infant: 'the infant room', toddler: 'the toddler room', preschool: 'the preschool room', kinder: 'the kindergarten room', school: 'before and after care', camp: 'summer camp' };
const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
export const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').trim();
export function ageRoom(raw) {
  const s = norm(raw).replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, w => NUM[w]).replace(/(\d+)\s*(?:and a half|1\/2)/, (_, d) => +d + 0.5);
  let m = s.match(/(\d+(?:\.\d+)?)\s*[- ]?(weeks?|wks?)\b/); if (m) return +m[1] < 17 ? 'young' : +m[1] < 78 ? 'infant' : 'toddler';
  m = s.match(/(\d+(?:\.\d+)?)\s*[- ]?(months?|mos?|mths?)\b/); let mo = m ? +m[1] : null;
  if (mo === null) { m = s.match(/(\d+(?:\.\d+)?)\s*[- ]?(years?|yrs?|y\/?o|yo)\b/) || s.match(/\b(?:is|he's|she's|they're|turned|turning|aged?|son|daughter|child|kid)\s+(?:is\s+)?(?:almost\s+|about\s+)?(\d{1,2}(?:\.\d)?)\b(?!\s*(?:am|pm|:|days|kids|children))/); if (m) mo = +m[1] * 12; }
  if (mo === null) return /\b(pregnant|expecting|due in|due date|newborn)\b/.test(s) ? 'young' : null;
  return mo < 4 ? 'young' : mo < 18 ? 'infant' : mo < 36 ? 'toddler' : mo < 60 ? 'preschool' : mo < 84 ? 'kinder' : mo < 168 ? 'school' : 'old';
}
export function topic(raw) {
  const s = norm(raw), score = {}; for (const [t, re, w] of R) if (re.test(s)) score[t] = (score[t] || 0) + w;
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0]; return best ? best[0] : null;
}
const PLACES = Object.values(SCHOOLS).map(s => s.name), DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], TIMES = ['Morning', 'Midday', 'Late afternoon'];
const contactOk = s => /^\S+@\S+\.\S{2,}$/.test(s.trim()) || s.replace(/\D/g, '').length >= 10;

/** The conversation, without any page. reply(text) returns {say:[...], chips:[...], done?, jump?} */
export function createBrain(getKid = () => '') {
  let b = null; // the tour being booked
  const steps = ['place', 'room', 'day', 'time', 'name', 'reach', 'ok'];
  const need = () => steps.find(k => !b[k]);
  const ask = () => { const k = need(), kid = getKid(); return { place: [`Happy to. Which school${kid ? ' would you like to see with ' + kid : ''}?`, PLACES], room: ['What would you like to see?', ['Infants', 'Toddlers', 'Preschool', 'Kindergarten', 'After care', 'Summer camp']], day: ['Which weekday is best?', DAYS], time: ['What time of day?', TIMES], name: ['What’s your name?', []], reach: ['And a phone number or email, so the school can confirm?', []], ok: [`Here’s your tour: ${b.place}, ${b.room}, ${b.day}, ${(b.time || '').toLowerCase()}. ${b.name}, at ${b.reach}. Shall I ask for it?`, ['Yes, ask for it', 'Start over', 'Cancel']] }[k]; };
  const placeOf = s => PLACES.find(p => norm(s).includes(p.toLowerCase())) || (/robinsville/.test(norm(s)) ? 'Robbinsville' : null);
  const roomOf = s => { const a = ageRoom(s); if (a && ROOM[a]) return ROOM[a]; if (a === 'young') return ROOM.infant; const n = norm(s); return /camp|summer/.test(n) ? ROOM.camp : /school[- ]?age|after|before|older/.test(n) ? ROOM.school : /kinder/.test(n) ? ROOM.kinder : /pre-?(k|school)/.test(n) ? ROOM.preschool : /toddler/.test(n) ? ROOM.toddler : /bab|infant|newborn/.test(n) ? ROOM.infant : /not sure|\bany|\ball\b|whole|unsure|don'?t know|everything/.test(n) ? 'the whole school' : null; };
  const dayOf = s => { const n = norm(s), d = DAYS.find(x => new RegExp('\\b' + x.slice(0, 3).toLowerCase() + '(' + x.slice(3).toLowerCase() + ')?s?\\b|\\b(tues|thurs|thur)\\b').test(n) && n.includes(x.slice(0, 3).toLowerCase())); return d || null; };
  const timeOf = s => { const n = norm(s); return /midday|noon|lunch|\b1[12]\b|\b1 ?pm/.test(n) ? 'Midday' : /late|afternoon|evening|after work|\b[2-6] ?(pm|:)/.test(n) ? 'Late afternoon' : /morning|early|\b([7-9]|10) ?(am|:|$)/.test(n) ? 'Morning' : null; };
  function start(s) { b = { place: placeOf(s), room: roomOf(s), day: dayOf(s), time: timeOf(s) }; const [q, c] = ask(); return { say: [b.room || b.place ? `Happy to. A tour of ${[b.room, b.place && (b.room ? 'in ' : 'the school in ') + b.place].filter(Boolean).join(' ')}${b.day ? ' on ' + b.day : ''}. ${q.replace('Happy to. ', '')}` : q], chips: c }; }
  function answer(s) {
    const a = ageRoom(s), t = topic(s);
    if (a && (!t || ['ages', 'infant', 'toddler', 'preschool', 'kinder', 'school', 'spots', 'hello', 'teachers', 'enroll'].includes(t))) {
      if (a === 'young') return [['Congratulations! Infant care starts at 4 months. Your school can tell you how early to get on the list.'], [NUMBERS, 'Tell me about infants', 'Tour the infant room']];
      if (a === 'old') return [['After care and summer camp go up to age 13. Please call your school about older children.'], [NUMBERS]];
      return [[(t === 'spots' ? `That’s the right age for ${ROOM[a]}. ` + A.spots[0] : A[a][0])], t === 'spots' ? ['Book a tour'] : A[a][1]];
    }
    if (t) return [[A[t][0]], A[t][1]];
    return null;
  }
  return {
    booking: () => b && { ...b },
    reply(raw) {
      const s = norm(raw), jump = { 'show me the schedule': 'schedule', 'show me the quotes': 'about', 'show me the video': 'summer-camp', 'show me the bridge': 'hello', 'show me the phone numbers': 'contact' }[s]; if (jump) return { say: ['Here you go.'], chips: ['Book a tour'], jump };
      if (b) {
        if (/^(cancel|stop|never ?mind|quit|no thanks)\b/.test(s)) { b = null; return { say: ['No problem, I’ve cleared that. Ask me anything else.'], chips: ['What are your hours?', 'What do they eat?'] }; }
        if (/^start over\b/.test(s)) { return (b = null, start('')); }
        const k = need();
        if (k === 'ok') { if (/^(y|yes|yep|yeah|sure|ok|okay|please|correct|go ahead|ask for it)\b/.test(s)) { const done = b; b = null; return { say: [`All set, ${done.name.split(' ')[0]}. On the finished website this would go straight to the school, and they’d confirm at ${done.reach}.`, 'This is a design preview, so nothing was sent.'], chips: ['What should I ask on a tour?', 'Where are the schools?'], done }; }
          const d = dayOf(s), t = timeOf(s), r = roomOf(s), p = placeOf(s); if (d || t || r || p) { Object.assign(b, d && { day: d }, t && { time: t }, r && { room: r }, p && { place: p }); const [q, c] = ask(); return { say: ['Changed. ' + q], chips: c }; } }
        else {
          const looksAsk = /\?|^(what|when|where|how|do|does|is|are|can|who|why|will)\b/.test(s); let got = null;
          if (!looksAsk || k === 'day' || k === 'time') got = k === 'place' ? placeOf(s) : k === 'room' ? roomOf(s) : k === 'day' ? dayOf(s) : k === 'time' ? timeOf(s) : null;
          if (k === 'name' && !looksAsk) { const m = raw.trim().replace(/^(hi,?\s*)?(i'?m|i’m|i am|my name is|it'?s|it’s|this is)\s+/i, '').replace(/[.!]+$/, ''); if (m.length > 1 && m.length < 41 && /\p{L}/u.test(m) && !/\d/.test(m)) got = m; }
          if (k === 'reach') { const m = raw.match(/\S+@\S+\.\S{2,}/) || raw.match(/\+?[\d(][\d\s().-]{8,}\d/); if (m && contactOk(m[0])) got = m[0].replace(/[.,;]$/, '').trim(); }
          if (k === 'day' && !got && /weekend|saturday|sunday/.test(s)) return { say: ['Tours have to be on a weekday, because the schools are closed on weekends. Which one is best?'], chips: DAYS };
          if (k === 'day' && !got && /any|whenever|flexible|doesn'?t matter/.test(s)) got = 'any weekday'; if (k === 'time' && !got && /any|whenever|flexible|doesn'?t matter/.test(s)) got = 'any time';
          if (got) { b[k] = got; if (k === 'place') b.room ||= roomOf(s); if (k === 'place' || k === 'room' || k === 'day') { b.day ||= dayOf(s); b.time ||= timeOf(s); } const [q, c] = ask(); return { say: [q], chips: c }; }
          const a = looksAsk || k !== 'name' ? answer(s) : null; const [q, c] = ask(); if (a) return { say: [a[0][0], 'Back to your tour. ' + q], chips: c };
          return { say: [{ place: 'Which of the four schools? Pick one below.', room: 'Which program is that? Pick one below, or tell me your child’s age.', day: 'Pick a weekday, Monday to Friday.', time: 'Morning, midday or late afternoon?', name: 'What name should I put on it?', reach: 'I need a 10-digit phone number or a full email address.' }[k]], chips: c };
        }
        const [q, c] = ask(); return { say: [q], chips: c };
      }
      if (/what should i ask/.test(s)) return { say: ['Good ones: What are they building this month? Who would my child’s teachers be? What does tuition include? Is there a spot open? Can we watch the class for a few minutes?'], chips: ['Book a tour'] };
      if (BOOK.test(s) && !/virtual/.test(s)) return start(s);
      const both = raw.split(/[?;,]+|\band\b/i).filter(p => p.trim().split(/\s+/).length > 1 && topic(norm(p)) !== 'hello').map(p => answer(norm(p))).filter((x, i, l) => x && l.findIndex(y => y && y[0][0] === x[0][0]) === i).slice(0, 2);
      if (both.length === 2) return { say: both.map(x => x[0][0]), chips: [...new Set([...both[0][1], ...both[1][1]])].slice(0, 4) };
      const a = answer(s); if (a) return { say: a[0], chips: a[1] };
      return { say: [`I don’t know that one, and I’d rather not guess. Your school will know. You can call, or email ${MAILTO}.`], chips: [NUMBERS, 'What ages do you take?', 'Book a tour'] };
    }
  };
}
