# TermFlow Operations

A small 3D campus that shows how TermFlow, a student timetable app, runs behind the scenes. Each building is one part of the system, and work moves between buildings as letters. Students and classes are made up, and the public showcase never contacts the real app.

## Run it

```
npm install
npm run dev      # http://127.0.0.1:5711
npm test
npm run test:browser  # Local Chrome, isolated Vite server
npm run build         # Public showcase only
npm run build:monitor # Separate private build in dist-monitor
npm run preview  # the finished build with the live security headers, http://127.0.0.1:5712
```

On Windows, tests are found only when the folder is opened with a capital drive letter.

## Where things are

| Folder | What is in it |
|---|---|
| `src/data` | The stories: one plain file per workflow, plus the campus map |
| `src/lib` | The player, clock, links, layout and the rules for switched-off buildings, with their tests |
| `src/scene` | The 3D campus |
| `src/ui` | The panel, labels, time slider and switches |

`monitor.html` is the start of the private monitor, on made-up data: http://127.0.0.1:5711/monitor.html. The public build excludes the monitor. Use the separate private build for this screen. Its rules are in `src/monitor/jobs.js`.

Weather and festivals are listed in `src/lib/looks.js`. Everything that moves stops with the Pause button and stays still for people who prefer reduced motion.

To add a workflow, write its data file and list it in `src/data/workflows.js`.

## Exploring the campus

Open View options for labels, orbit, overview, the phone preview, X-ray, rendering quality and presentation mode. Arrow keys step through a presentation and Escape leaves it. Direct links bypass the opening sequence. Comparison aligns events by campus time and uses sequence order when several events share a minute. X-ray shows directed transfers illustrated in the scenario. Selecting a building shows its connections across workflows.

## Read-only timer access

Open /monitor.html for samples. The private /monitor.html?live route uses Clerk and the existing get_cron_health RPC. Set VITE_CLERK_PUBLISHABLE_KEY, VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the private build environment or an ignored .env.local. Never put service credentials in the client. The signed-in user needs diagnostics.read. Configure the private origin with Clerk and its hosting policy separately. The showcase headers intentionally permit only same-origin connections.

History stays in tab memory for up to 180 successful readings. Reloading or changing sample resets it. Replay shows the timer status observed at that point. It cannot determine job completion. Live credentials, deployment, job-result logging and cross-session replay are outside this local build.
