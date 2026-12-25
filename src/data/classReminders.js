import { HALF, HOUR, QUARTER, SECTION_A } from './people.js';

// Rules from class-reminders and dispatch: lead times of 15, 30 or 60 minutes (30 unless
// changed), a run every 5 minutes, and a saved timetable for when the feed is down.

export const classReminders = {
  id: 'class-reminders',
  name: 'A class is about to start',
  group: 'Students',
  runs: [
    {
      id: 'normal', name: 'Normal day',
      steps: [
        { at: '11:00', where: 'desk', secs: 6, route: 'print>desk', count: 1, carries: 'timetable', ring: true,
          title: 'The reminder job looks ahead', text: 'Every 5 minutes it reads the timetable. Services Marketing starts at 12:00, an hour from now.' },
        { at: '11:00', where: 'records', secs: 5, route: 'desk>records', count: 3, carries: 'notice',
          title: 'Three students asked for an hour', text: 'Each student picks 15, 30 or 60 minutes. Only the 60-minute group gets a notice now.' },
        { at: '11:01', where: 'hostel', secs: 7, route: 'records>post>hostel', count: 3, carries: 'notice', ring: true, lights: { delivered: HOUR },
          title: 'The first phones buzz', text: 'The post office sends them within a minute. Quiet hours never hold back a class reminder.' },
        { at: '11:31', where: 'hostel', secs: 7, route: 'records>post>hostel', count: 7, carries: 'notice', ring: true, lit: { delivered: HOUR }, lights: { delivered: HALF },
          title: 'Half an hour to go', text: 'Seven more get theirs. Thirty minutes is the setting for anyone who never changed it.' },
        { at: '11:46', where: 'hostel', secs: 7, route: 'records>post>hostel', count: 2, carries: 'notice', ring: true, lit: { delivered: [...HOUR, ...HALF] }, lights: { delivered: QUARTER },
          title: 'The last two', text: 'All 12 students have now had one reminder each. The records hall refuses a second copy.' },
      ],
    },
    {
      id: 'feed-down', name: 'Print works is down',
      steps: [
        { at: '11:25', where: 'print', secs: 5, trouble: { print: 'not answering' },
          title: 'The print works stops answering', text: 'Google is unreachable, so the live timetable can’t be read.' },
        { at: '11:30', where: 'desk', secs: 6, route: 'records>desk', count: 1, carries: 'timetable', ring: true,
          title: 'The reminder job uses a saved copy', text: 'Each good run leaves a copy of the timetable in the records hall. The job waits 8 seconds for the print works, then reads that copy.' },
        { at: '11:30', where: 'records', secs: 5, route: 'desk>records', count: 7, carries: 'notice',
          title: 'Reminders are written as usual', text: 'Seven students want 30 minutes’ notice of the 12:00 class.' },
        { at: '11:31', where: 'hostel', secs: 7, route: 'records>post>hostel', count: 7, carries: 'notice', ring: true, lights: { delivered: HALF },
          title: 'Phones buzz on time', text: 'Students don’t notice the outage. The weak spot: a change the office made after that copy was saved would be missed.' },
      ],
    },
    {
      id: 'cancelled', name: 'Class is cancelled',
      steps: [
        { at: '9:42', where: 'admin', secs: 5, route: 'admin>records', count: 1, carries: 'timetable',
          title: 'An admin cancels the class', text: 'The cancellation is published and saved in the records hall.' },
        { at: '9:45', where: 'desk', secs: 5, route: 'records>desk', count: 1, carries: 'timetable', ring: true,
          title: 'The reminder job sees it', text: 'On each run it checks for cancelled classes today and tomorrow.' },
        { at: '9:46', where: 'hostel', secs: 8, route: 'desk>records>post>hostel', count: 12, carries: 'notice', ring: true, lights: { delivered: SECTION_A },
          title: 'The section is told', text: 'All 12 students get “cancelled today”. Like reminders, this ignores quiet hours.' },
        { at: '11:00', where: 'desk', secs: 6, ring: true,
          title: 'No reminder is written', text: 'A cancelled class drops out before reminders are worked out, so nobody is sent to an empty room.' },
      ],
    },
  ],
};
