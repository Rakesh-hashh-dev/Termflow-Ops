// Rules from the Clerk setup, the app's account check and the database's row rules.
export const signIn = {
  id: 'sign-in',
  name: 'A student signs in',
  group: 'Students',
  runs: [
    {
      id: 'normal', name: 'Institute account',
      steps: [
        { at: '8:50', where: 'gate', secs: 6, route: 'hostel>gate', count: 1, carries: 'notice',
          title: 'A student goes to the gate', text: 'They choose “Continue with Google”. The app never sees their password.' },
        { at: '8:50', where: 'hostel', secs: 6, route: 'gate>hostel', count: 1, carries: 'notice',
          title: 'The gate hands over a pass', text: 'It is an institute account, so the app lets them in. The pass proves who they are.' },
        { at: '8:51', where: 'records', secs: 6, route: 'hostel>records', count: 4, carries: 'notice',
          title: 'Every request shows the pass', text: 'The app asks for their profile, attendance, friends and settings.' },
        { at: '8:51', where: 'records', secs: 5,
          title: 'The records hall checks each one', text: 'The rule sits in the database itself: no student can open a notice that belongs to someone else.' },
        { at: '8:51', where: 'hostel', secs: 7, route: 'records>hostel', count: 4, carries: 'timetable', lights: { updated: [10] },
          title: 'Their day appears', text: 'The app then reads the timetable again every 10 minutes while it stays open.' },
      ],
    },
    {
      id: 'other-account', name: 'Other account',
      steps: [
        { at: '8:50', where: 'gate', secs: 6, route: 'hostel>gate', count: 1, carries: 'notice',
          title: 'Someone uses a personal account', text: 'They pick a private address instead of their institute one.' },
        { at: '8:50', where: 'gate', secs: 6, trouble: { gate: 'wrong account' },
          title: 'They are turned away', text: 'They see which addresses are allowed and can try again.' },
      ],
    },
    {
      id: 'signed-out', name: 'Not signed in',
      steps: [
        { at: '8:50', where: 'records', secs: 6, route: 'hostel>records', count: 1, carries: 'notice', trouble: { records: 'no pass' },
          title: 'A request arrives without a pass', text: 'Student profiles and notices can’t be read without signing in.' },
        { at: '8:50', where: 'gate', secs: 5,
          title: 'Only the gate is open', text: 'A visitor sees the sign-in page and a few public pages about the app.' },
      ],
    },
  ],
};
