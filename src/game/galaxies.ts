import formationData from "./formations.json";

export type GalaxyId = "milky-way" | "andromeda" | "lmc" | "triangulum" | "smc" | "whirlpool" | "pinwheel" | "bodes" | "cigar" | "sombrero" | "centaurus-a";
export type Kind = "gas" | "rocky" | "ringed" | "nebula" | "cluster" | "supernova" | "comet" | "galaxy" | "planet-candidate";
export type Formation = {
  id: string;
  name: string;
  galaxyId: GalaxyId;
  kind: Kind;
  blurb: string;
  appearance: string;
  sourceUrl: string;
  colorBasis: "natural-approximation" | "optical-interpretation" | "artist-concept";
  colorNote: string;
  sprite: { sheet: number; slot: number };
};
export type Galaxy = {
  id: GalaxyId;
  name: string;
  blurb: string;
  tasks: [Formation, Formation, Formation];
  ambient: Formation[];
};
export const FORMATIONS = formationData as Formation[];
export const FORMATION_BY_ID = Object.fromEntries(FORMATIONS.map(f => [f.id, f])) as Record<string, Formation>;

function galaxy(id: GalaxyId, name: string, blurb: string, taskIds: [string, string, string]): Galaxy {
  const tasks = taskIds.map(key => FORMATION_BY_ID[key]) as Galaxy["tasks"];
  return { id, name, blurb, tasks, ambient: FORMATIONS.filter(f => f.galaxyId === id && !taskIds.includes(f.id)) };
}
export const GALAXIES: Galaxy[] = [
  galaxy("milky-way", "Milky Way", "Our barred spiral home galaxy, including the Solar System.", ["jupiter", "saturn", "orion-nebula"]),
  galaxy("andromeda", "Andromeda Galaxy", "M31: a neighboring spiral galaxy with star clouds, clusters and a complex nucleus.", ["mayall-ii", "ngc-206", "b023-g078"]),
  galaxy("lmc", "Large Magellanic Cloud", "A satellite galaxy of the Milky Way, rich in young star clusters and gas clouds.", ["ngc-1850", "tarantula", "sn1987a"]),
  galaxy("triangulum", "Triangulum Galaxy", "M33: a nearby spiral with giant stellar nurseries.", ["m33", "ngc-604", "ngc-595"]),
  galaxy("smc", "Small Magellanic Cloud", "An irregular satellite of the Milky Way with young star-forming regions.", ["smc-wide", "ngc-346", "ngc-602"]),
  galaxy("whirlpool", "Whirlpool Galaxy", "M51: a spiral galaxy with sweeping arms and a bright stellar centre.", ["m51", "m51-core", "m51-arms"]),
  galaxy("pinwheel", "Pinwheel Galaxy", "M101: a face-on spiral with giant ionised-hydrogen regions.", ["m101", "ngc-5461", "ngc-5471"]),
  galaxy("bodes", "Bode's Galaxy", "M81: a spiral galaxy with a luminous bulge and star-forming arms.", ["m81", "m81-core", "m81-arms"]),
  galaxy("cigar", "Cigar Galaxy", "M82: a starburst galaxy driving a large-scale wind.", ["m82", "m82-core", "m82-wind"]),
  galaxy("sombrero", "Sombrero Galaxy", "M104: a nearly edge-on galaxy with a dark dust ring and bright bulge.", ["m104", "m104-dust", "m104-bulge"]),
  galaxy("centaurus-a", "Centaurus A", "NGC 5128: an active galaxy with a dust lane and energetic jet.", ["ngc-5128", "cena-dust", "cena-jet"]),
];

/** Stable assignments: changing catalogue order never changes a mission's galaxy. */
export const MISSION_GALAXIES: Record<string, GalaxyId> = {
  "robots-healthcare-2013": "milky-way",
  "9239-s23-11": "andromeda",
  "9239-s23-12": "lmc",
  "9239-s23-13": "triangulum",
  "9239-w24-12": "smc",
  "9239-s25-13": "whirlpool",
  "9239-m23-12": "pinwheel",
  "9239-w23-12": "bodes",
  "9239-m24-12": "cigar",
  "9239-m25-12": "sombrero",
  "9239-w25-12": "centaurus-a",
};

export function missionGalaxy(paperId: string): Galaxy {
  const found = GALAXIES.find(g => g.id === MISSION_GALAXIES[paperId]);
  if (!found) throw new Error(`Mission ${paperId} needs an explicit galaxy assignment.`);
  return found;
}
export const TASK_VERBS = ["Identify", "Evidence", "Argument"] as const;
