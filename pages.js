// The information pages: Programs, six program pages, About, Daily schedule, Parent questions, Contact.
// Every fact here comes from the academy's current website, parent packet and handbook.
import { DAY, PHOTOS, QUOTES, SCHOOLS, mapLink } from './data.js';
const src = n => window.IMG?.[`img/${n}.jpg`] || `img/${n}.jpg`;
const pic = (n, alt) => `<img src="${src(n)}" alt="${alt}">`;
export const label = m => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
const CALL = '<a href="#contact">Call your school</a>';

export const PROGRAMS = {
  infants: { photos: [['infant-2', 'The infant room with its low gates, bouncers and rug'], ['infant-3', 'A play corner in the infant room']],
    k: 'infant', name: 'Infants', ages: '4 to 18 months', pic: 'room-infant', alt: 'The infant room wall, painted with hills, clouds and hot air balloons',
    line: 'Your baby’s own feeding and nap times, with four babies to a teacher.', room: 'See the infant room',
    lead: 'You give us your baby’s schedule and we follow it. When it changes, so do we.',
    body: ['Between naps there’s a lot going on. Babies reach, roll, pull up and crawl. Teachers sing, name things and answer every babble.', 'You can see the day as it happens. The Tadpoles app shows feedings, naps, diapers, photos and videos, and you can call any time to check in.'],
    learn: [['Moving', 'Tummy time, rolling, sitting up, crawling and first steps'], ['Talking', 'Songs, babbling back and forth, and first words'], ['Settling in', 'The same feeding and nap routine they have at home']], rest: 'Whenever your baby is ready', food: 'You bring food and bottles until 18 months', group: 'Four babies to a teacher' },
  toddlers: { photos: [['toddler-2', 'The toddler room, with a tree painted in the corner'], ['toddler-3', 'A teacher playing the clarinet for the class']],
    k: 'toddler', name: 'Toddlers', ages: '18 to 36 months', pic: 'room-toddler', alt: 'Toddlers scooping and pouring at the sand table',
    line: 'Sand, blocks, songs and a steady routine for busy hands.', room: 'See the toddler room',
    lead: 'A toddler with a scoop and a sand table is already running experiments. We set up the room so they can try things.',
    body: ['Mornings go from circle time to art, then outside, then an activity on the month’s STEM theme. Naps run from 12:30 to 3:00, and the afternoon has a second trip outside.', 'Potty training starts around age 2. Teachers ask about every 45 minutes, and accidents are just part of it.'],
    learn: [['Words', 'Stories, puppets, finger play and conversation'], ['Hands', 'Pouring, stacking, painting and puzzles'], ['Independence', 'Washing hands, choosing an activity and learning the potty']], rest: '12:30 to 3:00 PM', food: 'From home, or order the hot lunch', group: 'Six toddlers to a teacher' },
  preschool: { photos: [['preschool-2', 'Four children building with giant pegs'], ['preschool-3', 'A teacher leading a hands-on activity with a group of children']],
    k: 'preschool', name: 'Preschool and Pre-K', ages: 'From 3, potty-trained', pic: 'room-preschool', alt: 'Children building with foam blocks on a map rug',
    line: 'Letters, numbers and real science, mostly through play.', room: 'See the preschool room',
    lead: 'Children learn to count, write and take turns while they build something, mix something or act something out.',
    body: ['Preschool is about recognizing letters and numbers, and getting comfortable in a group. Children move between puzzles, blocks, games and dress-up, with a teacher close by.', 'Pre-K goes further. By the end of the year, children read sight words in sentences, write their first and last names, and do simple math.'],
    learn: [['Reading and writing', 'Letters first, then sight words and names'], ['Math', 'Numbers from 1 to 20, then simple sums'], ['Science', 'Experiments, projects and plenty of “what if?”']], rest: 'Preschool between 12:00 and 2:30, Pre-K between 1:00 and 2:30', food: 'From home, or order the hot lunch', group: 'Preschool 10 to a teacher, Pre-K 12' },
  kindergarten: { photos: [['kinder-2', 'A teacher and child counting coins together'], ['kinder-3', 'Three children building a tower with wooden logs']],
    k: 'kinder', name: 'Kindergarten and first grade', short: 'Kindergarten and 1st grade', ages: 'September to June', pic: 'room-kindergarten', alt: 'A girl in the navy school uniform writing in her notebook',
    line: 'A full school day where “how?” and “why?” get real answers.', room: 'See the kindergarten room',
    lead: 'Full-day kindergarten and first grade, following the Next Generation Science Standards. Children learn how things work by taking part.',
    body: ['Reading, writing and math sit next to robotics, computer programming and chess. Karate and yoga get everyone moving.', 'The work moves quickly, and it stays hands-on. A money lesson has real coins in it.'],
    learn: [['How things work', 'Science, engineering and the everyday things around us'], ['Programming and robotics', 'First programs and first machines'], ['Thinking ahead', 'Chess, projects and working as a team']], rest: 'A quiet half hour between 1:00 and 2:30', food: 'From home, or order the hot lunch', group: 'Kindergarten 15 to a teacher' },
  'school-age': { photos: [['school-2', 'Two girls playing chess'], ['school-3', 'A staff member helping children plan a popsicle-stick bridge']],
    k: 'school', name: 'Before and after care', ages: '6 to 13 years', pic: 'room-school', alt: 'A girl and a staff member building with popsicle sticks',
    line: 'Free play before school. Projects and homework help after.', room: 'Ask about before and after care',
    lead: 'Mornings are for easing in. Afternoons are for finishing homework, then making something.',
    body: ['Before school, children choose what to play. After school there’s homework help and gym time, then engineering, robotics, chess, art or programming with Scratch.', 'We also have care for school-age children during the weeks of Christmas and spring break.'],
    learn: [['Engineering', 'Plan a bridge, build it, test it, then talk about what happened'], ['Robotics', 'Sensors, lights and motors, and the code that runs them'], ['Chess and art', 'A quieter table for children who’d rather think or draw']] },
  'summer-camp': { photos: [['camp-2', 'Campers building towers with wooden sticks'], ['camp-3', 'Campers putting together a frame from white pipes']],
    k: 'camp', name: 'Summer camp', ages: '4 to 13 years', pic: 'room-camp', alt: 'Campers holding up the rockets and planets they made',
    line: 'Building, coding, art and field trips, all summer.', room: 'Ask about summer camp',
    lead: 'Juniors are 4 and 5. Seniors are 6 to 13. Both spend the summer making things.',
    body: ['Topics have included Engineers at Work, Wacky Inventions, robotics, animation, pottery and puppets. There’s karate, soccer, no-bake cooking and field trips in between.', 'Camp for 2027 starts on June 21. Call your school for the weeks, prices and places.'],
    learn: [['Make', 'Rockets, puppets, pottery and paintings'], ['Code', 'Robots, animation and first programs'], ['Move', 'Karate, soccer and days out']], video: '358334395' }
};
const book = (text, k) => `<a class="btn" href="#book-a-tour"${k ? ` data-age="${k}"` : ''}>${text}</a>`;
export const quote = i => `<blockquote><p>“${QUOTES[i][0]}”</p><footer>${QUOTES[i][1]}</footer></blockquote>`;
export const classCards = () => Object.entries(PROGRAMS).map(([id, p]) => `<li><a class="class" href="#${id}" data-c="${p.k}">${pic(p.pic, '')}<span class="t"><b>${p.short || p.name}</b><i>${p.ages}</i><span>${p.line}</span></span></a></li>`).join('');
export const schoolCards = maps => `<ul class="schools">${Object.entries(SCHOOLS).map(([k, s]) => `<li><h3>${s.name}</h3><address>${s.street}<br>${s.town}</address><a href="tel:${s.tel}">${s.phone}</a>${maps ? `<a href="mailto:${s.mail}" title="${s.mail}">Email ${s.name}</a><button type="button" data-map="${k}" aria-pressed="${k === 'edison'}">Show on the map</button>` : `<a href="${mapLink(s)}">Get directions</a>`}</li>`).join('')}</ul>`;

// "live" sections are windows onto the moving toy school. app.js points the camera at data-stop while one is on screen.
const live = (stop, mode, t, card, { cls = '', c = '', l = '' } = {}) => `<section class="live ${cls}" data-stop="${stop}" data-mode="${mode}" data-t="${t}"${l ? ` data-l="${l}"` : ''}><div class="wrap"><div class="card"${c ? ` data-c="${c}"` : ''}>${card}</div></div></section>`;
const open = (h, lead, more, at, o = {}) => live(...at, `${o.chip ? `<p class="who"><b>${o.chip}</b></p>` : ''}<h1 tabindex="-1">${h}</h1><p class="lead">${lead}</p>${more}`, { cls: 'open', ...o });
const end = (h, p, k) => live('tour', 'tour', 1122, `<h2>${h}</h2><p>${p}</p><div class="row">${book('Book a tour', k)}<a class="btn quiet" href="#contact">Call a school</a></div>`, { cls: 'end', c: 'tour' });
const solid = html => `<div class="sheet">${html}</div>`;
const band = (tone, html, c = '') => `<section class="band ${tone}"${c ? ` data-c="${c}"` : ''}><div class="wrap">${html}</div></section>`;
const photo = ([n, alt], cls = '') => `<figure class="photo ${cls}">${pic(n, alt)}</figure>`;
const P = n => [n, PHOTOS[n] || Object.values(PROGRAMS).flatMap(p => [[p.pic, p.alt], ...p.photos]).find(x => x[0] === n)[1]];
const pair = (text, ph, flip) => `<div class="pair${flip ? ' flip' : ''}"><div class="words">${text}</div>${photo(ph)}</div>`;

/* ---------- the daily schedule: choose a time and the toy school acts it out ---------- */
const rows = k => DAY[k].map(r => r[0] === 1122 ? [1140, ...r.slice(1)] : r);
const list = k => `<ol class="day">${rows(k).map(r => `<li><button type="button" data-m="${r[0]}" data-s="${r[1]}"><b>${label(r[0])}</b><span><strong>${r[2]}</strong>${r[3]}</span></button></li>`).join('')}</ol>`;
const sched = (k, head) => `<section class="live sched" data-sched="${k}" data-stop="${k}" data-mode="day" data-t="540"><div class="wrap"><div class="card" data-c="${k}">${head}${list(k)}</div></div></section>`;
// marks the row that is on the schedule right now in New Jersey, on weekdays during opening hours
export function markNow(root) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])), m = +p.hour * 60 + +p.minute;
  if (/Sat|Sun/.test(p.weekday) || m < 420 || m >= 1140) return;
  for (const t of root.querySelectorAll('.day')) { const b = [...t.querySelectorAll('button')].filter(r => +r.dataset.m <= m).pop(); b?.querySelector('strong').insertAdjacentHTML('beforeend', '<em>On the schedule now</em>'); }
}

const HOW = '<p>Tap a time and the school acts it out.</p>', NOTE = { infant: 'This is the plan for 12 to 18 months. Younger babies follow their own schedule.', preschool: 'Each class sets its own hour-by-hour plan. These are the times every class shares.', kinder: 'Each class sets its own hour-by-hour plan. These are the times every class shares.' };
function program(id) {
  const p = PROGRAMS[id], after = p.k === 'school', camp = p.k === 'camp';
  const day = camp ? live('camp', 'tour', 660, '<h2>A day at camp</h2><dl class="hours"><dt>7:00 AM</dt><dd><b>Doors open</b> for campers who need an early start</dd><dt>8:30 AM</dt><dd><b>Camp begins</b></dd><dt>4:30 PM</dt><dd><b>Camp ends</b></dd><dt>7:00 PM</dt><dd><b>Doors close</b></dd></dl><p class="fine">Early and late care came with the five-day option in 2026. Ask how 2027 works.</p>', { c: 'camp' })
    : after ? live('school', 'school', 945, '<h2>Before and after the bell</h2><dl class="hours"><dt>7:00 AM</dt><dd><b>Before care</b> with supervised free play until 8:15</dd><dt>3:30 PM</dt><dd><b>After care</b> with homework help, gym time and projects</dd><dt>7:00 PM</dt><dd><b>Doors close</b></dd></dl>', { c: 'school' })
    : sched(p.k, `<h2>A typical day</h2>${HOW}${NOTE[p.k] ? `<p class="fine">${NOTE[p.k]}</p>` : ''}`);
  const facts = `<h2>At a glance</h2><dl class="facts"><div><dt>${id === 'kindergarten' ? 'Year' : 'Ages'}</dt><dd>${p.ages}</dd></div><div><dt>Open</dt><dd>Monday to Friday, 7:00 AM to 7:00 PM</dd></div>${p.group ? `<div><dt>Group</dt><dd>${p.group}</dd></div>` : '<div><dt>Group</dt><dd>15 children to a teacher</dd></div>'}${p.food ? `<div><dt>Food</dt><dd>${p.food}. No peanuts or tree nuts.</dd></div>` : ''}${p.rest ? `<div><dt>Rest</dt><dd>${p.rest}</dd></div>` : ''}<div><dt>Where</dt><dd>Edison, Chesterfield, Montgomery and Robbinsville</dd></div></dl>${book(p.room, p.k)}`;
  const side = p.video ? `<div class="film"><button type="button" class="play" data-v="${p.video}">${pic('camp-2', '')}<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>Watch campers build</span></button></div>` : photo([p.pic, p.alt]);
  return `<div class="sub"><nav class="wrap" aria-label="Programs">${Object.entries(PROGRAMS).map(([k, x]) => `<a href="#${k}"${k === id ? ' aria-current="page"' : ''}>${x.short || x.name}</a>`).join('')}</nav></div>
  ${open(p.name, p.lead, `<div class="row">${book(p.room, p.k)}</div>`, [p.k, camp ? 'tour' : after ? 'school' : 'room', after ? 945 : 600], { chip: p.ages, c: p.k })}
  ${solid(band('tint', pair(p.body.map(t => `<p class="lead">${t}</p>`).join(''), p.photos[0]), p.k) + band('strong', pair(`<h2>${after ? 'After-school projects' : camp ? 'What campers do' : 'What they work on'}</h2><dl class="learn">${p.learn.map(l => `<div><dt>${l[0]}</dt><dd>${l[1]}</dd></div>`).join('')}</dl>`, p.photos[1], true), p.k))}
  ${day}${solid(band('tint', `<div class="pair"><div class="words">${facts}</div>${side}</div>`, p.k) + (after ? band('sky', `<h2>When your usual care falls through</h2><p class="lead">Back-up care is for a sitter who’s out sick, or a day your child isn’t normally here. We’re open 7:00 AM to 7:00 PM for it. It isn’t for sick children. ${CALL} to check for space, and ask your employer whether they cover it.</p>`) : ''))}
  ${end(camp ? 'Come and see where camp happens.' : 'See it while school is on.', 'Pick a school, a weekday and a time. You can send your questions ahead.', p.k)}`;
}

const RATIO = [['Infants', 4], ['Toddlers', 6], ['Transition', 8], ['Preschool', 10], ['Pre-K', 12], ['Kindergarten', 15], ['After care', 15], ['Summer camp', 15]];
const FAQ = [
  ['Getting started', P('room-a'), [
    ['What ages do you take?', 'From 4 months to 13 years, from the infant room through before and after care and summer camp.'],
    ['How much is tuition?', `It depends on the program and the school. ${CALL} for the current rate, or ask on your tour.`],
    ['Is there a spot open?', `Openings change. ${CALL} for today’s answer.`],
    ['How do I enroll?', 'Start with a tour. Then there’s an enrollment form, a health record with immunizations, and a contract to sign. You can register online or at the school.'],
    ['What are the first weeks like?', 'We treat the first two weeks as settling-in time. We talk with you often and adjust your child’s routine if something isn’t working.']]],
  ['Food and rest', P('paint'), [
    ['What will my child eat?', 'Pack a lunch or order the hot lunch. Families can order pizza on Fridays. We serve breakfast from 8:30 to 8:55, a snack in the afternoon and another in the early evening, with fresh fruit and water. We don’t serve juice.'],
    ['What about allergies?', 'Peanuts and tree nuts aren’t allowed in the building. List any allergy on your enrollment form and talk it through with us before the first day.'],
    ['What if my child won’t nap?', 'Nobody is made to sleep. Children rest on a cot for about 30 minutes, then get a book or a quiet activity.'],
    ['Do you help with potty training?', 'Yes, from around age 2. Children need to be potty-trained before preschool.']]],
  ['Health and safety', P('gym'), [
    ['Who can get into the building?', 'Every family has its own door code, and you sign your child in and out at a kiosk. Anyone else picking up has to be on file and show photo ID.'],
    ['Is the staff trained for emergencies?', 'Yes. The whole child care team has CPR training, and first aid training for infants and children.'],
    ['When should a sick child stay home?', 'With a fever of 100.4 or higher, or anything catching. They can come back after 24 hours without symptoms and without medicine.'],
    ['Do they go outside?', 'Once in the morning and once in the afternoon, when it’s between 35 and 95 degrees. If not, they use the gym.'],
    ['How much screen time is there?', 'None under age 2. Up to 20 minutes from ages 2 to 3, and up to an hour from age 3.']]],
  ['Staying in touch', P('kinder-2'), [
    ['How will I know how the day went?', 'You get photos, videos and updates through the Tadpoles app. For babies, that includes every feeding, nap and diaper.'],
    ['Can I stop by?', 'Yes. Parents can visit at any point in the day.'],
    ['Do you hold parent-teacher conferences?', 'Yes, twice a year, and any time you or the teacher wants one.'],
    ['Do children wear a uniform?', 'Preschool, Pre-K and kindergarten children do.']]]
];

const strip = l => `<ul class="drift">${l.map(n => P(n)).map(p => `<li>${pic(p[0], p[1])}</li>`).join('')}</ul>`;
const CYCLE = '<ol class="cycle"><li><b>Plan</b>Talk it over and draw it first.</li><li><b>Create</b>Build it together with sticks and tape.</li><li><b>Test</b>Find out if it holds.</li><li><b>Reflect</b>Work out what to change.</li></ol>';
export const how = () => pair(`<h2>We didn’t make up the bridge.</h2><p class="lead">Children here build them out of popsicle sticks, then test them. When one falls, that’s useful. They look at what happened and try again.</p>${CYCLE}`, P('bridge'));
export const PAGES = {
  programs: { title: 'Programs', html: () => `${open('Programs', 'All four schools offer the same programs. Choose one to see its page.', `<ul class="picker">${Object.entries(PROGRAMS).map(([id, p]) => `<li><a href="#${id}" data-peek="${p.k}" data-c="${p.k}"><b>${p.short || p.name}</b><span>${p.ages}</span></a></li>`).join('')}</ul>`, ['day', 'mix', 600])}
    ${solid(Object.entries(PROGRAMS).map(([id, p], i) => band(i % 2 ? 'strong' : 'tint', pair(`<p class="who"><b>${p.ages}</b></p><h2>${p.name}</h2><p class="lead">${p.lead}</p><div class="row"><a class="btn quiet" href="#${id}">${{ school: 'See before and after care', camp: 'See summer camp', preschool: 'See preschool and Pre-K', kinder: 'See kindergarten' }[p.k] || 'See the ' + p.name.toLowerCase().replace(/s$/, '') + ' page'}</a></div>`, [p.pic, p.alt], i % 2), p.k)).join(''))}
    ${end('Not sure where your child fits?', 'Tell us their age and we’ll show you the right room.')}` },
  ...Object.fromEntries(Object.keys(PROGRAMS).map(id => [id, { title: PROGRAMS[id].name, html: () => program(id) }])),
  about: { title: 'About us', html: () => `${open('About iGo STEM Academy', 'We’re a child care and learning center with four schools in New Jersey. STEM stands for science, technology, engineering and math. Here it mostly looks like children making things.', `<div class="row">${book('Come and meet us')}</div>`, ['tour', 'tour', 600], { c: 'tour' })}
    ${solid(band('tint', pair(`<h2>Falling down is part of it</h2><p class="lead">We want children to know it’s okay if something doesn’t work the first time. An engineer finds the problem, thinks of a fix, builds it, tests it and improves it. So does a four-year-old with a roll of tape.</p>${CYCLE}`, P('bridge-2')), 'camp')
    + band('strong', pair('<h2>Children learn by taking part</h2><p class="lead">We use the HighScope approach. Children handle real things, make choices and talk about what they notice.</p><p>Each month the whole school shares one STEM theme, such as space, forces, the human body or all about money. Every room explores it at its own level.</p>', P('words'), true), 'preschool')
    + band('tint', pair('<h2>Every child is gifted</h2><p class="lead">We believe that about all of them, and we teach them that way.</p><p>Some take off in robotics or chess. Others find their thing in art, music, dance, soccer, karate or yoga. There’s room to try more than one.</p>', P('present')), 'infant'))}
    ${live('gate', 'day', 465, '<h2>A door only families can open</h2><p>Every family has its own entry code. You sign your child in and out at a kiosk, and anyone else picking up needs to be on file with photo ID.</p><p>The Edison school also has cameras and a security system. The whole child care team is trained in CPR and first aid.</p>', { c: 'gate', l: 515 })}
    ${solid(`<section class="band sky wall" id="photos"><div class="wrap"><h2>Inside our Edison school</h2><p class="lead">Eight classrooms, a gym and an outdoor play area, less than a mile from the Metropark station.</p></div>${strip(['bridge', 'room-a', 'puzzle', 'outside', 'crafts', 'walk', 'preschool-2'])}${strip(['farm', 'words', 'gym', 'room-preschool', 'pumpkin', 'school-2', 'room-b'])}</section>` + band('strong', `<h2>What parents say</h2><div class="quotes">${quote(0)}${quote(1)}${quote(3)}</div>`, 'gate'))}
    ${end('Come and see how it works.', 'Stand in the room, meet the teachers and ask us anything.')}` },
  schedule: { title: 'Daily schedule', html: (k = 'toddler') => `${sched(k, `<h1 tabindex="-1">Daily schedule</h1>${HOW}<div class="tabs" role="group" aria-label="Class">${[['infant', 'Infants'], ['toddler', 'Toddlers'], ['preschool', 'Preschool and Pre-K'], ['kinder', 'Kindergarten and 1st']].map(([x, n]) => `<button type="button" data-class="${x}" aria-pressed="${x === k}">${n}</button>`).join('')}</div>${NOTE[k] ? `<p class="fine">${NOTE[k]}</p>` : ''}`)}
    ${solid(band('tint', pair('<h2>Before and after school</h2><p class="lead">For ages 6 to 13. Before care runs from 7:00 to 8:15 AM and after care from 3:30 to 7:00 PM.</p><div class="row"><a class="btn quiet" href="#school-age">See before and after care</a></div>', P('school-2')), 'school') + band('strong', `<h2>Days we’re closed</h2><p class="lead">These are the days left on the 2026-27 school calendar.</p><ul class="dates-off"><li><b>January 1</b></li><li><b>January 18</b></li><li><b>February 15</b></li><li><b>March 26</b></li><li><b>May 31</b></li><li><b>June 18</b></li><li><b>July 5</b></li></ul><p>We close at 1:00 PM on Thanksgiving Eve, December 24 and December 31. In bad weather, we’ll message you on Tadpoles.</p>`, 'kinder'))}
    ${end('Come and watch part of the day.', 'When you book a tour, you’ll see what’s on at each time.')}` },
  questions: { title: 'Parent questions', html: () => `${open('Questions parents ask', 'If yours isn’t here, call your school or ask on a tour.', `<ul class="picker">${[...FAQ.map(f => f[0]), 'Children per teacher'].map((h, i) => `<li><button type="button" data-jump="faq-${i}"><b>${h}</b></button></li>`).join('')}</ul>`, ['gate', 'day', 465], { l: 515, c: 'gate' })}
    ${solid(FAQ.map(([h, ph, l], n) => `<section class="band ${n % 2 ? 'strong' : 'tint'}" id="faq-${n}" data-c="${['toddler', 'kinder', 'infant', 'preschool'][n]}"><div class="wrap faq"><div><h2>${h}</h2>${photo(ph)}</div><div>${l.map(([q, a], i) => `<details${n + i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>`).join('') + `<section class="band sky" id="faq-4"><div class="wrap"><h2>Children per teacher</h2><ul class="ratio">${RATIO.map(([n, x]) => `<li><b>${x}</b><span>${n}</span><i aria-hidden="true">${'<s></s>'.repeat(x)}</i></li>`).join('')}</ul></div></section>`)}
    ${end('Ask us in person.', 'You can add questions to your booking so we’re ready for them.')}` },
  contact: { title: 'Contact', html: () => `${open('Find your school', 'Four schools in New Jersey, all open Monday to Friday, 7:00 AM to 7:00 PM.', `<dl class="hours phones">${Object.values(SCHOOLS).map(s => `<dt>${s.name}</dt><dd><a href="tel:${s.tel}">${s.phone}</a></dd>`).join('')}</dl><p>For anything else, email <a href="mailto:info@gostemacademy.com">info@gostemacademy.com</a>.</p>`, ['gate', 'day', 465], { c: 'gate', l: 515 })}
    ${solid(band('strong', `<h2>Addresses and directions</h2>${schoolCards(true)}<iframe id="map" title="Map of iGo STEM Academy, Edison" referrerpolicy="no-referrer" src="${mapSrc('edison')}"></iframe>`, 'kinder') + band('tint', pair('<h2>Want to work with children?</h2><p class="lead">Email your resume to <a href="mailto:info@gostemacademy.com">info@gostemacademy.com</a> and say which school you’re near.</p>', P('preschool-3')), 'toddler'))}
    ${end('Ready to visit?', 'Pick a school, a weekday and a time that suits you.')}` }
};
function mapSrc(k) { const s = SCHOOLS[k]; return `https://www.google.com/maps?q=${encodeURIComponent(`${s.street}, ${s.town}`)}&output=embed`; }
/** Makes a page's own controls work. peek(stop) moves the toy school. */
export function wirePage(root, { peek }) {
  markNow(root); const tab = root.querySelector('.sub [aria-current]'); if (tab) { const n = tab.parentElement; n.scrollLeft = tab.offsetLeft - (n.clientWidth - tab.offsetWidth) / 2; }
  root.querySelectorAll('[data-peek]').forEach(a => { a.onpointerenter = a.onfocus = () => peek(a.dataset.peek); a.onpointerleave = a.onblur = () => peek(null); });
  root.querySelectorAll('[data-map]').forEach(b => b.onclick = () => { const f = root.querySelector('#map'); f.src = mapSrc(b.dataset.map); f.title = `Map of iGo STEM Academy, ${SCHOOLS[b.dataset.map].name}`; root.querySelectorAll('[data-map]').forEach(x => x.setAttribute('aria-pressed', x === b)); f.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  root.querySelectorAll('.play').forEach(b => b.onclick = () => { const f = document.createElement('iframe'); f.src = `https://player.vimeo.com/video/${b.dataset.v}?autoplay=1&dnt=1`; f.title = 'Video of campers building'; f.allow = 'autoplay; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; b.replaceWith(f); });
}
