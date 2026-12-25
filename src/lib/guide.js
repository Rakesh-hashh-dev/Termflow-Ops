import { STATIONS } from '../data/campus.js';
import { FLOWS } from '../data/workflows.js';
import { RESULTS } from '../data/results.js';
import { service, report } from './insights.js';

export function directory(query) {
  const words = query.toLowerCase().trim().split(/\s+/);
  const match = (text) => words.every((w) => text.toLowerCase().includes(w));
  return [
    ...Object.entries(STATIONS).map(([id, s]) => ({
      name: s.name,
      detail: service(id),
      id,
      keywords: s.tech + ' ' + s.text,
    })),
    ...FLOWS.map((flow) => ({
      flow,
      name: flow.name,
      detail: flow.group ?? 'Guided tour',
      keywords: flow.runs.map((r) => r.name).join(' '),
    })),
  ].filter((item) => match([item.name, item.detail, item.keywords].join(' ')));
}

export const exercises = [
  { off: ['post'], target: 'Class reminders', hint: 'Reminders can still be written. Which service sends them?' },
  { off: ['print'], target: 'Seeing the timetable', hint: 'Consider what an app already has saved.' },
  { off: ['tower'], target: 'Telling the admins about faults', hint: 'What starts the health check itself?' },
  {
    off: ['post', 'print'],
    target: 'Planning electives',
    hint: 'BidFlow keeps a local plan and uses a separate catalogue.',
  },
];
export function challenge(index) {
  const question = exercises[index];
  const flow = FLOWS.find((f) => f.id === 'break-it');
  const run = flow.rebuild(question.off);
  const step = run.steps.findIndex((s) => s.title === question.target);
  return { ...question, flow, run, step, answer: run.steps[step].result };
}
export function markdown({ flow, run, step }, url) {
  const lines = [
    '# ' + flow.name,
    run.name + ' · TermFlow simulation',
    'Illustrative data only. No live readings.',
    run.note ?? '',
    '[Open step ' + (step + 1) + '](' + url + ')',
    '## Full scenario',
  ];
  run.steps.forEach((s, i) => {
    lines.push(
      '### ' + (i + 1) + '. ' + s.title,
      (run.off ? '' : s.at + ' IST · ') + STATIONS[s.where].name,
      s.text,
    );
    if (s.route)
      lines.push(
        s.route
          .split('>')
          .map((id) => STATIONS[id].name)
          .join(' → '),
      );
    if (s.result) lines.push(RESULTS[s.result].name);
  });
  lines.push('## Outcome', run.steps.at(-1).text, ...report(run).map(([name, n]) => '- ' + name + ' · ' + n));
  return lines.filter(Boolean).join('\n\n') + '\n';
}
