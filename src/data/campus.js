// The campus map. `at` is [x, z] on the ground; `h` is where the label sits. `short` is for tight spots.
// The descriptions are checked against the PGP2 code.
export const STATIONS = {
  office: {
    name: 'Programme office', short: 'Programme', tech: 'Google Sheet', at: [-9, 6], h: 2.5,
    text: 'Where the timetable is written. The app’s classes, rooms and course lists start from this sheet.',
    facts: { Runs: 'Whenever the office edits it', 'Passes on': 'Classes, rooms, times and rosters' },
  },
  print: {
    name: 'Print works', tech: 'Apps Script feed', at: [-9, -3], h: 3.1,
    text: 'Reads the whole sheet, compares it with the last copy and prints a new timetable with a list of what changed.',
    facts: { Runs: 'Every 10 minutes', Reads: 'The Google Sheet', 'If it stops': 'Apps keep showing the last timetable they saved' },
  },
  desk: {
    name: 'Notice desk', tech: 'Supabase edge functions', at: [-1, -3], h: 2.6,
    text: 'Two jobs work here. One writes notices about moved and added classes. The other writes reminders and tells students when an admin cancels a class.',
    facts: { Runs: 'Changes every 10 minutes, reminders every 5', 'Writes to': 'Students with push on. Clash notes also go to those without', 'If the print works is down': 'Reminders use a saved copy; change notices wait' },
  },
  records: {
    name: 'Records hall', short: 'Records', tech: 'Supabase database', at: [-1, 5], h: 3,
    text: 'Keeps notices, profiles, attendance and what the admins have published. It checks who is asking before it opens anything personal.',
    facts: { Keeps: 'Notices for 30 days', Prevents: 'The same notice being saved twice' },
  },
  post: {
    name: 'Post office', tech: 'Edge function, web push', at: [7, 5], h: 2.7,
    text: 'The only place that sends a push. It checks each student’s settings and quiet hours first.',
    facts: { Runs: 'Every minute', 'Tries again': 'For up to 2 hours', 'If it stops': 'Students still see their notices inside the app' },
  },
  hostel: {
    name: 'Hostel', tech: 'Students’ phones', at: [7, -4], h: 4.3,
    text: 'Each window is one student’s phone. It lights up when something reaches that student.',
    facts: { Gets: 'Push notifications, and notices inside the app', 'Also reads': 'The timetable, straight from the print works' },
  },
  tower: {
    name: 'Clock tower', tech: 'pg_cron', at: [-4, -5.7], h: 6,
    text: 'Starts the jobs on time. A ring spreads from it when a job begins.',
    facts: { Starts: 'Notices, reminders, delivery, planned changes and health checks', 'Does not start': 'The print works, which has its own timer at Google' },
  },
  health: {
    name: 'Health room', short: 'Health', tech: 'Supabase edge function', at: [11.2, 1.5], h: 1.9,
    text: 'Checks that the print works answers and that no job has stopped. If something is wrong, it tells the admins.',
    facts: { Runs: 'Every 15 minutes', Tells: 'Admins only, never students', Repeats: 'About every 3 hours while the problem lasts' },
  },
  admin: {
    name: 'Admin office', short: 'Admin', tech: 'Admin tools', at: [3.1, -1], h: 2.4,
    text: 'Where admins change classes, send messages and publish the elective list. Every change is checked again by the database.',
    facts: { Publishes: 'Now, or at a planned time', Gets: 'Health alerts', 'Can pause': 'All pushes at once' },
  },
  registrar: {
    name: 'Registrar', tech: 'Private roster tables', at: [-4.4, 9], h: 1.9,
    text: 'Keeps the course rosters apart from the public timetable. A student gets their own row and nobody else’s.',
    facts: { Keeps: 'Emails only as one-way codes', Updates: 'When the office changes a roster' },
  },
  gate: {
    name: 'Main gate', short: 'Gate', tech: 'Clerk sign-in', at: [3.1, 9.7], h: 2,
    text: 'Students sign in here with their institute Google account. The pass they get goes with every request to the records hall.',
    facts: { 'Sign in with': 'An institute Google account', 'Never sees': 'Anyone’s Google password' },
  },
  bidflow: {
    name: 'BidFlow hall', short: 'BidFlow', tech: 'BidFlow', at: [10.2, 8.6], h: 2.1,
    text: 'Where juniors plan their electives: ranked first choices, backups, credits, major and minor.',
    facts: { 'Checks for a new list': 'Every minute while open', 'Does not do': 'Place bids or hand out seats' },
  },
};

// Paths along the roads, usable in both directions. Each starts and ends at the building it names.
export const ROUTES = {
  'office>print': [[-9, 6], [-9, -3]],
  'print>desk': [[-9, -3], [-1, -3]],
  'print>hostel': [[-9, -3], [-9, -8], [7, -8], [7, -4]],
  'print>registrar': [[-9, -3], [-4.4, -3], [-4.4, 9]],
  'desk>records': [[-1, -3], [-1, 5]],
  'records>post': [[-1, 5], [7, 5]],
  'post>hostel': [[7, 5], [7, -4]],
  'post>admin': [[7, 5], [7, 1.5], [3.1, 1.5], [3.1, -1]],
  'health>records': [[11.2, 1.5], [-1, 1.5], [-1, 5]],
  'admin>records': [[3.1, -1], [3.1, 1.5], [-1, 1.5], [-1, 5]],
  'admin>bidflow': [[3.1, -1], [3.1, 8], [10.2, 8], [10.2, 8.6]],
  'hostel>records': [[7, -4], [7, 1.5], [-1, 1.5], [-1, 5]],
  'hostel>registrar': [[7, -4], [7, 1.5], [-4.4, 1.5], [-4.4, 9]],
  'hostel>gate': [[7, -4], [7, 1.5], [3.1, 1.5], [3.1, 9.7]],
  'hostel>bidflow': [[7, -4], [7, 1.5], [3.1, 1.5], [3.1, 8], [10.2, 8], [10.2, 8.6]],
  'registrar>gate': [[-4.4, 9], [-4.4, 8], [3.1, 8], [3.1, 9.7]],
  'gate>bidflow': [[3.1, 9.7], [3.1, 8], [10.2, 8], [10.2, 8.6]],
};

export const PHONES = 24;
export const MAX_LETTERS = 12;
