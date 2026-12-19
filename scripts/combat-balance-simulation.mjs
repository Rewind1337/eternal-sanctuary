#!/usr/bin/env node
/**
 * First-pass targeting/coefficient simulation for Eternal Sanctuary.
 *
 * Run from the repository root:
 *   node scripts/combat-balance-simulation.mjs
 *
 * This is a balance-analysis helper, not the combat engine. It normalizes
 * scaling stats and enemy Defence so target patterns and coefficients can be
 * compared without hero progression, critical hits, statuses or reactions.
 */

const SCALING_STAT = 100;
const ENEMY_DEFENCE = 50;
const DEFENCE_MULTIPLIER = 100 / (100 + ENEMY_DEFENCE);
const FRONT_ROW = new Set(["F1", "F2"]);

const ADJACENCY = {
  F1: ["F2", "B1", "B2"],
  F2: ["F1", "B2", "B3"],
  B1: ["B2", "F1"],
  B2: ["B1", "B3", "F1", "F2"],
  B3: ["B2", "F2"],
};

const FORMATIONS = {
  "1 enemy — compact": ["F1"],
  "2 enemies — compact": ["F1", "F2"],
  "3 enemies — compact": ["F1", "F2", "B2"],
  "4 enemies — compact": ["F1", "F2", "B1", "B2"],
  "5 enemies — full": ["F1", "F2", "B1", "B2", "B3"],
  "3 enemies — spread": ["F1", "B1", "B3"],
  "4 enemies — spread": ["F1", "F2", "B1", "B3"],
};

// Keep the complete shared vocabulary visible here. Ally-side patterns are
// catalogued for completeness but do not produce enemy damage in this script.
const SUPPORTED_PATTERNS = new Set([
  "single",
  "lowest-health",
  "random-one",
  "random-two",
  "random-three",
  "random-four",
  "adjacent",
  "bounce-one",
  "bounce-two",
  "bounce-three",
  "two-hit-single",
  "three-hit-single",
  "two-hit-all-enemies",
  "three-hit-all-enemies",
  "all-enemies",
  "all-allies",
  "random-ally",
  "self",
]);

const ALLY_PATTERNS = new Set(["all-allies", "random-ally", "self"]);

// hitCoefficients is a per-hit sequence. For ordinary multi-target attacks,
// the first coefficient is applied to each selected target. Adjacent and
// bounce patterns use a coefficient per affected target.
const SKILLS = [
  { name: "Tessa — single (110%)", pattern: "single", hitCoefficients: [110] },
  { name: "Sable — lowest-health (135%)", pattern: "lowest-health", hitCoefficients: [135] },
  { name: "Solenne — single (165%)", pattern: "single", hitCoefficients: [165] },
  { name: "Maelis — random-one (145%)", pattern: "random-one", hitCoefficients: [145] },
  { name: "Maren — random-two (130%)", pattern: "random-two", hitCoefficients: [130] },
  { name: "Ilyra — random-two (105%)", pattern: "random-two", hitCoefficients: [105] },
  // These two are unused pattern probes, not proposed final skill values.
  // They deliberately bypass the Front Row to show the pattern's full reach.
  { name: "Probe — random-three (100%, bypass)", pattern: "random-three", hitCoefficients: [100], bypassFrontline: true },
  { name: "Probe — random-four (90%, bypass)", pattern: "random-four", hitCoefficients: [90], bypassFrontline: true },
  { name: "Dax — adjacent (100% + 60%)", pattern: "adjacent", hitCoefficients: [100, 60] },
  { name: "Probe — bounce-one (160%)", pattern: "bounce-one", hitCoefficients: [160] },
  { name: "Probe — bounce-two (160% + 110%)", pattern: "bounce-two", hitCoefficients: [160, 110] },
  { name: "Rook — bounce-three (160% + 110% + 75%)", pattern: "bounce-three", hitCoefficients: [160, 110, 75] },
  { name: "Probe — two-hit-single (2 × 82.5%)", pattern: "two-hit-single", hitCoefficients: [82.5, 82.5] },
  { name: "Pip — three-hit-single (3 × 55%)", pattern: "three-hit-single", hitCoefficients: [55, 55, 55] },
  { name: "Neri — all-enemies (85%)", pattern: "all-enemies", hitCoefficients: [85] },
  { name: "S-rank AoE baseline (100%)", pattern: "all-enemies", hitCoefficients: [100] },
  { name: "Vexa — all-enemies (105%)", pattern: "all-enemies", hitCoefficients: [105] },
  { name: "Probe — two-hit-all-enemies (2 × 50%)", pattern: "two-hit-all-enemies", hitCoefficients: [50, 50] },
  { name: "Probe — three-hit-all-enemies (3 × 33⅓%)", pattern: "three-hit-all-enemies", hitCoefficients: [100 / 3, 100 / 3, 100 / 3] },
];

function eligibleEnemies(formation, bypassFrontline = false) {
  if (bypassFrontline) return [...formation];
  const frontRow = formation.filter((position) => FRONT_ROW.has(position));
  return frontRow.length > 0 ? frontRow : [...formation];
}

function resolveSkill(skill, formation) {
  if (!SUPPORTED_PATTERNS.has(skill.pattern)) {
    throw new Error(`Unsupported target pattern "${skill.pattern}" on ${skill.name}`);
  }
  if (ALLY_PATTERNS.has(skill.pattern)) {
    throw new Error(`Ally pattern "${skill.pattern}" does not deal enemy damage in this simulation`);
  }

  const eligible = eligibleEnemies(formation, skill.bypassFrontline === true);
  const targetCoefficients = new Map();
  const addTarget = (position, coefficient) => {
    targetCoefficients.set(position, (targetCoefficients.get(position) ?? 0) + coefficient);
  };
  let targets = [];

  switch (skill.pattern) {
    case "single":
    case "lowest-health":
    case "random-one": {
      targets = eligible.slice(0, 1);
      if (targets.length) addTarget(targets[0], skill.hitCoefficients[0]);
      break;
    }

    case "random-two":
    case "random-three":
    case "random-four": {
      const count = { "random-two": 2, "random-three": 3, "random-four": 4 }[skill.pattern];
      targets = eligible.slice(0, count);
      for (const target of targets) addTarget(target, skill.hitCoefficients[0]);
      break;
    }

    case "adjacent": {
      const candidates = eligible.map((primary) => {
        const neighbours = formation.filter(
          (position) => position !== primary && ADJACENCY[primary].includes(position),
        );
        const coefficients = new Map([[primary, skill.hitCoefficients[0]]]);
        for (const neighbour of neighbours) {
          coefficients.set(neighbour, skill.hitCoefficients[1]);
        }
        const total = [...coefficients.values()].reduce((sum, value) => sum + value, 0);
        return { primary, coefficients, total };
      });
      // Highest aggregate coefficient wins; stable formation order breaks ties.
      candidates.sort((a, b) => b.total - a.total);
      const best = candidates[0];
      if (best) {
        targets = [...best.coefficients.keys()];
        for (const [position, coefficient] of best.coefficients) {
          addTarget(position, coefficient);
        }
      }
      break;
    }

    case "bounce-one":
    case "bounce-two":
    case "bounce-three": {
      const maxTargets = { "bounce-one": 1, "bounce-two": 2, "bounce-three": 3 }[skill.pattern];
      const primary = eligible[0];
      targets = primary
        ? [primary, ...formation.filter((position) => position !== primary)].slice(0, maxTargets)
        : [];
      targets.forEach((position, index) => addTarget(position, skill.hitCoefficients[index]));
      break;
    }

    case "two-hit-single":
    case "three-hit-single": {
      targets = eligible.slice(0, 1);
      if (targets.length) {
        for (const coefficient of skill.hitCoefficients) addTarget(targets[0], coefficient);
      }
      break;
    }

    case "two-hit-all-enemies":
    case "three-hit-all-enemies": {
      targets = [...formation];
      for (const target of targets) {
        for (const coefficient of skill.hitCoefficients) addTarget(target, coefficient);
      }
      break;
    }

    case "all-enemies": {
      targets = [...formation];
      for (const target of targets) addTarget(target, skill.hitCoefficients[0]);
      break;
    }

    default:
      throw new Error(`Pattern "${skill.pattern}" is catalogued but not a damage pattern`);
  }

  const totalCoefficient = [...targetCoefficients.values()].reduce((sum, value) => sum + value, 0);
  const normalizedDamage = (SCALING_STAT * totalCoefficient / 100) * DEFENCE_MULTIPLIER;
  const perTargetDamage = Object.fromEntries(
    [...targetCoefficients].map(([position, coefficient]) => [
      position,
      (SCALING_STAT * coefficient / 100) * DEFENCE_MULTIPLIER,
    ]),
  );

  return { targets, totalCoefficient, normalizedDamage, perTargetDamage };
}

function rounded(value) {
  return value.toFixed(1);
}

function printTable(title, formationNames, skills) {
  console.log(`\n${title}`);
  console.log(`Scaling stat ${SCALING_STAT}; target Defence ${ENEMY_DEFENCE}; neutral Aspect; no crit/statuses.`);
  console.log(["Skill", ...formationNames.map((name) => String(FORMATIONS[name].length))].join(" | "));
  console.log(["---", ...formationNames.map(() => "---:")].join(" | "));
  for (const skill of skills) {
    const values = formationNames.map((name) =>
      rounded(resolveSkill(skill, FORMATIONS[name]).normalizedDamage),
    );
    console.log([skill.name, ...values].join(" | "));
  }
}

function printCompactTeamSizeTable() {
  const names = [
    "1 enemy — compact",
    "2 enemies — compact",
    "3 enemies — compact",
    "4 enemies — compact",
    "5 enemies — full",
  ];
  printTable("COMPACT FORMATIONS — POST-DEFENCE NORMALIZED TOTAL DAMAGE", names, SKILLS);
}

function printFormationComparison() {
  const names = [
    "3 enemies — compact",
    "3 enemies — spread",
    "4 enemies — compact",
    "4 enemies — spread",
  ];
  const compared = SKILLS.filter((skill) =>
    /Maren|Ilyra|Dax|Rook — bounce-three|S-rank AoE|random-three|random-four/.test(skill.name),
  );
  printTable("SAME TEAM SIZE, DIFFERENT FORMATION — POST-DEFENCE NORMALIZED TOTAL DAMAGE", names, compared);
}

function printAssumptions() {
  console.log("\nASSUMPTIONS");
  console.log(`- Defence multiplier: 100 / (100 + ${ENEMY_DEFENCE}) = ${DEFENCE_MULTIPLIER.toFixed(3)}.`);
  console.log("- Ordinary, random and lowest-Health enemy patterns are Front Row-limited while a living Front Row unit remains, unless bypassFrontline is true.");
  console.log("- Adjacent attacks require an eligible primary target, but can hit adjacent enemies in either row; autoplay chooses the primary with the greatest aggregate coefficient.");
  console.log("- Bounce's first target must be eligible; later bounces can hit any other living enemy.");
  console.log("- Random patterns choose distinct eligible targets; the deterministic sample takes formation order because all enemies have identical stats.");
  console.log("- Multi-hit AoE probes use the same total coefficient per enemy as the 100% one-hit AoE baseline.");
  console.log("- Ally patterns (all-allies, random-ally, self) are documented and validated but excluded from enemy-damage totals.");
  console.log("- No crits, Aspect multipliers, status bonuses/reactions, shields, target deaths, or overkill.");
}

printAssumptions();
printCompactTeamSizeTable();
printFormationComparison();
