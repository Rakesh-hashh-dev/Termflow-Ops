// The guided tour: one change followed from building to building, in about a minute.
export const tour = {
  id: 'tour',
  name: 'Guided tour',
  runs: [{
    id: 'normal', name: 'Tour',
    steps: [
      { at: '10:02', where: 'office', secs: 7, close: true, sheet: 'moved',
        title: 'It starts with a sheet', text: 'The programme office keeps the timetable in a Google Sheet. Someone has just moved a class.' },
      { at: '10:10', where: 'print', secs: 7, close: true, route: 'office>print', count: 3, carries: 'sheet',
        title: 'The print works makes a copy', text: 'Every 10 minutes the sheet is read, compared with the last copy and printed as a timetable that apps can load.' },
      { at: '10:20', where: 'tower', secs: 6, close: true, ring: true,
        title: 'The clock tower keeps time', text: 'Nobody presses a button. The next jobs start when the tower rings for them.' },
      { at: '10:20', where: 'desk', secs: 7, close: true, route: 'print>desk', count: 1, carries: 'timetable',
        title: 'The notice desk spots the change', text: 'It works out who takes that class and writes a notice for each one with push turned on.' },
      { at: '10:20', where: 'records', secs: 7, close: true, route: 'desk>records', count: 12, carries: 'notice',
        title: 'The records hall files them', text: 'This is the database. It never saves the same notice twice, and it checks who is asking before it opens anything personal.' },
      { at: '10:21', where: 'post', secs: 7, close: true, route: 'records>post', count: 12, carries: 'notice', ring: true,
        title: 'The post office delivers', text: 'It respects quiet hours and each student’s settings, and tries again if a push fails.' },
      { at: '10:21', where: 'hostel', secs: 8, close: true, route: 'post>hostel', count: 9, carries: 'notice',
        lights: { delivered: [1, 3, 7, 8, 10, 13, 18, 20, 23], waiting: [4, 15], inbox: [12] },
        title: 'Phones light up', text: 'Nineteen minutes after the edit, most of those students have been told.' },
      { at: '10:30', where: 'health', secs: 6, close: true, ring: true,
        title: 'The health room watches it all', text: 'If a job stops or the print works goes down, the admins hear about it.' },
      { at: '10:31', where: 'admin', secs: 6, whole: true,
        title: 'That’s the campus', text: 'Pick a workflow to see it run, and then see what happens when something breaks.' },
    ],
  }],
};
