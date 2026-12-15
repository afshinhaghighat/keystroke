import { QUOTES } from "./quotes";
import { COMMON_WORDS, DRILL_WORDS, pick, shuffle } from "./words";

export type LessonKind = "keys" | "shift" | "numbers" | "punctuation" | "sentences";

export interface Lesson {
  id: string;
  stage: string;
  title: string;
  /** New characters introduced by this lesson. */
  keys: string;
  kind: LessonKind;
  /** Speed needed to pass (accuracy target is shared). */
  targetWpm: number;
  tip: string;
}

export const PASS_ACCURACY = 94;

export const LESSONS: Lesson[] = [
  { id: "fj", stage: "Home row", title: "F and J", keys: "fj", kind: "keys", targetWpm: 8, tip: "Find the bumps on F and J with your index fingers. Those are home base." },
  { id: "dk", stage: "Home row", title: "D and K", keys: "dk", kind: "keys", targetWpm: 9, tip: "Middle fingers rest on D and K, right next to your index fingers." },
  { id: "sl", stage: "Home row", title: "S and L", keys: "sl", kind: "keys", targetWpm: 10, tip: "Ring fingers on S and L. Keep your wrists floating, not resting." },
  { id: "a;", stage: "Home row", title: "A and ;", keys: "a;", kind: "keys", targetWpm: 10, tip: "Pinkies on A and ;. All eight fingers are now on the home row." },
  { id: "gh", stage: "Home row", title: "G and H", keys: "gh", kind: "keys", targetWpm: 12, tip: "Index fingers reach one key inward for G and H, then return home." },
  { id: "ei", stage: "Top row", title: "E and I", keys: "ei", kind: "keys", targetWpm: 12, tip: "Middle fingers reach straight up. Move the finger, not the whole hand." },
  { id: "ru", stage: "Top row", title: "R and U", keys: "ru", kind: "keys", targetWpm: 13, tip: "Index fingers reach up and slightly left for R and U." },
  { id: "ty", stage: "Top row", title: "T and Y", keys: "ty", kind: "keys", targetWpm: 14, tip: "T and Y are the longest index-finger reaches on the top row." },
  { id: "wo", stage: "Top row", title: "W and O", keys: "wo", kind: "keys", targetWpm: 14, tip: "Ring fingers reach up for W and O." },
  { id: "qp", stage: "Top row", title: "Q and P", keys: "qp", kind: "keys", targetWpm: 14, tip: "Pinkies reach up for Q and P. Keep the other fingers anchored." },
  { id: "vm", stage: "Bottom row", title: "V and M", keys: "vm", kind: "keys", targetWpm: 15, tip: "Index fingers curl down for V and M." },
  { id: "c,", stage: "Bottom row", title: "C and comma", keys: "c,", kind: "keys", targetWpm: 15, tip: "Middle fingers curl down for C and the comma." },
  { id: "x.", stage: "Bottom row", title: "X and period", keys: "x.", kind: "keys", targetWpm: 15, tip: "Ring fingers curl down for X and the period." },
  { id: "bn", stage: "Bottom row", title: "B and N", keys: "bn", kind: "keys", targetWpm: 16, tip: "B is a long reach for the left index finger. N is right below J." },
  { id: "z/", stage: "Bottom row", title: "Z and slash", keys: "z/", kind: "keys", targetWpm: 16, tip: "Pinkies curl down for Z and the slash." },
  { id: "shift", stage: "Shift and numbers", title: "Capital letters", keys: "", kind: "shift", targetWpm: 16, tip: "Hold Shift with the pinky of the opposite hand, then press the letter." },
  { id: "num-left", stage: "Shift and numbers", title: "Numbers 1 to 5", keys: "12345", kind: "numbers", targetWpm: 12, tip: "Reach up two rows from home with the same finger you'd use below." },
  { id: "num-right", stage: "Shift and numbers", title: "Numbers 6 to 0", keys: "67890", kind: "numbers", targetWpm: 12, tip: "6 belongs to the right index finger, even though it sits left of center." },
  { id: "punct", stage: "Punctuation and review", title: "Quotes, dashes, ? and !", keys: "'\"-?!", kind: "punctuation", targetWpm: 16, tip: "Right pinky owns most punctuation. Use left shift for ? and \"." },
  { id: "review-words", stage: "Punctuation and review", title: "All letters", keys: "", kind: "sentences", targetWpm: 20, tip: "Every letter is in play. Focus on rhythm over speed." },
  { id: "review-quotes", stage: "Punctuation and review", title: "Real sentences", keys: "", kind: "sentences", targetWpm: 22, tip: "Full sentences with capitals and punctuation. Eyes on the screen." },
  { id: "graduation", stage: "Punctuation and review", title: "Graduation run", keys: "", kind: "sentences", targetWpm: 28, tip: "A longer passage. Pass this and you're touch typing." },
];

export const STAGES = [...new Set(LESSONS.map((l) => l.stage))];

const LETTERS_SO_FAR = (index: number) =>
  new Set(LESSONS.slice(0, index + 1).flatMap((l) => (l.kind === "keys" ? [...l.keys] : [])));

/** Characters a lesson draws from (everything learned up to and including it). */
export function lessonChars(lesson: Lesson): Set<string> {
  const index = LESSONS.indexOf(lesson);
  const set = LETTERS_SO_FAR(index);
  for (const l of LESSONS.slice(0, index + 1)) {
    if (l.kind !== "keys") for (const c of l.keys) set.add(c);
  }
  if (LESSONS.slice(0, index + 1).some((l) => l.kind === "shift")) {
    for (const c of [...set]) if (/[a-z]/.test(c)) set.add(c.toUpperCase());
  }
  return set;
}

const ALL_WORDS = [...new Set([...COMMON_WORDS, ...DRILL_WORDS])].filter((w) => /^[a-z]+$/.test(w));

function wordsFrom(allowed: Set<string>) {
  return ALL_WORDS.filter((w) => [...w].every((c) => allowed.has(c)));
}

/** Made-up "words" from the allowed letters, each containing a focus key. */
function pseudoWord(pool: string[], focus: string[]) {
  const len = 2 + Math.floor(Math.random() * 3);
  const chars = Array.from({ length: len }, () => pick(pool));
  chars[Math.floor(Math.random() * len)] = pick(focus);
  return chars.join("");
}

/** "fff jjj fjf jfj" style warm-up for a pair of new keys. */
function warmup(keys: string[]) {
  const [a, b = a] = keys;
  return [a.repeat(3), b.repeat(3), `${a}${b}${a}`, `${b}${a}${b}`, `${a}${a}${b}`, `${b}${b}${a}`];
}

export function lessonText(lesson: Lesson, length = 28): string {
  const index = LESSONS.indexOf(lesson);
  const letters = [...LETTERS_SO_FAR(index)];

  if (lesson.kind === "keys") {
    const isLetter = (c: string) => /[a-z]/.test(c);
    const focus = [...lesson.keys];
    const focusLetters = focus.filter(isLetter);
    const focusMarks = focus.filter((c) => !isLetter(c));
    const pool = letters.filter(isLetter);
    const marks = letters.filter((c) => !isLetter(c));
    const words = wordsFrom(new Set(pool));
    const withFocus = words.filter((w) => focusLetters.some((f) => w.includes(f)));
    const anyWord = () => (words.length >= 3 ? pick(words) : pseudoWord(pool, focusLetters.length ? focusLetters : pool));
    const tokens = warmup(focus);
    while (tokens.length < length) {
      const roll = Math.random();
      let token: string;
      if (focusLetters.length && withFocus.length >= 3 && roll < 0.55) token = pick(withFocus);
      else if (roll < 0.75) token = anyWord();
      else token = pseudoWord(pool, focusLetters.length ? focusLetters : pool);
      // Punctuation keys go where they belong: at the end of a word.
      if (focusMarks.length && Math.random() < 0.45) token += pick(focusMarks);
      else if (marks.length && Math.random() < 0.12) token += pick(marks);
      tokens.push(token);
    }
    return tokens.join(" ");
  }

  if (lesson.kind === "shift") {
    return shuffle(ALL_WORDS)
      .slice(0, length)
      .map((w, i) => (i % 2 === 0 ? w[0].toUpperCase() + w.slice(1) : w))
      .join(" ");
  }

  if (lesson.kind === "numbers") {
    const digits = [...lesson.keys];
    const tokens: string[] = [];
    for (let i = 0; i < length; i++) {
      if (i % 3 === 2) tokens.push(pick(ALL_WORDS));
      else tokens.push(Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => pick(digits)).join(""));
    }
    return tokens.join(" ");
  }

  if (lesson.kind === "punctuation") {
    const tokens: string[] = [];
    for (let i = 0; i < length; i++) {
      const w = pick(ALL_WORDS);
      const roll = Math.random();
      if (roll < 0.2) tokens.push(`"${w}"`);
      else if (roll < 0.35) tokens.push(`${w}?`);
      else if (roll < 0.5) tokens.push(`${w}!`);
      else if (roll < 0.62) tokens.push(`${w}-${pick(ALL_WORDS)}`);
      else if (roll < 0.72) tokens.push(`${w}'s`);
      else tokens.push(w);
    }
    return tokens.join(" ");
  }

  // sentences
  if (lesson.id === "review-words") return shuffle(ALL_WORDS).slice(0, length).join(" ");
  const pool = shuffle(QUOTES);
  if (lesson.id === "graduation") return pool.slice(0, 3).map((q) => q.text).join(" ");
  return pool.slice(0, 2).map((q) => q.text).join(" ");
}

/** Drill text that leans on the user's weakest keys. */
export function weakKeyText(weak: string[], length = 30): string {
  const words = ALL_WORDS.filter((w) => weak.some((k) => w.includes(k)));
  const tokens: string[] = [];
  for (let i = 0; i < length; i++) {
    tokens.push(words.length && Math.random() < 0.7 ? pick(words) : pseudoWord([...weak, ..."asdfjkl"], weak));
  }
  return tokens.join(" ");
}

export function starsFor(lesson: Lesson, wpm: number, accuracy: number): 0 | 1 | 2 | 3 {
  if (accuracy < PASS_ACCURACY || wpm < lesson.targetWpm) return 0;
  if (wpm >= lesson.targetWpm * 1.6 && accuracy >= 98) return 3;
  if (wpm >= lesson.targetWpm * 1.3 && accuracy >= 96) return 2;
  return 1;
}
