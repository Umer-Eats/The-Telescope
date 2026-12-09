import type { Paper, Sentence } from "@/game/types";

import marking from "./robots-mark-scheme.json";

const s = (id: string, text: string): Sentence => ({ id, text });

/**
 * 2023 specimen paper: "Medical ethics and priorities" (AICE Global Perspectives style).
 * Documents are split into sentences; answer keys reference sentence ids.
 */
export const robotsInHealthcare: Paper = {
  id: "robots-healthcare-2013",
  title: "Medical ethics and priorities",
  theme: "Robots in healthcare",
  marking,
  exam: "Cambridge 9239/01 · 2023 specimen",
  q1Guidance: {
    q1a: "Do not accept practical robots still being developed (carrying, flushing, tracking).",
    q1b: "Do not accept legal responsibility or safety standards: these are not ethical issues in this mark scheme.",
  },
  markSchemeUrl: "/papers/9239-2023/mark-scheme.pdf",
  questionPaperUrl: "/papers/9239-2023/question-paper.pdf",
  documentsUrl: "/papers/9239-2023/documents.pdf",
  intro:
    "The documents below consider issues related to medical ethics and priorities. Read them both in order to answer all the questions on the paper.",
  documents: [
    {
      id: "A",
      label: "Document A",
      source:
        "adapted from ‘Robot niche expands in senior care’, an article written by Mai Iida, published in the Japan Times in 2013. The author is a journalist.",
      paragraphs: [
        [
          s("A1", "Japan’s population is ageing rapidly."),
          s(
            "A2",
            "So, more practical and affordable robots are being developed to help senior citizens handle daily tasks and to cope with a predicted shortage of caregivers (care workers)."
          ),
        ],
        [
          s(
            "A3",
            "The Japanese government estimates that the number of people in Japan aged 65 years or above will rise by around 7 million between 2010 and 2025, when they will be 30% of the overall population."
          ),
          s("A4", "The government predicts that around 2.5 million caregivers will be required to look after the elderly."),
          s("A5", "The government also reports that many caregivers have to give up work."),
          s("A6", "This is because 70% of them suffer from back pain due to constantly lifting the elderly between beds and wheelchairs."),
        ],
        [
          s(
            "A7",
            "The government has allocated ¥2.4 billion ($24 million) in the 2013 budget to help develop nursing care robots and increase their use."
          ),
          s(
            "A8",
            "The Japanese Ministry of Economy, Trade and Industry (METI) will give substantial financial help to 24 companies to develop ‘nursing care robot equipment’."
          ),
          s(
            "A9",
            "This includes the development of a device to help carry the elderly, a mobile flush lavatory and a wireless sensor to help track senior citizens who wander off."
          ),
        ],
        [
          s(
            "A10",
            "The deputy director of METI’s industrial machinery division noted that high prices have been a major problem in introducing nursing care robots for the elderly, with some of the machines costing over ¥10 million."
          ),
          s("A11", "He said, ‘We aim to offer cheap robots widely, costing between ¥100,000 and ¥200,000."),
          s("A12", "By 2018, the subsidised production should greatly increase and so people will be able to afford them."),
          s("A13", "We aim to achieve a situation where every senior citizens’ home will have at least one robot.’"),
        ],
        [
          s("A14", "The evidence of using communication robots so far has been very positive."),
          s(
            "A15",
            "At the Fuyouen senior citizens’ home in Yokohama, a humanoid 40 cm-tall robot sings, dances and plays games and quizzes with the residents."
          ),
          s(
            "A16",
            "The caregivers at the home noticed that these robots have a positive psychological effect, bringing smiles to the faces of even clinically-depressed residents."
          ),
          s("A17", "An 88-year-old resident said, ‘I learned a lot from him.’"),
          s("A18", "A 92-year-old resident told a baby seal robot, ‘You’re so cute, look at me!’"),
          s("A19", "It responded by moving its head and legs, squealing and blinking its eyes."),
        ],
        [
          s("A20", "Referring to these communication robots, the head of the Fuyouen home said, ‘I find them very effective.’"),
          s("A21", "He also hopes that practical robots will be developed to help caregivers lift and carry elderly residents."),
          s("A22", "‘I think caring, and the warmth of physical contact can never be replaced by robots."),
          s(
            "A23",
            "But with many in the nursing care industry suffering from back pain, I am hoping that robots will be developed to enable caregivers to work longer.’"
          ),
          s(
            "A24",
            "One caregiver said that if practical robots are developed to interact with human beings, this will widen the nursing care services they can offer."
          ),
        ],
        [
          s(
            "A25",
            "Given this evidence, it is clear that there is an increasing need to design more practical and affordable robots to help senior citizens with daily tasks, as well as to cope with a projected shortage of caregivers."
          ),
          s("A26", "So, we need to recognise the benefits that these robots will bring."),
        ],
      ],
    },
    {
      id: "B",
      label: "Document B",
      source:
        "adapted from ‘Legal and Ethical Issues relating to Healthcare Robots’, an online article written by Dr Catherine Easton in 2013, on the UK-based Society of Computers and Law website. The author is a UK university lecturer in Law.",
      paragraphs: [
        [
          s("B1", "Robots can now provide a realistic solution to certain aspects of healthcare provision."),
          s("B2", "Robotic mobility aids, such as wheelchair robots and manipulator arms, are used in physical therapy."),
          s(
            "B3",
            "Also, emotional and psychological support can be given by systems designed to help children’s rehabilitation through interaction and storytelling."
          ),
        ],
        [
          s(
            "B4",
            "The time has now come that we need to look at legal and ethical issues relating to the use of robotics in healthcare, because of their planned rapid development and the risk that this brings."
          ),
          s("B5", "Robot development has been driven by the growing ageing population and a global need to cut the cost of health care."),
          s(
            "B6",
            "The US Government’s ‘Roadmap for US Robotics’ highlights the potentially significant economic benefits from using robotics in healthcare."
          ),
          s("B7", "Over a hundred US hospitals advertise robotic surgery, often focusing on its benefits, but overlooking potential risks."),
        ],
        [
          s("B8", "Firstly, there are problems of safety standards and legal responsibility."),
          s("B9", "Safety standards need to be flexible to keep up with technology."),
          s("B10", "In 2005 the International Standards Organisation set safety standards for non-medical personal care robots."),
          s(
            "B11",
            "Also, when Professor Asaro presented research at the 2007 International Conference on Robotics and Automation, he said legal responsibility for healthcare robots could be the same as for any other manufactured product."
          ),
          s(
            "B12",
            "However, in healthcare it is more difficult to predict the behaviour of the humans with whom the robot is interacting, especially children."
          ),
          s(
            "B13",
            "Also, who is responsible if a robotic system malfunctions and a patient, medical practitioner or equipment is damaged?"
          ),
          s("B14", "It is possible to blame designers, programmers, medical staff and even the patient."),
        ],
        [
          s("B15", "Another problem is of trust."),
          s(
            "B16",
            "Robots in the healthcare environment will not be successful if they are not fully trusted by both patients and practitioners."
          ),
          s("B17", "Patients need to feel comfortable with the technology and be able to rely upon it."),
          s("B18", "In Japan, where over 23% of the population is aged 65 and above, there is a great shortage of care workers."),
          s(
            "B19",
            "Even in Japan, which has led the way in robotic development, responses to robot aides have not been entirely positive."
          ),
          s(
            "B20",
            "Certain systems have been removed from hospitals for ethical reasons due to patients’ lack of trust and their desire for human interaction."
          ),
        ],
        [
          s("B21", "Finally, there is a problem of psychological bonding."),
          s("B22", "When patients use robots daily, they can project human qualities onto the robots and feel a bond."),
          s(
            "B23",
            "In terms of ethics, a patient who feels a personal attachment to a robot may become distressed if the robot’s behaviour changes."
          ),
          s(
            "B24",
            "Researchers from MIT speaking at the We Robot Conference, University of Miami, argued that if a robot is damaged or even reprogrammed this could have a detrimental effect on the mental well-being of its user."
          ),
          s("B25", "So, healthcare workers need to be aware of the possible problems of patients bonding with robots."),
        ],
        [
          s(
            "B26",
            "These problems of legal responsibility, safety standards, trust and psychological bonding need to be solved before healthcare robotics can provide a realistic solution."
          ),
          s("B27", "So, in the meantime, questions need to be raised about the ethics of using healthcare robots."),
        ],
      ],
    },
  ],
  questions: {
    q1a: "Identify two robots that are already being used.",
    q1b: "Identify three ethical issues mentioned by the author.",
    q2: "Assess the strengths and weaknesses of the evidence used by the author of Document A to support their claims about the development of robotic healthcare equipment.",
    q2extra: "In your answer include the impact of the evidence on the author’s argument.",
    q3: "The two authors present different arguments and perspectives about the development of robotic healthcare equipment. Evaluate the arguments of both authors. In your answer, consider their perspectives and include a reasoned judgement about whether one argument is stronger than the other.",
  },
  key: {
    q1a: {
      items: [
        { label: "40 cm-tall humanoid robot", keywords: ["humanoid", "40 cm", "40cm"] },
        { label: "Communication robot", keywords: ["communication robot"] },
        { label: "Baby seal robot", keywords: ["seal"] },
      ],
      sentences: [
        { id: "A14", items: ["Communication robot"], note: "The mark scheme accepts communication robot as a type already in use." },
        { id: "A20", items: ["Communication robot"], note: "First-hand report of communication robots in use.", alt: true },
        { id: "A15", items: ["40 cm-tall humanoid robot"], note: "Describes the 40 cm humanoid robot already used at the Fuyouen home." },
        { id: "A18", items: ["Baby seal robot"], note: "A resident interacts with a baby seal robot." },
        { id: "A19", items: ["Baby seal robot"], note: "Describes how the baby seal robot responds.", alt: true },
      ],
    },
    q1b: {
      items: [
        { label: "Potential risks", keywords: ["potential risk", "risks", "risk"] },
        { label: "Psychological bonding", keywords: ["bond", "attachment", "attached"] },
        { label: "Lack of trust", keywords: ["trust", "lack of trust", "not trust", "distrust", "mistrust", "fully trusted"] },
        { label: "Desire for human interaction", keywords: ["human interaction", "human contact"] },
        { label: "Can cause distress", keywords: ["distress"] },
        { label: "Detrimental effect on mental well-being", keywords: ["mental well", "mental health", "mental wellbeing"] },
      ],
      sentences: [
        { id: "B4", items: ["Potential risks"], note: "Rapid development brings potential risks." },
        { id: "B7", items: ["Potential risks"], note: "Potential risks can be overlooked.", alt: true },
        { id: "B15", items: ["Lack of trust"], note: "Identifies the ethical issue of trust." },
        { id: "B16", items: ["Lack of trust"], note: "Patients and practitioners must trust the robots.", alt: true },
        { id: "B20", items: ["Lack of trust", "Desire for human interaction"], note: "Contains two accepted ethical issues." },
        { id: "B21", items: ["Psychological bonding"], note: "Psychological bonding is an accepted ethical issue." },
        { id: "B22", items: ["Psychological bonding"], note: "Patients form a bond with robots.", alt: true },
        { id: "B23", items: ["Psychological bonding", "Can cause distress"], note: "Attachment may cause distress: two accepted issues." },
        { id: "B24", items: ["Detrimental effect on mental well-being"], note: "Reprogramming or damage can harm mental well-being." },
        { id: "B25", items: ["Psychological bonding"], note: "Warns of bonding problems.", alt: true },
        { id: "B26", items: ["Lack of trust", "Psychological bonding"], note: "Only trust and bonding count here; legal responsibility and safety standards are explicitly excluded." },
      ],
    },
    q2: {
      strong: [
        { id: "A10", note: "The deputy director of METI is an expert source with relevant knowledge of development and cost." },
        { id: "A17", note: "First-hand experience from a resident can support the reported benefits; representativeness remains a limitation." },
        { id: "A18", note: "A resident provides first-hand experience of interaction with a robot." },
        { id: "A20", note: "The head of the home has direct experience of the robots: a first-hand source named in the mark scheme." },
        { id: "A3", note: "Specific, quantified projection (7 million more people aged 65+, 30% by 2025) attributed to the Japanese government, a credible and relevant source." },
        { id: "A4", note: "Specific government prediction (2.5 million caregivers) that supports the claimed need for robots." },
        { id: "A6", note: "A precise statistic (70% suffer back pain) from the government directly links the problem to the case for lifting robots." },
        { id: "A7", note: "A concrete funding figure (¥2.4 billion) shows real commitment to development." },
        { id: "A8", note: "Names the ministry and number of companies (24) - specific, verifiable detail.", alt: true },
        { id: "A16", note: "Direct observation by caregivers of a positive effect, from people with first-hand knowledge.", alt: true },
      ],
      weak: [
        { id: "A3", note: "The figures are estimates and lack total-population context; these are weaknesses identified by the mark scheme." },
        { id: "A4", note: "The caregiver requirement is projected, rather than an observed result." },
        { id: "A15", note: "One care home may not represent Japan or other countries." },
        { id: "A16", note: "Positive observations from a single care home lack representativeness and balance." },
        { id: "A11", note: "States an aim rather than a result - a target is not evidence it will be achieved." },
        { id: "A12", note: "Prediction using ‘should’ - uncertain and speculative." },
        { id: "A17", note: "A single resident may lack a detailed understanding of the robots; the example is not representative." },
        { id: "A18", note: "One resident’s interaction with one robot - anecdotal, not generalisable." },
        { id: "A20", note: "The head of the home’s opinion - possible vested interest and not independent evidence." },
        { id: "A24", note: "A single caregiver’s conditional opinion (‘if robots are developed…’) - hypothetical.", alt: true },
        { id: "A13", note: "Another aim from a government official with an interest in promoting the policy.", alt: true },
      ],
    },
    q3: {
      A: [
        { id: "A25", note: "The conclusion: there is a clear need for more practical and affordable robots, and their benefits should be recognised." },
        { id: "A2", note: "Early statement that practical, affordable robots are being developed to cope with the care shortage.", alt: true },
        { id: "A26", note: "Closing call to recognise the benefits of the robots.", alt: true },
      ],
      B: [
        { id: "B26", note: "The conclusion: the legal and ethical problems must be solved before healthcare robotics is a realistic solution." },
        { id: "B4", note: "Argues the time has come to examine legal and ethical issues because of rapid development and risk.", alt: true },
        { id: "B27", note: "Questions need to be raised about the ethics of using healthcare robots in the meantime.", alt: true },
      ],
    },
  },
};
