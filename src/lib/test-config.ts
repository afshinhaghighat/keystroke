export type TestMode = "time" | "words" | "quote";

export interface TestConfig {
  mode: TestMode;
  time: 15 | 30 | 60 | 120;
  words: 10 | 25 | 50 | 100;
  punctuation: boolean;
  numbers: boolean;
}

export const DEFAULT_CONFIG: TestConfig = {
  mode: "time",
  time: 30,
  words: 25,
  punctuation: false,
  numbers: false,
};
