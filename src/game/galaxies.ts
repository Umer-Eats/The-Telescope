export type Kind =
  | "gas"
  | "rocky"
  | "ringed"
  | "nebula"
  | "cluster"
  | "spiral"
  | "elliptical"
  | "supernova"
  | "pulsar"
  | "blackhole"
  | "comet"
  | "asteroids";

export type Formation = {
  id: string;
  name: string;
  kind: Kind;
  /** Light -> dark for planets; bright accent last for clusters / stars */
  palette: string[];
  seed: number;
  blurb: string;
};

export type Galaxy = {
  id: string;
  name: string;
  blurb: string;
  /** The three task waypoints, in order */
  tasks: [Formation, Formation, Formation];
  /** Other real objects of this galaxy that drift past in the background */
  ambient: Formation[];
};

const F = (id: string, name: string, kind: Kind, palette: string[], seed: number, blurb: string): Formation => ({
  id,
  name,
  kind,
  palette,
  seed,
  blurb,
});

const jupiter = F("jupiter", "Jupiter", "gas", ["#e8d3b0", "#c9a27a", "#a8683f", "#6b3f26"], 11, "The largest planet of the Solar System.");
const saturn = F("saturn", "Saturn", "ringed", ["#f1dfa8", "#d3b878", "#a98c4a", "#6b562b"], 12, "Famous for its icy rings.");
const orion = F("orion-nebula", "Orion Nebula", "nebula", ["#ff6aa0", "#8f4bff", "#4cc9f0", "#ffffff"], 13, "A stellar nursery (M42) in the Milky Way.");

export const GALAXIES: Galaxy[] = [
  {
    id: "milky-way",
    name: "Milky Way",
    blurb: "Home galaxy, a barred spiral of 100+ billion stars.",
    tasks: [jupiter, saturn, orion],
    ambient: [
      F("earth", "Earth", "rocky", ["#5ab0ff", "#2e7fd1", "#1b4f9c", "#0e2d5e"], 21, "Our home planet."),
      F("mars", "Mars", "rocky", ["#e0714a", "#b94a2b", "#8a3219", "#4d1b0d"], 22, "The red planet."),
      F("neptune", "Neptune", "gas", ["#6fa8ff", "#4a7fe0", "#2f58b0", "#1b3470"], 23, "The windy ice giant."),
      F("halley", "Halley's Comet", "comet", ["#8fdcff", "#d9f6ff", "#ffffff"], 24, "A periodic comet visible every ~76 years."),
      F("ceres", "Asteroid Belt (Ceres)", "asteroids", ["#a8a39a", "#7b776e", "#c8c1b4"], 25, "Rocky remnants between Mars and Jupiter."),
      F("crab", "Crab Nebula", "supernova", ["#ff9f43", "#5ad1ff", "#ffd98a", "#ffffff"], 26, "Remnant of the supernova of 1054."),
      F("pleiades", "Pleiades", "cluster", ["#9fd8ff", "#5aa7ff", "#c8e8ff", "#ffffff"], 27, "The Seven Sisters open star cluster."),
      F("sgra", "Sagittarius A*", "blackhole", ["#ff7a18", "#ffb347", "#fff1c1"], 28, "The supermassive black hole at our galaxy's center."),
      F("vela", "Vela Pulsar", "pulsar", ["#6fd3ff", "#a58bff", "#ffffff"], 29, "A fast-spinning neutron star."),
    ],
  },
  {
    id: "andromeda",
    name: "Andromeda Galaxy",
    blurb: "Messier 31, the nearest large spiral galaxy, 2.5 million light-years away.",
    tasks: [
      F("mayall-ii", "Mayall II (G1)", "cluster", ["#ffd98a", "#ffb86b", "#ff9a5a", "#fff4d6"], 31, "The brightest globular cluster in Andromeda."),
      F("ngc-206", "NGC 206", "cluster", ["#8fd0ff", "#c0e6ff", "#5aa0ff", "#ffffff"], 32, "A giant star cloud of young blue stars."),
      F("m32", "Messier 32", "elliptical", ["#ffe2b0", "#ffc77a", "#d9954a", "#fff7e6"], 33, "A compact satellite galaxy of Andromeda."),
    ],
    ambient: [
      F("m31", "Andromeda Galaxy (M31)", "spiral", ["#b8c8ff", "#7f93ff", "#fff1d6", "#ffffff"], 41, "The Andromeda spiral itself."),
      F("m110", "Messier 110 (NGC 205)", "elliptical", ["#d8e0ff", "#a8b4e8", "#7a86c0", "#ffffff"], 42, "Another dwarf satellite galaxy."),
      F("s-andromedae", "SN 1885A (S Andromedae)", "supernova", ["#fff2b0", "#ffb347", "#ff6a3d", "#ffffff"], 43, "The only supernova seen in M31 so far."),
      F("m31-nucleus", "Andromeda Nucleus", "blackhole", ["#ff9a5a", "#ffc27a", "#fff1d0"], 44, "A supermassive black hole at the core of M31."),
    ],
  },
  {
    id: "lmc",
    name: "Large Magellanic Cloud",
    blurb: "A satellite galaxy of the Milky Way, 160,000 light-years away.",
    tasks: [
      F("ngc-1850", "NGC 1850", "cluster", ["#a8d8ff", "#7fb4ff", "#d0e8ff", "#ffffff"], 51, "A young double star cluster in the LMC."),
      F("tarantula", "Tarantula Nebula", "nebula", ["#ff7ab0", "#c24bff", "#4cc9f0", "#ffffff"], 52, "NGC 2070, the most active star-forming region nearby."),
      F("sn1987a", "SN 1987A", "supernova", ["#ffd0a0", "#ff8a5a", "#9fd8ff", "#ffffff"], 53, "The closest observed supernova in centuries."),
    ],
    ambient: [
      F("r136", "R136", "cluster", ["#9fd0ff", "#6aa8ff", "#d6ecff", "#ffffff"], 61, "A cluster of some of the most massive stars known."),
      F("n11", "N11 Nebula", "nebula", ["#ffa070", "#ff5a8a", "#8f6bff", "#ffffff"], 62, "A bubble-shaped star-forming region."),
      F("psr-j0540", "PSR J0540-6919", "pulsar", ["#7fe0ff", "#b58bff", "#ffffff"], 63, "A young, rapidly spinning pulsar."),
      F("lmc-bar", "LMC Bar", "elliptical", ["#ffe8c0", "#ffcf8a", "#d9a05a", "#fff8ea"], 64, "The central bar of stars of the LMC."),
    ],
  },
];

export const TASK_VERBS = ["Identify", "Evidence", "Argument"] as const;
