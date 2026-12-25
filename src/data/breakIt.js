import { brokenRun } from '../lib/broken.js';
import { DELIVERED, HALF, MESSAGE_PUSH, SECTION_A } from './people.js';

// What students and admins rely on, and what happens to it when a building is switched off.
// Checked against the PGP2 code: the app's saved copies, the edge functions and their time limits.
//
// `breaks`: the building that is off, the result (a key of RESULTS) and why. Of several, the worst
// one is shown, and the first one listed when they are equally bad.
//   text    always true while that building is off
//   alone   added only while nothing else holds this service up
//   unless  doesn't count while this other building is off too
//   route   the way that still works; otherwise the letters stop at the building
const TOLD = 'desk>records>post>hostel';

const SERVICES = [
  {
    title: 'Seeing the timetable', where: 'hostel', route: 'print>hostel', count: 4, carries: 'timetable', lights: { updated: [2, 9, 10, 17] },
    text: 'Apps load it straight from the print works, then add the admins’ changes from the records hall.',
    breaks: [
      { off: 'hostel', result: 'partly', text: 'Phones have no signal. The app opens with its saved timetable, marked as offline, but without the admins’ changes.' },
      { off: 'print', result: 'partly', text: 'The app says the refresh failed and shows the timetable it saved last. New changes from the sheet don’t arrive.' },
      { off: 'office', result: 'partly', text: 'The print works can’t read the sheet. Everyone keeps the last timetable that was printed.' },
      { off: 'records', result: 'partly', text: 'The timetable still loads, but an app opened now misses the admins’ changes, such as cancelled classes.' },
      { off: 'gate', result: 'partly', text: 'An app that is already open keeps working. One that is opened now may not get past the loading screen.' },
    ],
  },
  {
    title: 'News that a class has moved', where: 'hostel', route: 'print>desk>records>post>hostel', count: 9, carries: 'notice', lights: { delivered: DELIVERED },
    text: 'If the class is today or tomorrow, students in that section with push on hear within about 20 minutes of the edit.',
    breaks: [
      { off: 'office', result: 'stops', text: 'The sheet can’t be read, so there are no changes to announce.' },
      { off: 'print', result: 'waits', text: 'There is no change list to read.', alone: 'When the print works is back, it compares the sheet with its last copy and the notices go out then.' },
      { off: 'desk', result: 'waits', text: 'Nobody writes the notices.', alone: 'Once back, the desk looks at the last three hours of changes. Older ones are listed only in the app.' },
      { off: 'tower', result: 'waits', text: 'Nothing starts the notice desk.', alone: 'Once the tower is back, changes from the last three hours are picked up.' },
      { off: 'records', result: 'waits', text: 'The desk can’t look up who takes the class or save a notice.', alone: 'It tries again every 10 minutes, for changes up to three hours old.' },
      { off: 'post', result: 'waits', text: 'The notices are written and pile up.', alone: 'They go out if delivery is back within two hours. The app lists the change meanwhile.' },
      { off: 'hostel', result: 'waits', text: 'Phones have no signal. The push is held for up to six hours, or until the class starts.' },
    ],
  },
  {
    title: 'Class reminders', where: 'hostel', route: 'print>desk>records>post>hostel', count: 7, carries: 'notice', lights: { delivered: HALF },
    text: 'The reminder job runs every 5 minutes. Each student picks 15, 30 or 60 minutes before class.',
    breaks: [
      { off: 'records', result: 'stops', text: 'The job can’t look up who takes the class or save a reminder, so none are sent.' },
      { off: 'desk', result: 'stops', text: 'Nobody writes the reminders. One that is more than 15 minutes late is skipped, not sent afterwards.' },
      { off: 'tower', result: 'stops', text: 'Nothing starts the reminder job. One that is more than 15 minutes late is skipped, not sent afterwards.' },
      { off: 'post', result: 'waits', text: 'Reminders pile up.', alone: 'They still go out if delivery is back before the class starts.' },
      { off: 'hostel', result: 'waits', text: 'Phones have no signal. The reminder is held until the class starts, then dropped.' },
      { off: 'print', result: 'partly', route: TOLD, text: 'The job uses the copy in the records hall, so reminders go out. A change made after that copy was saved would be missed.' },
      { off: 'office', result: 'partly', route: TOLD, text: 'The job uses the last timetable that was printed, so reminders still go out.' },
    ],
  },
  {
    title: 'News that a class is cancelled', where: 'hostel', route: TOLD, count: 12, carries: 'notice', lights: { delivered: SECTION_A },
    text: 'An admin cancels a class for today or tomorrow, and its students with push on hear about 5 minutes later. Quiet hours don’t hold this back.',
    breaks: [
      { off: 'admin', result: 'stops', text: 'Nobody can cancel a class in the app.', alone: 'Cancellations that are already published still go out.' },
      { off: 'gate', result: 'stops', text: 'Admins need a fresh pass to publish, so nobody can cancel a class.', alone: 'Cancellations that are already published still go out.' },
      { off: 'records', result: 'waits', text: 'Cancellations are published and saved here, so none go out until the hall is back.', alone: 'Classes that have started by then are skipped.' },
      { off: 'desk', result: 'waits', text: 'Nobody writes the news.', alone: 'Each run checks today and tomorrow, so it is late rather than lost. Classes that have already started are skipped.' },
      { off: 'tower', result: 'waits', text: 'Nothing starts the job that writes the news.', alone: 'It catches up once the tower is back, except for classes that have already started.' },
      { off: 'post', result: 'waits', text: 'The news is written but not delivered.', alone: 'It waits up to two hours, or until the class starts. The app’s inbox has it meanwhile.' },
      { off: 'hostel', result: 'waits', text: 'Phones have no signal. The push is held for up to six hours, or until the class starts.' },
      { off: 'print', result: 'partly', route: TOLD, text: 'The job checks the saved copy of the timetable instead, so the news still goes out.' },
      { off: 'office', result: 'partly', route: TOLD, text: 'The job checks the last timetable that was printed, so the news still goes out.' },
    ],
  },
  {
    title: 'A message from an admin', where: 'hostel', route: 'admin>records>post>hostel', count: 8, carries: 'notice', lights: { delivered: MESSAGE_PUSH },
    text: 'It is saved in every chosen student’s inbox at once. Outside quiet hours, phones with push on buzz within a minute or so.',
    breaks: [
      { off: 'admin', result: 'stops', text: 'Nobody can write a new one.', alone: 'Messages that are already planned still go out.' },
      { off: 'gate', result: 'stops', text: 'Admins need a fresh pass to send, so no new message goes out.', alone: 'Messages that are already planned still do.' },
      { off: 'records', result: 'stops', text: 'The message can’t be saved, so it isn’t sent.' },
      { off: 'tower', result: 'waits', route: 'admin>records', text: 'It is in every inbox, but nothing starts the post office.', alone: 'The push goes out if the tower is back within two hours.' },
      { off: 'post', result: 'waits', text: 'It is in every inbox already.', alone: 'The push goes out if delivery is back within two hours.' },
      { off: 'hostel', result: 'waits', text: 'Phones have no signal. The push is held for up to 12 hours.' },
    ],
  },
  {
    title: 'Changes planned for later', where: 'records', route: 'admin>records', count: 1, carries: 'timetable',
    text: 'A job looks for due changes every minute, and checks each one again before it goes live.',
    breaks: [
      { off: 'records', result: 'waits', text: 'The plan is kept here.', alone: 'It goes live once the hall is back.' },
      { off: 'tower', result: 'waits', text: 'Nothing starts the job.', alone: 'The change goes live once the tower is back, unless someone changed the same thing meanwhile.' },
      { off: 'admin', result: 'partly', text: 'Changes that are already planned still go live. New ones can’t be added.' },
      { off: 'gate', result: 'partly', text: 'Changes that are already planned still go live. Without a pass, admins can’t add new ones.' },
    ],
  },
  {
    title: 'Signing in', where: 'gate', route: 'hostel>gate', count: 1, carries: 'notice',
    text: 'A student uses their institute Google account and gets a pass.',
    breaks: [
      { off: 'gate', result: 'stops', text: 'Nobody new gets in. An app that is already open keeps its timetable, but can’t save anything to the records hall.' },
      { off: 'hostel', result: 'stops', text: 'Signing in needs a signal.' },
      { off: 'records', result: 'partly', text: 'The gate lets them in. Their profile can’t load, so the app uses what this phone has saved.' },
    ],
  },
  {
    title: 'Pulling a timetable', where: 'hostel', route: 'hostel>registrar>hostel', count: 1, carries: 'timetable', lights: { updated: [10] },
    text: 'A student gets their own row of the roster and nobody else’s.',
    breaks: [
      { off: 'registrar', result: 'stops', text: 'The app says the service is unavailable. Courses that are already filled in stay.' },
      { off: 'records', result: 'stops', route: 'hostel>registrar', text: 'The rosters are kept in the same database, so the registrar has nothing to look in.' },
      { off: 'gate', result: 'stops', route: 'hostel>registrar', text: 'The registrar can’t confirm the student’s email, so it sends nothing back.' },
      { off: 'hostel', result: 'stops', text: 'The request needs a signal. Courses that are already filled in stay.' },
      { off: 'print', result: 'partly', text: 'The last roster that came in is used. Newer changes are missing.' },
      { off: 'office', result: 'partly', text: 'The registrar keeps the last roster it was sent.' },
    ],
  },
  {
    title: 'Marking attendance', where: 'records', route: 'hostel>records', count: 1, carries: 'notice',
    text: 'A student taps Present or Absent, and it is saved to their account.',
    breaks: [
      { off: 'records', result: 'waits', text: 'The mark is kept on the phone.', alone: 'It is sent the next time the app opens or another class is marked.' },
      { off: 'gate', result: 'waits', text: 'Without a fresh pass the hall won’t accept it, so the mark waits on the phone.' },
      { off: 'hostel', result: 'waits', text: 'The mark is kept on the phone and sent once there is a signal.' },
    ],
  },
  {
    title: 'Planning electives', where: 'bidflow', route: 'bidflow>hostel', count: 1, carries: 'sheet', lights: { updated: [6] },
    text: 'Juniors rank their choices from the course list. The plan itself is kept on their own phone.',
    breaks: [
      { off: 'bidflow', result: 'partly', text: 'The phone uses the last course list it saved. The plan was always on the phone.' },
      { off: 'hostel', result: 'partly', text: 'With no signal, planning carries on with the saved course list.' },
      { off: 'records', result: 'partly', text: 'New course lists come from the records hall. Until it’s back, phones use the last one they saved.' },
      { off: 'gate', result: 'partly', text: 'A plan that is already open carries on. Nobody new gets in.' },
      { off: 'admin', result: 'partly', text: 'The list stays as it is, because nobody can publish a new one.' },
    ],
  },
  {
    title: 'Telling the admins about faults', where: 'health', route: 'health>records>post>admin', count: 2, carries: 'notice',
    text: 'Every 15 minutes the health room checks that the print works answers and that the tower’s jobs are running.',
    breaks: [
      { off: 'health', result: 'stops', text: 'Nobody checks. A fault anywhere else goes unreported.' },
      { off: 'tower', result: 'stops', text: 'The tower starts the health check too. If the whole tower stops, nobody is told.' },
      { off: 'records', result: 'stops', text: 'The health room can’t read the list of jobs or save an alert.' },
      { off: 'post', result: 'waits', text: 'The alert is written but can’t be pushed.', alone: 'An admin sees it only on opening the app.' },
      { off: 'desk', result: 'partly', text: 'It sees that the tower rang, not what the desk did next. A desk that fails quietly can go unnoticed.' },
      { off: 'office', unless: 'print', result: 'partly', text: 'The print works still answers, so a sheet that can’t be read raises no alert.' },
      { off: 'admin', result: 'partly', text: 'The alert still reaches the admins’ phones, but the tools to act on it are missing.' },
      { off: 'gate', result: 'partly', text: 'The alert still reaches the admins’ phones, but they may not get in to act on it.' },
      { off: 'print', result: 'works', text: 'This is what it’s for. After two failed tries, the admins get a push that the print works is down.' },
    ],
  },
];

const rebuild = off => brokenRun(SERVICES, off);

export const breakIt = {
  id: 'break-it',
  name: 'Break it yourself',
  short: 'Break it yourself',
  group: 'The whole campus',
  rebuild,
  runs: [rebuild([])],
};
