export type Sentence = { id: string; text: string };

export type Doc = {
  id: "A" | "B";
  label: string;
  /** e.g. "adapted from 'Robot niche expands in senior care', ..." */
  source: string;
  paragraphs: Sentence[][];
};

export type KeyItem = { label: string; keywords: string[] };

export type KeySentence = {
  id: string;
  /** Items (for identify questions) this sentence evidences. A sentence with several items can answer a whole box. */
  items?: string[];
  /** Why this sentence is a correct / acceptable answer */
  note?: string;
  /** Acceptable but not the primary answer ("other possible answers") */
  alt?: boolean;
  /** If set, a highlight must contain this phrase to earn full credit in highlight mode */
  phrase?: string;
};

export type Paper = {
  id: string;
  title: string;
  theme: string;
  exam?: string;
  q1Marks?: { q1a: number; q1b: number };
  q1Guidance?: { q1a: string; q1b: string };
  marking?: { q2: string; q3: string; q2grid: string; q3grid: string };
  markSchemeUrl?: string;
  questionPaperUrl?: string;
  documentsUrl?: string;
  intro: string;
  documents: Doc[];
  questions: {
    q1a: string;
    q1b: string;
    q2: string;
    q2extra: string;
    q3: string;
  };
  key: {
    q1a: { items: KeyItem[]; sentences: KeySentence[] };
    q1b: { items: KeyItem[]; sentences: KeySentence[] };
    q2: { strong: KeySentence[]; weak: KeySentence[] };
    q3: { A: KeySentence[]; B: KeySentence[] };
  };
};

export type Pick = { sid: string; start?: number; end?: number; text?: string };

export type Box = {
  id: string;
  title: string;
  prompt: string;
  doc: "A" | "B";
  min: number;
  max: number;
  key: KeySentence[];
  items?: KeyItem[];
};

export type TaskDef = {
  id: "identify" | "evidence" | "argument";
  verb: string;
  boxes: Box[];
};

export type PickResult = { sid: string; credit: number; correct: boolean; note?: string };
export type BoxResult = { boxId: string; title: string; score: number; picks: PickResult[]; covered?: string[] };

export type Grade = {
  mark: number;
  max: number;
  level: string;
  summary: string;
  strengths: string[];
  improvements: string[];
  error?: string;
};

export type TaskResult = {
  stage: number;
  task: number;
  title: string;
  score: number; // 0..1
  stardust: number;
  boxes?: BoxResult[];
  answers: unknown;
  grades?: Record<string, Grade>;
  written?: { id: string; label: string; items?: string[]; matched?: string[]; max: number; got: number }[];
};
