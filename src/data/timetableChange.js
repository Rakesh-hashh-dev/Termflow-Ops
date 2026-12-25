import { DELIVERED, INBOX, SECTION_A, WAITING } from './people.js';

// A class moves from noon to the afternoon. Times, limits and rules come from the PGP2
// code (Apps Script feed, schedule-diff, dispatch, health-monitor). The class and the
// students are made up.
//
// A step: `at` the campus clock, `where` the building in focus, `secs` on screen.
//   route/count/carries  letters on a road ('sheet' | 'timetable' | 'notice'); 'a>b>c' joins roads
//   ring                 the clock tower starts this job
//   lights               phones that light up: { delivered, waiting, inbox, updated }
//   lit                  phones already lit when the step begins, same shape
//   sheet/pile/trouble   what stays changed from this step on; `fixed` ends a trouble
//   close/whole          the camera moves in on the building, or shows all of the campus (guided tour)
//   result               how it ended, shown as a tag: a key of RESULTS in results.js
//   off                  buildings that are switched off (break it yourself)
const edit = {
  at: '10:02', where: 'office', secs: 4, sheet: 'moved',
  title: 'The office moves a class',
  text: 'Services Marketing, Section A, goes from 12:00 to 14:30 today.',
};
const print = {
  at: '10:10', where: 'print', secs: 5, route: 'office>print', count: 3, carries: 'sheet',
  title: 'The timetable is reprinted',
  text: 'It compares the sheet with its last copy and adds one line to the change list.',
};
const open = {
  at: '10:11', where: 'hostel', secs: 6, route: 'print>hostel', count: 4, carries: 'timetable', lights: { updated: [2, 9, 10, 17] },
  title: 'Apps load the new timetable',
  text: 'They check when they open and every 10 minutes after that. The timetable and the list of changes never wait for a push notification.',
};
const find = {
  at: '10:20', where: 'desk', secs: 5, route: 'print>desk', count: 1, carries: 'timetable', ring: true,
  title: 'The notice desk finds the change',
  text: 'It looks up who takes Services Marketing in Section A and has push notifications turned on: 12 students.',
};
const save = {
  at: '10:20', where: 'records', secs: 5, route: 'desk>records', count: 12, carries: 'notice',
  title: 'One notice is saved per student',
  text: 'Each of the 12 can become a push. The records hall refuses a second copy of the same notice.',
};

export const timetableChange = {
  id: 'timetable-change',
  name: 'A class moves to the afternoon',
  group: 'Students',
  runs: [
    {
      id: 'normal', name: 'Normal day',
      steps: [edit, print, open, find, save,
        { at: '10:21', where: 'post', secs: 5, route: 'records>post', count: 12, carries: 'notice', ring: true,
          title: 'The post office checks settings', text: 'Two students are in quiet hours, and one has turned this kind of push off.' },
        { at: '10:21', where: 'hostel', secs: 7, route: 'post>hostel', count: 9, carries: 'notice',
          lights: { delivered: DELIVERED, waiting: WAITING, inbox: INBOX },
          title: 'Phones light up', text: 'Nine pushes arrive, 19 minutes after the edit. Two wait up to two hours for quiet hours to end. One student sees it in the app only.' },
      ],
    },
    {
      id: 'feed-down', name: 'Print works is down',
      steps: [{ ...edit, at: '10:12' },
        { at: '10:20', where: 'print', secs: 5, trouble: { print: 'not answering' },
          title: 'The print works doesn’t answer', text: 'Google is unreachable, so no new timetable is printed.' },
        { at: '10:21', where: 'hostel', secs: 5,
          title: 'Apps show their saved copy', text: 'Students still see a timetable, but it has the old time.' },
        { at: '10:30', where: 'desk', secs: 5, ring: true,
          title: 'The notice desk skips this run', text: 'Without the print works there is no change list to read. It tries again in 10 minutes.' },
        { at: '10:30', where: 'health', secs: 6, route: 'health>records', count: 2, carries: 'notice', ring: true,
          title: 'The health check notices', text: 'It tries the print works twice, then saves an alert for each admin who gets them.' },
        { at: '10:31', where: 'admin', secs: 6, route: 'records>post>admin', count: 2, carries: 'notice', ring: true,
          title: 'The admins get a push', text: 'Students are not told. If the print works stays down, the alert repeats about every 3 hours.' },
      ],
    },
    {
      id: 'push-paused', name: 'Push is paused',
      steps: [edit, print, open, find, save,
        { at: '10:21', where: 'post', secs: 6, route: 'records>post', count: 12, carries: 'notice', ring: true, pile: true, trouble: { post: 'paused' },
          title: 'Notices wait at the post office', text: 'An admin has switched delivery off, so nothing is sent.' },
        { at: '10:22', where: 'hostel', secs: 6, lights: { inbox: SECTION_A },
          title: 'The app still shows the change', text: 'The app’s bell lists it straight from the print works. Delivery can retry for up to 2 hours, subject to quiet hours and push settings.' },
      ],
    },
    {
      id: 'many-edits', name: 'Many edits at once',
      steps: [
        { ...edit, sheet: 'rearranged', title: 'The office rearranges two days', text: 'Sixteen classes move to free slots, today and tomorrow.' },
        { ...print, count: 8, text: 'The change list gets 16 new lines.' },
        open,
        { ...find, count: 8, trouble: { desk: 'holding back' }, title: 'The notice desk holds back',
          text: 'More than 12 eligible additions or moves for today or tomorrow look like a tidy-up. This run skips the batch.' },
        { at: '10:21', where: 'hostel', secs: 5,
          title: 'No phone buzzes', text: 'The new timetable is in the app. An admin can send one summary message instead.' },
      ],
    },
  ],
};
