// The 24 made-up phones in the hostel. These 12 take Services Marketing, Section A,
// and have push turned on.
export const SECTION_A = [1, 3, 4, 7, 8, 10, 12, 13, 15, 18, 20, 23];
export const without = (all, ...some) => all.filter(phone => !some.flat().includes(phone));

// When they want to be reminded: 60, 15 or 30 minutes before class.
export const HOUR = [3, 10, 20];
export const QUARTER = [8, 13];
export const HALF = without(SECTION_A, HOUR, QUARTER);

// When their class moves: two are in quiet hours, and one has turned this kind of push off.
export const WAITING = [4, 15];
export const INBOX = [12];
export const DELIVERED = without(SECTION_A, WAITING, INBOX);

// The 12 students an admin writes to. Four of them never turned push on.
export const MESSAGE_PUSH = [1, 3, 7, 8, 10, 13, 15, 18];
export const MESSAGE_NO_PUSH = [0, 5, 16, 21];

// Another section, whose 10:00 class is cancelled in the full day.
export const OTHER_CLASS = [2, 9, 11, 14, 17, 19, 22];
