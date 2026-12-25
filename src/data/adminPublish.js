import { SECTION_A } from './people.js';

// Rules from the admin publishing functions, apply-scheduled-config and class-reminders.
const told = {
  where: 'hostel', secs: 8, route: 'desk>records>post>hostel', count: 12, carries: 'notice', ring: true, lights: { delivered: SECTION_A },
};

export const adminPublish = {
  id: 'admin-publish',
  name: 'An admin cancels a class',
  group: 'Admins',
  runs: [
    {
      id: 'normal', name: 'Publish now',
      steps: [
        { at: '15:00', where: 'admin', secs: 5,
          title: 'The change starts as a draft', text: 'The admin cancels a class. Students see nothing yet, and the draft saves itself.' },
        { at: '15:02', where: 'admin', secs: 5,
          title: 'It is reviewed first', text: 'The review compares the draft with what is live now. If another admin changed the same thing, one version must be chosen.' },
        { at: '15:03', where: 'records', secs: 6, route: 'admin>records', count: 1, carries: 'timetable',
          title: 'The database has the last word', text: 'It checks the admin’s role and that nothing changed since the review. Only then does the change go live.' },
        { at: '15:05', where: 'desk', secs: 5, route: 'records>desk', count: 1, carries: 'timetable', ring: true,
          title: 'The next run finds it', text: 'The reminder job looks for cancelled classes today and tomorrow, every 5 minutes.' },
        { at: '15:06', ...told,
          title: 'The section is told', text: 'Twelve pushes, three minutes after publishing. An app that is already open shows the cancelled class after a reload.' },
      ],
    },
    {
      id: 'scheduled', name: 'Publish later',
      steps: [
        { at: '6:40', where: 'records', secs: 6, route: 'admin>records', count: 1, carries: 'timetable',
          title: 'The admin picks a time', text: 'The change is reviewed now and waits in the records hall until 7:00.' },
        { at: '7:00', where: 'tower', secs: 5, ring: true,
          title: 'The clock tower starts it', text: 'A job looks for due changes every minute. The admin doesn’t have to be awake.' },
        { at: '7:00', where: 'records', secs: 6,
          title: 'Everything is checked again', text: 'If the admin lost their role, it fails. If someone changed the same area, it waits for a new review.' },
        { at: '7:06', ...told,
          title: 'The section is told', text: 'The reminder job finds the cancelled class at 7:05, and the pushes follow a minute later.' },
      ],
    },
    {
      id: 'two-admins', name: 'Two admins at once',
      steps: [
        { at: '15:00', where: 'admin', secs: 5,
          title: 'Two admins review the timetable', text: 'Both start from the same published version.' },
        { at: '15:03', where: 'records', secs: 6, route: 'admin>records', count: 1, carries: 'timetable',
          title: 'The first one publishes', text: 'The timetable gets a new version number.' },
        { at: '15:04', where: 'records', secs: 6, route: 'admin>records', count: 1, carries: 'timetable', trouble: { admin: 'review again' },
          title: 'The second one is refused', text: 'Their review was based on the old number, so nothing is overwritten.' },
        { at: '15:06', where: 'admin', secs: 5, fixed: ['admin'],
          title: 'They compare and publish again', text: 'A new review adds the first admin’s change to theirs. Both edits can stay.' },
      ],
    },
  ],
};
