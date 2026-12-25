// The same day as in fullDay.js, seen from one phone at a time. `me` is that phone's window.
const TOLD = 'desk>records>post>hostel';
const reaches = me => ({ where: 'hostel', secs: 6, count: 1, carries: 'notice', lights: { delivered: [me] }, result: 'delivered' });

const PLANNER = 10, LATE = 15, NO_PUSH = 0, OTHER_SECTION = 11;

export const oneStudent = {
  id: 'one-student',
  name: 'Follow one student',
  short: 'Follow a student',
  group: 'The whole campus',
  choose: 'Which student',
  runs: [
    {
      id: 'planner', name: 'The planner', me: PLANNER,
      note: 'Section A. Push on, reminders 60 minutes before, morning summary on.',
      steps: [
        { at: '7:21', ...reaches(PLANNER), route: TOLD, ring: true,
          title: 'A morning summary', text: 'They asked for one. It lists the day’s classes in a single push.' },
        { at: '10:11', where: 'hostel', secs: 6, route: 'print>hostel', count: 1, carries: 'timetable', lights: { updated: [PLANNER] }, result: 'updated',
          title: 'A new time in the app', text: 'Services Marketing has moved from 12:00 to 14:30. The app was open and picked it up by itself.' },
        { at: '10:21', ...reaches(PLANNER), route: TOLD, ring: true,
          title: 'A push about the move', text: 'They take that section, push is on and they have no quiet hours. Nothing holds it back.' },
        { at: '13:31', ...reaches(PLANNER), route: TOLD, ring: true,
          title: 'A reminder, an hour ahead', text: 'It is worked out from the new time, not from the old one.' },
        { at: '16:46', ...reaches(PLANNER), route: 'admin>records>post>hostel',
          title: 'A message from an admin', text: 'It went to 12 chosen students, and they are one of them.' },
        { at: '20:01', where: 'desk', secs: 5, ring: true, result: 'nothing',
          title: 'No clash note', text: 'In the evening, students the office has listed for a clash tomorrow are told what to do. This one isn’t listed.' },
      ],
    },
    {
      id: 'late-riser', name: 'The late riser', me: LATE,
      note: 'Section A. Push on, the usual 30-minute reminders, quiet hours from 22:00 to 11:00.',
      steps: [
        { at: '7:20', where: 'desk', secs: 5, ring: true, result: 'nothing',
          title: 'No morning summary', text: 'It is off until a student turns it on.' },
        { at: '10:21', where: 'post', secs: 6, route: 'desk>records>post', count: 1, carries: 'notice', ring: true, lights: { waiting: [LATE] }, result: 'waiting',
          title: 'The move has to wait', text: 'It’s still quiet hours, so the post office holds the push. Anyone who opens the app sees the change there.' },
        { at: '11:00', ...reaches(LATE), route: 'post>hostel', ring: true,
          title: 'The push arrives', text: 'The post office tries every minute, for up to two hours. This one waited 39 minutes.' },
        { at: '14:01', ...reaches(LATE), route: TOLD, ring: true,
          title: 'A reminder, half an hour ahead', text: 'Class reminders ignore quiet hours, so even an early class would have buzzed.' },
        { at: '16:46', ...reaches(LATE), route: 'admin>records>post>hostel',
          title: 'A message from an admin', text: 'It is outside quiet hours, so it arrives within a minute or so.' },
        { at: '22:00', where: 'post', secs: 6, route: 'hostel>records>post', count: 1, carries: 'notice', lights: { waiting: [LATE] }, result: 'waiting',
          title: 'A friend request, at bedtime', text: 'Quiet hours have just begun, so the push is held back.' },
        { at: '24:00', where: 'hostel', secs: 6, lights: { inbox: [LATE] }, result: 'inbox',
          title: 'The push is dropped', text: 'Two hours are up. The request is still in the app in the morning.' },
      ],
    },
    {
      id: 'no-push', name: 'Push turned off', me: NO_PUSH,
      note: 'Section A. Never turned push on.',
      steps: [
        { at: '8:30', where: 'hostel', secs: 6, route: 'print>hostel', count: 1, carries: 'timetable', lights: { updated: [NO_PUSH] }, result: 'updated',
          title: 'They open the app', text: 'It checks for a new timetable when it opens and every 10 minutes after that. This doesn’t need push.' },
        { at: '10:20', where: 'desk', secs: 6, route: 'print>desk', count: 1, carries: 'timetable', ring: true, result: 'nothing',
          title: 'No notice about the move', text: 'For a moved class, the notice desk writes only to students with push on.' },
        { at: '10:31', where: 'hostel', secs: 6, route: 'print>hostel', count: 1, carries: 'timetable', lights: { inbox: [NO_PUSH] }, result: 'inbox',
          title: 'The bell shows it anyway', text: 'The app’s list of changes comes straight from the print works.' },
        { at: '14:00', where: 'desk', secs: 5, ring: true, result: 'nothing',
          title: 'No class reminder', text: 'Reminders are written only for students with push on. This one has to look at the app.' },
        { at: '16:45', where: 'hostel', secs: 6, route: 'admin>records>hostel', count: 1, carries: 'notice', lights: { inbox: [NO_PUSH] }, result: 'inbox',
          title: 'A message from an admin', text: 'Admin messages are saved for everyone they are sent to, with or without push.' },
      ],
    },
    {
      id: 'section-b', name: 'Section B', me: OTHER_SECTION,
      note: 'Section B. Push on, everything else as it comes.',
      steps: [
        { at: '7:06', ...reaches(OTHER_SECTION), route: TOLD, ring: true,
          title: 'A class is cancelled', text: 'An admin planned it the night before. It would arrive even in quiet hours.' },
        { at: '10:20', where: 'desk', secs: 6, route: 'print>desk', count: 1, carries: 'timetable', ring: true, result: 'nothing',
          title: 'No push about Section A', text: 'Services Marketing moved for Section A only, and the desk checks the section. The app’s own list goes by course, so the move is listed there.' },
        { at: '16:01', ...reaches(OTHER_SECTION), route: TOLD, ring: true,
          title: 'A reminder for their own class', text: 'Section B meets at 16:30. Nobody changed the setting, so it comes 30 minutes before.' },
        { at: '16:45', where: 'admin', secs: 5, route: 'admin>records', count: 1, carries: 'notice', result: 'nothing',
          title: 'A message for someone else', text: 'The admin chose 12 students, and this one isn’t among them.' },
      ],
    },
  ],
};
