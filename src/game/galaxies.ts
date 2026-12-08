import formationData from "./formations.json";

export type GalaxyId = "milky-way" | "andromeda" | "lmc";
export type Kind = "gas" | "rocky" | "ringed" | "nebula" | "cluster" | "supernova" | "comet";
export type Formation = {
  id: string;
  name: string;
  galaxyId: GalaxyId;
  kind: Kind;
  blurb: string;
  appearance: string;
  sourceUrl: string;
  colorBasis: "natural-approximation" | "optical-interpretation";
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
];
export const TASK_VERBS = ["Identify", "Evidence", "Argument"] as const;
