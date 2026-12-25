# TermFlow Operations

A small 3D campus that shows how TermFlow, a student timetable app, runs behind the scenes. Each building is one part of the system, and work moves between buildings as letters. Students and classes are made up, and the public showcase never contacts the real app.

## Run it

```
npm install
npm run dev      # http://127.0.0.1:5711
npm test
npm run test:browser  # Local Chrome, isolated Vite server
npm run build         # Public showcase only
npm run dev:monitor   # Private monitor with real data, http://localhost:5713
npm run build:monitor # Its build, in monitor/dist (npm run preview:monitor shows it on 5714)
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

The header has three menus. **Explore** holds the search and the challenges, and on small screens also the tour and the three ways to explore. **Share** holds the run report, the presenter window and presentation mode. **View** holds the phone preview, labels, quality, orbit, overview, weather, festivals and sound. Arrow keys step through a presentation and Escape leaves it. Direct links bypass the opening sequence. Comparison aligns events by campus time and uses sequence order when several events share a minute. X-ray shows directed transfers illustrated in the scenario. Selecting a building shows its connections across workflows.

## Read-only timer access

Without keys, /monitor.html shows made-up data. The live monitor is its own build with its own settings in `monitor/`, so the public site never contains its code or keys. It needs VITE_CLERK_PUBLISHABLE_KEY, VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, in the ignored `monitor/.env.local` here or in the hosting project's settings online. All three are browser keys; never put a service key there. Add `?sample` to see made-up data in that build.

The monitor only reads. The signed-in person needs a TermFlow admin role with diagnostics.read, which the database checks on every reading. It never creates accounts. Online it needs a second hosting project with `monitor` as its root folder, and an address on TermFlow's own domain: Clerk refuses live sign-in on vercel.app.

Beside each timer the monitor reads how the job's last run ended, from `get_job_results()`. A timer alone only shows that a job was started. If the results are missing, the monitor goes back to timers only and says so. The texts are in `src/monitor/results.js`.

History stays in tab memory for up to 180 successful readings. Reloading or changing the sample resets it. Replay shows what the monitor knew at that point.

## Guide and presentations

Use **Explore** or press **/** to find a building or workflow. Challenges use the same failure rules as Break it yourself. Choose Inspect on campus to open the scenario. The health-check workflow uses simulated feed probes and alert delivery.

Copy link includes the current scenario, step, weather, X-ray, label mode, orbit, overview, phone and comparison. Sound and rendering quality stay local. Export run report downloads the full simulated scenario as Markdown with a link to the current step.

Open presenter window launches same-browser controls for a second display. Allow pop-ups for the local origin or use the fullscreen controls. In the presentation use arrows to step, Home and End to jump, X for X-ray, S for speed, R to restart and Escape to exit.
