import { adminMessage } from './adminMessage.js';
import { adminPublish } from './adminPublish.js';
import { bidflow } from './bidflow.js';
import { breakIt } from './breakIt.js';
import { classReminders } from './classReminders.js';
import { healthCheck } from './healthCheck.js';
import { fullDay } from './fullDay.js';
import { oneStudent } from './oneStudent.js';
import { pullTimetable } from './pullTimetable.js';
import { signIn } from './signIn.js';
import { timetableChange } from './timetableChange.js';
import { tour } from './tour.js';

// To add a workflow: write its data file and list it here. The first one opens by default.
export const WORKFLOWS = [timetableChange, classReminders, pullTimetable, signIn, adminPublish, adminMessage, healthCheck, bidflow];
// Ways to look at the whole campus. `short` is the name on the button at the top.
export const EXPLORE = [fullDay, oneStudent, breakIt];
export const TOUR = tour;
export const FLOWS = [...WORKFLOWS, ...EXPLORE, TOUR];
