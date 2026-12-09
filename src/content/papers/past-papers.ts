import type { Paper, KeyItem, KeySentence } from "@/game/types";
import content from "./past-paper-content.json";

const item = (label: string, ...keywords: string[]): KeyItem => ({ label, keywords });
const answer = (id: string, ...items: string[]): KeySentence => ({ id, items });
const evidence = (id: string, note: string): KeySentence => ({ id, note });

function paper(id: keyof typeof content, theme: string, title: string, a: number, key: Paper["key"]): Paper {
  const pack = content[id];
  const [, session, variant] = id.split("-");
  const year = `20${session.slice(1)}`;
  return {
    ...pack,
    documents: pack.documents as Paper["documents"],
    id, theme, title,
    exam: `Cambridge 9239/${variant} · ${session[0] === "s" ? "May/June" : session[0] === "m" ? "February/March" : "October/November"} ${year}`,
    q1Marks: { q1a: a, q1b: 5 - a },
    q1Guidance: { q1a: pack.marking.q1a, q1b: pack.marking.q1b },
    questionPaperUrl: `/papers/${id}/question-paper.pdf`,
    documentsUrl: `/papers/${id}/documents.pdf`,
    markSchemeUrl: `/papers/${id}/mark-scheme.pdf`,
    key,
  };
}

export const pastPapers: Paper[] = [
  paper("9239-s23-11", "Youth justice", "Crime and rehabilitation", 3, {
    q1a: {
      items: [item("Rehabilitation and education", "rehabilitation", "education", "community service"), item("Lower re-arrest rates", "lower re-arrest", "less likely to reoffend", "less likely to re-offend"), item("More successful lives", "successful lives", "productive lives"), item("Protection of records", "protection", "records hidden", "hidden from public")],
      sentences: [answer("A12", "Rehabilitation and education"), answer("A13", "Lower re-arrest rates"), answer("A14", "Rehabilitation and education", "More successful lives"), answer("A16", "Protection of records"), answer("A17", "Protection of records")],
    },
    q1b: {
      items: [item("Influence of violent offenders", "influencing", "recruiting", "hardening"), item("Stigma and difficulty earning", "stigmatization", "stigmatisation", "live and earn", "housing and a job"), item("Difficulty reintegrating", "reintegrat")],
      sentences: [answer("B12", "Influence of violent offenders"), answer("B14", "Stigma and difficulty earning"), answer("B16", "Difficulty reintegrating")],
    },
    q2: {
      strong: [evidence("A13", "Named public-health research directly compares re-arrest rates, supporting rehabilitation."), evidence("A25", "Census statistics allow comparison over time and support the claim that adult roles have changed."), evidence("A27", "Precise arrest figures give scale to the capacity problem rather than ignoring a counterargument."), evidence("A28", "Examples from states with relevant experience support the feasibility of raising the age.")],
      weak: [evidence("A13", "Research concerns under-18s, so its relevance to extending the system to 20-year-olds needs justification."), evidence("A22", "The research is not identified and its methods cannot be checked."), evidence("A25", "Marriage rates alone do not demonstrate maturity or show that a justice policy will work."), evidence("A28", "No numerical decline or study method is given; states may differ from California.")],
    },
    q3: { A: [evidence("A29", "Raise the youth-justice age with planning, phased implementation and funding."), evidence("A30", "The proposed reform could improve public safety.")], B: [evidence("B28", "Prisoners should have opportunities for rehabilitation."), evidence("B29", "Effective justice and prison systems are needed to enable this.")] },
  }),
  paper("9239-s23-12", "Universal healthcare", "Health systems and pandemic management", 3, {
    q1a: {
      items: [item("Toll-free phone number", "toll-free", "toll free", "phone number"), item("Specialised treatment centres", "treatment cent", "specialized", "specialised"), item("Dedicated transport and staff", "ambulance", "specific personnel", "designated personnel")],
      sentences: [answer("A26", "Toll-free phone number"), answer("A27", "Specialised treatment centres"), answer("A28", "Dedicated transport and staff")],
    },
    q1b: {
      items: [item("Physician pay cuts", "pay cut", "lower salaries", "salary cut"), item("Debt repayment problems", "pay it off", "pay off debt", "repay", "taking on that much debt"), item("Overhaul university funding", "overhaul", "paid by the state", "state fund")],
      sentences: [answer("B14", "Physician pay cuts"), answer("B15", "Debt repayment problems"), answer("B16", "Overhaul university funding")],
    },
    q2: {
      strong: [evidence("A8", "A quantified case total provides concrete evidence about Rwanda's response."), evidence("A9", "Comparison with a similarly populated state gives the figure context."), evidence("A12", "Specific staffing and village figures explain how decentralised provision operates."), evidence("A31", "A precise number of professionals supports the account of coordination.")],
      weak: [evidence("A1", "The global death total has no named source in the extract."), evidence("A9", "Similar population size does not control for testing, demographics or other differences."), evidence("A15", "High trust is asserted without a survey or other supporting data."), evidence("A25", "Tens of thousands is imprecise and does not establish the effectiveness of relief.")],
    },
    q3: { A: [evidence("A6", "The state should ensure affordable, accessible, quality health services for all."), evidence("A35", "Universal coverage is presented as necessary to ensure safety for all.")], B: [evidence("B24", "The author rejects socialised healthcare as the solution."), evidence("B25", "Congress should cooperate to improve the existing healthcare system.")] },
  }),
  paper("9239-s23-13", "International aid", "Bailouts and community accountability", 2, {
    q1a: {
      items: [item("Finance minister lost his job", "lost his job", "varoufakis", "finance minister"), item("EU economic requirements", "economic requirements", "eu conditions", "follow eu"), item("Prime minister resigned", "resigned", "tsipras", "lost the support")],
      sentences: [answer("A23", "Finance minister lost his job"), answer("A24", "EU economic requirements"), answer("A25", "Prime minister resigned")],
    },
    q1b: {
      items: [item("Accountability to local people", "accountable to their own", "accountable to the community", "accountability to the community"), item("Communities top up grants", "top up", "voluntary work", "cash or materials", "cash, or materials"), item("Women's bargaining and leadership", "bargaining power", "leading roles", "leadership"), item("Lower prices", "lower prices")],
      sentences: [answer("B17", "Accountability to local people"), answer("B18", "Communities top up grants"), answer("B19", "Women's bargaining and leadership"), answer("B20", "Lower prices")],
    },
    q2: {
      strong: [evidence("A5", "A named international institution and specific arrears figure make the bailout condition checkable."), evidence("A8", "A numerical exchange-rate example illustrates the severity of inflation."), evidence("A16", "A precise date, amount and waiting time support the comparison with Zimbabwe."), evidence("A23", "A named minister losing office provides a concrete example of political costs.")],
      weak: [evidence("A4", "The sweeping claim that nobody cares is not substantiated."), evidence("A15", "Most probably signals speculation about why funding was withheld."), evidence("A21", "Reacted wildly is vague; no market figures show the scale of the reaction."), evidence("A26", "The hypothetical comparison is speculative rather than observed evidence.")],
    },
    q3: { A: [evidence("A30", "Zimbabwe must accept the conditions attached to a bailout."), evidence("A33", "The concluding proverb reinforces the argument that recipients must accept donors' terms.")], B: [evidence("B14", "Aid accountability should move from donors to the community."), evidence("B27", "Mutual accountability and trust should underpin community-led aid.")] },
  }),
  paper("9239-w24-12", "Rethinking tourism", "Cambodia, Venice and sustainable travel", 3, {
    q1a: {
      items: [item("Encourage tourism workers back", "back to work", "encouraging people", "encourage people"), item("Develop tourism skills", "skills", "cooking", "catering", "language tour"), item("Economic support for businesses", "economic support", "support local businesses", "financial support"), item("New sustainable tourism initiatives", "initiatives", "rebrand", "ecotourism", "adventure holidays", "sustainable activities")],
      sentences: [answer("A24", "Encourage tourism workers back"), answer("A25", "Develop tourism skills"), answer("A26", "Economic support for businesses"), answer("A16", "New sustainable tourism initiatives"), answer("A27", "New sustainable tourism initiatives")],
    },
    q1b: {
      items: [item("Tourist tax", "tourist tax", "tourism tax"), item("Limit visitor numbers", "limit tourist", "limit visitor", "half the current", "cap tourist", "cap visitor")],
      sentences: [answer("B24", "Tourist tax"), answer("B25", "Limit visitor numbers")],
    },
    q2: {
      strong: [evidence("A3", "A relevant international tourism organisation supports the account of a worldwide decline."), evidence("A5", "Named-source revenue and visitor statistics quantify dependence on tourism."), evidence("A11", "A named regional organisation and a percentage change give context to domestic tourism losses."), evidence("A20", "The travel-association president has relevant industry knowledge of potential attractions.")],
      weak: [evidence("A13", "Seven months are compared with a whole year, limiting comparability."), evidence("A15", "The recovery forecast has no named source or method."), evidence("A18", "The archaeologists are unnamed, so their expertise and findings cannot be verified."), evidence("A20", "A travel-industry representative may have a vested interest, and visitor preferences are asserted without survey evidence.")],
    },
    q3: { A: [evidence("A16", "Cambodia should rebrand towards sustainable activities."), evidence("A27", "Tourism needs new initiatives beyond the existing model.")], B: [evidence("B23", "Regulations should control tourism."), evidence("B33", "Compromises are needed to protect local culture, heritage and environment.")] },
  }),
  paper("9239-s25-13", "Lithium and local communities", "Energy, extraction and environmental justice", 2, {
    q1a: {
      items: [item("Seasonal work", "seasonal"), item("Low wages", "low-waged", "low waged", "low wages", "low salary", "lower than the national")],
      sentences: [answer("A19", "Seasonal work", "Low wages"), answer("A20", "Low wages")],
    },
    q1b: {
      items: [item("Longer-lasting batteries", "longer-lasting", "longer lasting", "batteries last longer"), item("Recycle battery metals", "recycl"), item("Ban evaporation extraction", "ban", "stop the brine", "stop evaporation")],
      sentences: [answer("B34", "Longer-lasting batteries", "Recycle battery metals"), answer("B35", "Ban evaporation extraction")],
    },
    q2: {
      strong: [evidence("A12", "Specific production and duration figures give scale to the proposed investment."), evidence("A20", "A quantified salary comparison explains the economic need."), evidence("A22", "A named company representative has direct knowledge of the plans."), evidence("A29", "A local councillor gives a relevant community perspective that balances company claims.")],
      weak: [evidence("A12", "These are predictions by a company with a commercial interest, rather than achieved output."), evidence("A20", "No source or calculation method is supplied for the salary comparison."), evidence("A25", "The activist is anonymous, so credibility and representativeness are difficult to assess."), evidence("A32", "Many local people is vague and does not establish representative support.")],
    },
    q3: { A: [evidence("A34", "Residents' involvement is essential to prevent exploitation.")], B: [evidence("B34", "Extend battery life and recycle to reduce demand for extraction."), evidence("B35", "Ban evaporation extraction to protect communities and water.")] },
  }),
  paper("9239-m23-12", "Population and migration", "Demographic change and the working-age population", 2, {
    q1a: {
      items: [item("Economic growth", "economic growth"), item("Population growth", "61.8%", "population growth", "birth-rate"), item("Boost the workforce", "boost the workforce", "boost workforce")],
      sentences: [answer("A1", "Economic growth", "Population growth"), answer("A5", "Population growth"), answer("A21", "Boost the workforce")],
    },
    q1b: {
      items: [item("Incentives to increase fertility", "incentives", "childcare", "fertility rates"), item("New technologies", "technologies", "artificial intelligence", "robotics", "automation"), item("Long-term migration links", "migration links"), item("Develop skilled workers", "skilled workers")],
      sentences: [answer("B8", "Incentives to increase fertility"), answer("B11", "New technologies"), answer("B13", "New technologies"), answer("B16", "Long-term migration links"), answer("B24", "Develop skilled workers")],
    },
    q2: {
      strong: [evidence("A4", "An official statistics bureau provides a precise, dated population figure."), evidence("A5", "A percentage quantifies migration's contribution to population growth."), evidence("A8", "A named economic consultancy provides relevant forecasting expertise."), evidence("A10", "A Treasury forecast provides another informed source and states a border-reopening assumption.")],
      weak: [evidence("A8", "This is a forecast rather than an observed population outcome."), evidence("A10", "The prediction depends on when borders reopen; changing that assumption could change the result."), evidence("A20", "About five million is rounded and no source is identified in this sentence."), evidence("A28", "Permanently is a strong claim about an uncertain future, without explaining the calculation.")],
    },
    q3: { A: [evidence("A2", "The pandemic is reshaping Australia towards a smaller, older population."), evidence("A28", "Reduced migration is expected to have lasting economic consequences.")], B: [evidence("B25", "Migration will become necessary to address demographic change."), evidence("B26", "A fair migration policy must include both wealthy and poorer countries.")] },
  }),
  paper("9239-w23-12", "Hosting the Olympics", "Sport, public spending and community benefits", 2, {
    q1a: {
      items: [item("Minimise overall costs", "cost", "financial burden", "taxpayer debt"), item("Self-sufficient sustainable solution", "self-sufficient", "sustainable solution")],
      sentences: [answer("A9", "Minimise overall costs"), answer("A10", "Minimise overall costs"), answer("A12", "Minimise overall costs"), answer("A13", "Minimise overall costs"), answer("A17", "Minimise overall costs"), answer("A28", "Self-sufficient sustainable solution")],
    },
    q1b: {
      items: [item("Private sponsors", "private sponsors"), item("International Olympic Committee", "international olympic committee", "ioc"), item("Taxpayers", "taxpayers", "the public", "albertans")],
      sentences: [answer("B17", "Private sponsors", "International Olympic Committee"), answer("B18", "Taxpayers")],
    },
    q2: {
      strong: [evidence("A4", "An organisers' estimate supplies a concrete baseline for costs."), evidence("A5", "The National Audit Board provides a named official forecast that can be compared with the organisers' estimate."), evidence("A11", "Numerical examples from two named host cities illustrate environmental and human costs."), evidence("A22", "A specific historical proposal demonstrates that a permanent site has been considered before.")],
      weak: [evidence("A8", "The GDP forecast has no identified source or method."), evidence("A11", "A wide displacement range and no cited study limit precision and verification."), evidence("A14", "Many democratic nations is vague and does not identify which countries or how many."), evidence("A23", "The IOC's motives are asserted without supporting testimony or evidence.")],
    },
    q3: { A: [evidence("A16", "The IOC should consider a permanent Olympic location."), evidence("A28", "A permanent location in Greece is proposed as a sustainable solution.")], B: [evidence("B32", "Voters should weigh financial costs alongside benefits that cannot be measured.")] },
  }),
  paper("9239-m24-12", "The global coffee trade", "Food economics and fair prices for farmers", 3, {
    q1a: {
      items: [item("Fix distribution problems", "distribution problems"), item("Address labour shortages", "labour shortages", "labor shortages"), item("Fair global trade", "fair global trade"), item("Broader climate action", "climate action")],
      sentences: [answer("A33", "Fix distribution problems", "Address labour shortages"), answer("A34", "Fair global trade", "Broader climate action")],
    },
    q1b: {
      items: [item("Ethiopia", "ethiopi"), item("Uganda", "ugand"), item("Kenya", "kenya")],
      sentences: [answer("B10", "Ethiopia", "Uganda"), answer("B16", "Kenya")],
    },
    q2: {
      strong: [evidence("A9", "A dated market price and percentage change quantify the price rise."), evidence("A13", "A named UN trade organisation is a relevant authoritative source for shipping data."), evidence("A24", "The named source and proportion help show why small farmers matter to supply."), evidence("A30", "A specific region and historical temperature change give a concrete example of warming.")],
      weak: [evidence("A4", "The large consumption estimate is not attributed to a named source."), evidence("A17", "Thousands is vague and one country's experience may not represent the entire coffee market."), evidence("A28", "The prediction has no named source, and could be affected expresses uncertainty."), evidence("A30", "The temperature figure is not sourced and one region cannot establish a global pattern alone.")],
    },
    q3: { A: [evidence("A33", "Distribution and labour problems require short-term action."), evidence("A34", "Fair trade and climate action are the longer-term solutions.")], B: [evidence("B23", "A quota-based International Coffee Agreement is proposed."), evidence("B25", "Global trade rules should change through a framework that supports farmers.")] },
  }),
  paper("9239-m25-12", "Trophy hunting", "Animal rights, conservation and tourism", 2, {
    q1a: {
      items: [item("World Animal Protection survey", "world animal protection", "wap"), item("Humane Society International/Africa survey", "humane society international", "hsi/africa")],
      sentences: [answer("A6", "World Animal Protection survey"), answer("A10", "Humane Society International/Africa survey")],
    },
    q1b: {
      items: [item("International Union for Conservation of Nature", "international union for conservation of nature", "iucn"), item("Gilgit-Baltistan Forest and Wildlife Department", "forest and wildlife department"), item("World Wide Fund for Nature", "world wide fund", "wwf")],
      sentences: [answer("B11", "International Union for Conservation of Nature"), answer("B16", "Gilgit-Baltistan Forest and Wildlife Department", "World Wide Fund for Nature")],
    },
    q2: {
      strong: [evidence("A6", "A large sample includes international visitors relevant to the tourism claim."), evidence("A8", "A quantified survey result directly addresses preferences about tourism."), evidence("A11", "The survey includes varied demographic groups, supporting representativeness."), evidence("A18", "Animal and species totals show the scale of hunting across a defined period.")],
      weak: [evidence("A6", "The commissioning animal-protection organisation has an interest in the outcome; recruitment and wording are not supplied."), evidence("A9", "Stated intentions to avoid travel may not predict actual travel behaviour."), evidence("A14", "Without a doubt is stronger than a survey alone can establish, and the quoted source has an advocacy interest."), evidence("A18", "The hunting total does not by itself establish the impact on conservation or tourism.")],
    },
    q3: { A: [evidence("A25", "Ban trophy hunting to improve South Africa's reputation."), evidence("A26", "The ban is linked to wildlife protection and alternative tourism.")], B: [evidence("B29", "The authors argue that the community-based programme offers a successful example worth learning from.")] },
  }),
  paper("9239-w25-12", "Climate activism", "Scientists, civil disobedience and public protest", 2, {
    q1a: {
      items: [item("Tierra Curry", "tierra curry", "curry"), item("Peter Kalmus", "peter kalmus", "kalmus")],
      sentences: [answer("A18", "Tierra Curry"), answer("A20", "Tierra Curry"), answer("A22", "Peter Kalmus"), answer("A26", "Peter Kalmus")],
    },
    q1b: {
      items: [item("The Australian", "the australian"), item("Courier Mail", "courier mail"), item("Herald Sun", "herald sun")],
      sentences: [answer("B12", "The Australian"), answer("B13", "Courier Mail"), answer("B16", "Courier Mail"), answer("B18", "Herald Sun")],
    },
    q2: {
      strong: [evidence("A3", "A named scientific journal and a numerical warming projection support the urgency of the concern."), evidence("A6", "Participation figures and international scope show that the protests extend beyond one scientist."), evidence("A12", "A named national minister and quantified damage connect climate concerns to a concrete disaster."), evidence("A22", "A named NASA scientist provides relevant specialist knowledge of the issue.")],
      weak: [evidence("A6", "Around 1000 and more than 25 are approximate; participation alone does not prove the tactic works."), evidence("A10", "Thousands lacks an exact count or identified source."), evidence("A17", "Activists' own claims about drawing attention do not measure changes in policy or public opinion."), evidence("A28", "The prediction about future protest is an opinion rather than evidence of its effectiveness.")],
    },
    q3: { A: [evidence("A1", "Scientists are urged to engage in civil disobedience."), evidence("A2", "The aim is faster and more substantial government climate action.")], B: [evidence("B29", "Mass collective action is preferred to publicity stunts."), evidence("B31", "Speaking and acting is better than remaining silent or doing nothing.")] },
  }),
];
