import { MESSAGE_NO_PUSH as NO_PUSH, MESSAGE_PUSH as PUSH, without } from './people.js';

// Rules from send-push, dispatch-scheduled-pushes and dispatch.
// Everyone chosen gets the message in the app; a push needs push turned on.
const ALL = PUSH.length + NO_PUSH.length;
const QUIET = [13, 15];
const AWAKE = without(PUSH, QUIET);

export const adminMessage = {
  id: 'admin-message',
  name: 'An admin sends a message',
  group: 'Admins',
  runs: [
    {
      id: 'normal', name: 'Send now',
      steps: [
        { at: '16:00', where: 'admin', secs: 5,
          title: 'An admin writes a message', text: 'A title of up to 80 characters, a message of up to 200, and an audience. This one goes to 12 chosen students.' },
        { at: '16:00', where: 'records', secs: 6, route: 'admin>records', count: ALL, carries: 'notice',
          title: 'One copy is saved per student', text: 'All 12 can read it in the app straight away.' },
        { at: '16:01', where: 'hostel', secs: 8, route: 'records>post>hostel', count: PUSH.length, carries: 'notice', ring: true, lights: { delivered: PUSH, inbox: NO_PUSH },
          title: 'Eight phones buzz', text: 'Four students never turned push on. For them it stays in the inbox.' },
      ],
    },
    {
      id: 'scheduled', name: 'Send later',
      steps: [
        { at: '16:00', where: 'records', secs: 6, route: 'admin>records', count: 1, carries: 'notice',
          title: 'The message is planned for 18:00', text: 'It goes through the same review as other changes, then waits in the records hall.' },
        { at: '18:00', where: 'tower', secs: 5, ring: true,
          title: 'The clock tower strikes six', text: 'A job checks for planned messages every minute.' },
        { at: '18:00', where: 'records', secs: 5,
          title: 'The copies are written now', text: 'One for each of the 12 students. The plan is then removed, so it can’t go out twice.' },
        { at: '18:01', where: 'hostel', secs: 8, route: 'records>post>hostel', count: PUSH.length, carries: 'notice', ring: true, lights: { delivered: PUSH, inbox: NO_PUSH },
          title: 'It arrives like any other', text: 'Eight pushes, and four in the inbox only.' },
      ],
    },
    {
      id: 'quiet-hours', name: 'Quiet hours',
      steps: [
        { at: '21:30', where: 'records', secs: 6, route: 'admin>records', count: ALL, carries: 'notice',
          title: 'A message goes out late', text: 'Two of the 12 students have quiet hours from 21:00 to 7:00.' },
        { at: '21:31', where: 'hostel', secs: 8, route: 'records>post>hostel', count: AWAKE.length, carries: 'notice', ring: true, lights: { delivered: AWAKE, waiting: QUIET, inbox: NO_PUSH },
          title: 'Two phones stay silent', text: 'The post office holds those two back and tries again every minute.' },
        { at: '23:31', where: 'hostel', secs: 6, lit: { delivered: AWAKE, inbox: [...NO_PUSH, ...QUIET] },
          title: 'After two hours it stops trying', text: 'The push is dropped, but the message is still in their inbox in the morning.' },
      ],
    },
  ],
};
