// Rules from the Apps Script roster import, import-student-allocations and student-allocation.
export const pullTimetable = {
  id: 'pull-timetable',
  name: 'A student pulls their timetable',
  group: 'Students',
  runs: [
    {
      id: 'normal', name: 'First time',
      steps: [
        { at: '9:00', where: 'print', secs: 5, route: 'office>print', count: 3, carries: 'sheet',
          title: 'The rosters are read', text: 'Every 10 minutes the script reads who takes which course. It turns each email into a one-way code.' },
        { at: '9:00', where: 'registrar', secs: 6, route: 'print>registrar', count: 3, carries: 'sheet',
          title: 'The registrar locks them away', text: 'The roster travels separately from the public timetable. No student’s app can open it.' },
        { at: '14:05', where: 'registrar', secs: 6, route: 'hostel>registrar', count: 1, carries: 'notice',
          title: 'A student taps “Pull from timetable”', text: 'The request carries their sign-in, not a name or a roll number.' },
        { at: '14:05', where: 'gate', secs: 5, route: 'registrar>gate', count: 1, carries: 'notice',
          title: 'The gate confirms the email', text: 'The registrar asks the sign-in service for the student’s verified email, then finds the one row that matches it.' },
        { at: '14:05', where: 'hostel', secs: 7, route: 'registrar>hostel', count: 1, carries: 'timetable', lights: { updated: [10] },
          title: 'Their courses fill in', text: 'Only the matching row is sent back. The rest of the roster stays locked.' },
      ],
    },
    {
      id: 'roster-changes', name: 'Roster changes',
      steps: [
        { at: '16:20', where: 'office', secs: 4,
          title: 'The office moves a student', text: 'One student goes from Section A to Section B.' },
        { at: '16:30', where: 'registrar', secs: 7, route: 'office>print>registrar', count: 2, carries: 'sheet',
          title: 'A newer roster arrives', text: 'It is sent only because something changed. The registrar accepts a newer version and refuses an older one.' },
        { at: '18:10', where: 'hostel', secs: 7, route: 'registrar>hostel', count: 1, carries: 'timetable', lights: { updated: [10] },
          title: 'The app updates by itself', text: 'The student does nothing. A course they dropped or a section they chose by hand stays as they left it.' },
      ],
    },
    {
      id: 'import-fails', name: 'Import fails',
      steps: [
        { at: '16:30', where: 'registrar', secs: 6, route: 'print>registrar', count: 2, carries: 'sheet', trouble: { registrar: 'import failed' },
          title: 'The new roster doesn’t get in', text: 'The import doesn’t go through, so the registrar keeps the roster it already has.' },
        { at: '16:32', where: 'hostel', secs: 6, route: 'registrar>hostel', count: 1, carries: 'timetable', lights: { updated: [10] },
          title: 'Students still get the last good one', text: 'Pulling a timetable keeps working, without the newest change.' },
        { at: '16:40', where: 'registrar', secs: 6, route: 'print>registrar', count: 2, carries: 'sheet', fixed: ['registrar'],
          title: 'It is tried again', text: 'The script remembers only a successful import, so it sends the roster again 10 minutes later.' },
      ],
    },
  ],
};
