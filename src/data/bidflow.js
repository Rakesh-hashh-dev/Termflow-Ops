// Rules from BidFlow. It is a planner: it never submits a bid and doesn't allocate courses.
export const bidflow = {
  id: 'bidflow',
  name: 'A junior plans their electives',
  group: 'Juniors',
  runs: [
    {
      id: 'normal', name: 'Making a plan',
      steps: [
        { at: '10:00', where: 'bidflow', secs: 6, route: 'admin>bidflow', count: 3, carries: 'sheet',
          title: 'An admin publishes the course list', text: 'It comes from a sheet. The admin sees what was added, changed or removed before it goes live.' },
        { at: '18:30', where: 'gate', secs: 6, route: 'hostel>gate', count: 1, carries: 'notice',
          title: 'A junior signs in', text: 'A verified institute email is enough. They don’t need a timetable yet.' },
        { at: '18:31', where: 'bidflow', secs: 6, route: 'gate>bidflow', count: 1, carries: 'notice',
          title: 'They rank their first choices', text: 'Backups go in a second list. Only first choices count towards credits.' },
        { at: '18:40', where: 'bidflow', secs: 6,
          title: 'The plan is checked as they go', text: 'It shows whether the credits fit the term’s range. The area with the most credits becomes the major, and the next one the minor.' },
        { at: '18:45', where: 'hostel', secs: 7, route: 'bidflow>hostel', count: 1, carries: 'timetable', lights: { updated: [6] },
          title: 'The plan stays on their phone', text: 'BidFlow helps them decide. It doesn’t place bids, so nothing is sent to the institute.' },
      ],
    },
    {
      id: 'list-changes', name: 'Course list changes',
      steps: [
        { at: '19:10', where: 'bidflow', secs: 6, route: 'admin>bidflow', count: 2, carries: 'sheet',
          title: 'A course is taken off the list', text: 'The admin publishes a new version while juniors are planning.' },
        { at: '19:11', where: 'hostel', secs: 7, route: 'bidflow>hostel', count: 1, carries: 'sheet', lights: { updated: [6] },
          title: 'Open plans catch up', text: 'BidFlow checks for a new list every minute while it is on screen.' },
        { at: '19:11', where: 'bidflow', secs: 6,
          title: 'The missing course is pointed out', text: 'It no longer counts towards the credits. The rest of the plan stays as it was.' },
      ],
    },
    {
      id: 'offline', name: 'No internet',
      steps: [
        { at: '21:00', where: 'bidflow', secs: 5, trouble: { bidflow: 'can’t be reached' },
          title: 'The connection drops', text: 'The course list can’t be checked for changes.' },
        { at: '21:00', where: 'hostel', secs: 6,
          title: 'Planning carries on', text: 'The phone uses the last list it saved and says so. The plan itself was always on the phone.' },
        { at: '21:20', where: 'records', secs: 6, route: 'hostel>records', count: 1, carries: 'notice', fixed: ['bidflow'],
          title: 'Back online, a copy can be kept', text: 'A backup in their account is optional. The student decides when to save one.' },
      ],
    },
  ],
};
