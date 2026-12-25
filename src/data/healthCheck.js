// Mirrors the timer, two feed probes and alert deduplication in health-monitor.
const start = {
  at: '10:30',
  where: 'health',
  secs: 5,
  ring: true,
  title: 'The health check starts',
  text: 'Every 15 minutes the health room checks job starts and the timetable feed. A timer start alone cannot confirm that a job finished.',
};
const probe = {
  at: '10:30',
  where: 'print',
  secs: 5,
  title: 'The first probe times out',
  text: 'The feed has up to 15 seconds to answer. A slow first response can happen while the service warms up.',
  trouble: { print: 'checking again' },
};
const quiet = {
  at: '10:30',
  where: 'health',
  secs: 5,
  title: 'No alert is needed',
  text: 'No problems were found in this check. Nothing is sent to students or admins.',
};
export const healthCheck = {
  id: 'health-check',
  name: 'An admin checks service health',
  group: 'Admins',
  runs: [
    {
      id: 'normal',
      name: 'All clear',
      steps: [
        start,
        {
          at: '10:30',
          where: 'print',
          secs: 5,
          title: 'The feed responds',
          text: 'The print works returns a usable timetable on the first try.',
        },
        quiet,
      ],
    },
    {
      id: 'retry',
      name: 'Slow first response',
      steps: [
        start,
        probe,
        {
          at: '10:30',
          where: 'print',
          secs: 5,
          fixed: ['print'],
          title: 'The second probe succeeds',
          text: 'The feed responds within the second 15-second window. A single timeout does not raise a feed alert.',
        },
        quiet,
      ],
    },
    {
      id: 'outage',
      name: 'Feed outage',
      steps: [
        start,
        probe,
        {
          at: '10:30',
          where: 'health',
          secs: 5,
          trouble: { print: 'unreachable' },
          title: 'Both attempts fail',
          text: 'The health room adds the unreachable feed to the current list of problems.',
        },
        {
          at: '10:30',
          where: 'records',
          secs: 5,
          route: 'health>records',
          count: 2,
          carries: 'notice',
          title: 'Two admin alerts are saved',
          text: 'Two active admins receive alerts in this example. The configured recipient list takes priority when present.',
        },
        {
          at: '10:31',
          where: 'admin',
          secs: 5,
          ring: true,
          route: 'records>post>admin',
          count: 2,
          carries: 'notice',
          title: 'Delivery checks both alerts',
          text: 'The post office attempts eligible pushes. Students do not receive this operational alert.',
        },
        {
          at: '10:45',
          where: 'health',
          secs: 6,
          ring: true,
          title: 'The same incident is still open',
          text: 'The same set of problems in the same three-hour window does not create duplicate alerts. A different set can trigger a new alert.',
        },
      ],
    },
  ],
};
