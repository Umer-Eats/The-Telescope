/**
 * Rubrics used by Gemini to grade Stage 3 written answers.
 *
 * NOTE: these follow the structure of the AICE Global Perspectives (9239) Paper 1 level
 * descriptors but are an approximation. Replace the text with the official mark scheme for
 * more faithful grading.
 */
export type Rubric = { max: number; command: string; bands: string; focus: string };

export const RUBRICS: Record<"q2" | "q3", Rubric> = {
  q2: {
    max: 15,
    command: "Assess the strengths and weaknesses of the evidence used by the author, including its impact on the argument.",
    focus:
      "Analysis of the type, source, specificity, reliability, relevance and sufficiency of the evidence; balanced strengths AND weaknesses; explicit impact of the evidence on the strength of the author's argument; supported judgement; clear continuous prose.",
    bands: `Level 4 (12-15): Sustained, well-developed assessment of both strengths and weaknesses of a range of evidence, with precise reference to the document and a clear, convincing explanation of the impact on the argument.
Level 3 (8-11): Good assessment of several pieces of evidence with some strengths and weaknesses explained and some impact on the argument considered; mostly well supported.
Level 2 (4-7): Some assessment; mostly descriptive or one-sided; limited explanation of impact; evidence referenced but loosely.
Level 1 (1-3): Very limited; mainly copies or paraphrases the text; assertions without explanation.
0: Nothing creditable.`,
  },
  q3: {
    max: 25,
    command: "Evaluate the arguments of both authors, consider their perspectives and reach a reasoned judgement about whether one argument is stronger.",
    focus:
      "Analysis of both arguments (claims, reasoning, evidence); evaluation of strengths and weaknesses of each; consideration of the authors' perspectives (role, purpose, bias, context); direct comparison; a reasoned, justified judgement about which argument is stronger; structure and clarity of continuous prose.",
    bands: `Level 4 (19-25): Sustained, balanced evaluation of both arguments with developed comparison, insightful consideration of perspectives, and a well-reasoned, justified judgement.
Level 3 (13-18): Good evaluation of both arguments with some comparison and perspective consideration; judgement present and mostly supported.
Level 2 (7-12): Some analysis; one argument better developed than the other or mostly descriptive; limited comparison; judgement weak or unsupported.
Level 1 (1-6): Very limited; descriptive summary of the documents; little or no judgement.
0: Nothing creditable.`,
  },
};
