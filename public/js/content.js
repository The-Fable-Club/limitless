// Lists that the page renders. Edit the event details here and in index.html.
export const DATES = { closes: Date.parse('2027-01-02T00:00:00+05:30'), starts: Date.parse('2027-01-07T08:00:00+05:30'), hack: Date.parse('2027-01-07T11:00:00+05:30'), hackEnds: Date.parse('2027-01-08T11:00:00+05:30'), ends: Date.parse('2027-01-08T16:30:00+05:30') };

const THU = 'Thursday 7 January', FRI = 'Friday 8 January';
// one entry per stop on the day curve, in the same order as STOPS in film.js
export const DAY = [
  [THU, '8:00 AM', 'Reporting and entry verification', 'Teams settle in until 9:00.'],
  [THU, '9:00 AM', 'Inauguration', 'Rules briefing and sponsor introductions.'],
  [THU, '11:00 AM', 'Hacking begins', 'The 24 hours start here.'],
  [THU, '1:30 PM', 'Lunch break', 'Food is not provided, so bring your own.'],
  [THU, '8:00 PM', 'Dinner break', ''],
  ['Overnight', '12:00 AM', 'Hacking continues', ''],
  [FRI, '7:00 AM', 'Breakfast break', ''],
  [FRI, '11:00 AM', 'Hacking ends', 'Submit your project. Judging round 1 and demos run until 1:00 PM.'],
  [FRI, '1:00 PM', 'Lunch break', ''],
  [FRI, '2:00 PM', 'Final round', 'For shortlisted teams.'],
  [FRI, '3:30 PM', 'Results', 'Winners are announced and prizes given out.'],
  [FRI, '4:30 PM', 'Vote of thanks and closing', ''],
];
export const ITINERARY = [
  [THU, [['8:00 AM', 'Reporting and entry verification'], ['8:00 to 9:00 AM', 'Teams settle in'], ['9:00 AM', 'Inauguration, rules briefing and sponsor introductions'], ['11:00 AM', 'Hacking begins', 1], ['1:30 PM', 'Lunch break'], ['8:00 PM', 'Dinner break'], ['Overnight', 'Hacking continues']]],
  [FRI, [['7:00 AM', 'Breakfast break'], ['11:00 AM', 'Hacking ends, project submission', 1], ['11:00 AM to 1:00 PM', 'Judging round 1 and demos'], ['1:00 PM', 'Lunch break'], ['2:00 PM', 'Final round for shortlisted teams'], ['3:30 PM', 'Results and prize distribution', 1], ['4:30 PM', 'Vote of thanks and closing']]],
];
export const SPONSORS = [
  ['elevenlabs', 'svg', 704, 100, 'ElevenLabs', 'https://elevenlabs.io', 'AI voice and audio platform', 'Creator for a month for every participant, Pro for the winners, and Scale for the best ElevenLabs project.'],
  ['n8n', 'png', 864, 174, 'n8n', 'https://n8n.io', 'Workflow automation platform', 'A month of n8n Cloud Pro for the first 250 registrations.'],
  ['codecrafters', 'png', 496, 62, 'CodeCrafters', 'https://codecrafters.io', 'Advanced programming challenges', 'VIP membership for everyone in the top three teams.'],
  ['interviewcake', 'png', 350, 137, 'Interview Cake', 'https://www.interviewcake.com', 'Coding interview preparation', 'Seven days of full course access for the first 50 registrations.'],
  ['ssojet', 'png', 480, 102, 'SSOJet', 'https://ssojet.com', 'Single sign-on and authentication platform', 'A year of Business Pro for each of the top three teams.'],
  ['interviewbuddy', 'png', 800, 245, 'InterviewBuddy', 'https://interviewbuddy.net', 'Interview practice platform', 'AI interview vouchers for the top two teams, and 10% off expert-driven sessions for everyone.'],
];
export const INTERNS = [
  ['shiv', 'png', 900, 261, 'Shiv Nxtgen Technologies Pvt Ltd', 'https://shivnextgentech.in'],
  ['8queens', 'png', 755, 236, '8 Queens', 'https://8queens.com'],
];

// What to bring, drawn as isometric solids in the manner of the cube in the key art
const C = Math.cos(Math.PI / 6), iso = (x, y, z) => [(x - y) * C, (x + y) * .5 - z], P = p => p.map((q, i) => (i ? 'L' : 'M') + iso(...q).map(v => v.toFixed(2)).join(' ')).join('');
const face = (...p) => P(p) + 'Z';
const box = (x, y, z, w, d, h) => [face([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]), face([x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z]), face([x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z])];
const ring = (x, y, z, r, a = 0, b = 360) => { const p = []; for (let i = a; i <= b; i += 10) p.push([x + r * Math.cos(i * Math.PI / 180), y + r * Math.sin(i * Math.PI / 180), z]); return P(p) + (b - a >= 360 ? 'Z' : ''); };
const can = (x, y, z, r, h) => { const p = [], q = []; for (let i = -45; i <= 135; i += 10) { p.push([x + r * Math.cos(i * Math.PI / 180), y + r * Math.sin(i * Math.PI / 180), z]); q.unshift([x + r * Math.cos(i * Math.PI / 180), y + r * Math.sin(i * Math.PI / 180), z + h]); } p.push([x + r * Math.cos(135 * Math.PI / 180), y + r * Math.sin(135 * Math.PI / 180), z]); q.unshift([x + r * Math.cos(135 * Math.PI / 180), y + r * Math.sin(135 * Math.PI / 180), z + h]); return [face(...p, ...q), ring(x, y, z + h, r)]; };
export const KIT = [
  ['Laptop and charger', '', [...box(0, 0, 0, 62, 44, 4), face([4, 6, 4], [58, 6, 4], [58, 26, 4], [4, 26, 4]), face([22, 30, 4], [40, 30, 4], [40, 41, 4], [22, 41, 4]), face([0, 0, 4], [62, 0, 4], [62, -12, 44], [0, -12, 44]), face([4, -1.4, 8], [58, -1.4, 8], [58, -10.8, 40], [4, -10.8, 40])]],
  ['Extension board', '', [...box(-6, 4, 0, 78, 24, 11), ...[8, 32, 56].flatMap(x => [ring(x, 16, 11, 8.5), ring(x - 3, 16, 11, 1.5), ring(x + 3, 16, 11, 1.5)])]],
  ['College ID', 'For entry verification.', [face([4, 20, 0], [48, 20, 0], [48, 20, 60], [4, 20, 60]), face([10, 20, 26], [28, 20, 26], [28, 20, 50], [10, 20, 50]), P([[10, 20, 17], [42, 20, 17]]), P([[10, 20, 9], [34, 20, 9]]), P([[34, 20, 46], [42, 20, 46]]), P([[34, 20, 38], [42, 20, 38]]), P([[22, 20, 60], [14, 20, 88], [38, 20, 88], [30, 20, 60]])]],
  ['Water bottle', '', [...can(26, 22, 0, 17, 58), ...can(26, 22, 58, 9, 8), ...can(26, 22, 66, 11, 10)]],
  ['Project hardware', 'Anything your build needs.', [...box(0, 0, 0, 58, 46, 4), ...box(18, 12, 4, 22, 22, 7), ...[0, 1, 2, 3].flatMap(i => [P([[40, 15 + i * 5, 4], [47, 15 + i * 5, 4]]), P([[21 + i * 5, 34, 4], [21 + i * 5, 41, 4]])]), ring(7, 7, 4, 2.6), ring(51, 7, 4, 2.6), ring(7, 39, 4, 2.6)]],
  ['Food', 'It is not provided. There are breaks for lunch, dinner and breakfast.', [...can(26, 22, 0, 23, 17), ...can(26, 22, 17, 23, 17), ...can(26, 22, 34, 23, 17), P([[2, 22, 40], [2, 22, 62], [26, 22, 74], [50, 22, 62], [50, 22, 40]])]],
];
