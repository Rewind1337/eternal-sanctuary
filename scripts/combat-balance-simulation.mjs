#!/usr/bin/env node
/**
 * First-pass targeting/coefficient simulation for Eternal Sanctuary.
 *
 * Run:
 *   node scripts/combat-balance-simulation.mjs
 *
 * This is a balance-analysis helper, not the combat engine.
 * It normalizes every scaling stat to 100 and every enemy to 50 Defence,
 * with neutral Aspect matchups and no crits/statuses/shields/overkill.
 */

const SCALING_STAT = 100;
const ENEMY_DEFENCE = 50;
const DEFENCE_MULTIPLIER = 100 / (100 + ENEMY_DEFENCE);

const POSITIONS = ["F1", "F2", "B1", "B2", "B3"];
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

const SKILLS = [
  { name: "Tessa — single (C)", pattern: "single", coefficients: [110] },
  { name: "Solenne — single (S)", pattern: "single", coefficients: [165] },
  { name: "Maelis — random one", pattern: "random-one", coefficients: [145] },
  { name: "Maren — two random", pattern: "two-random", coefficients: [130] },
  { name: "Ilyra — two random", pattern: "two-random", coefficients: [105] },
  { name: "Dax — adjacent", pattern: "adjacent", coefficients: [100, 60] },
  { name: "Rook — bounce three", pattern: "bounce-three", coefficients: [160, 110, 75] },
  { name: "Neri — AoE", pattern: "all-enemies", coefficients: [85] },
  { name: "S-rank — AoE baseline", pattern: "all-enemies", coefficients: [100] },
  { name: "Vexa — AoE", pattern: "all-enemies", coefficients: [105] },
];

function eligibleEnemies(formation) {
  const frontRow = formation.filter((position) => position === "F1" || position === "F2");
  return frontRow.length > 0 ? frontRow : formation;
}

function resolveSkill(skill, formation) {
  const eligible = eligibleEnemies(formation);
  let targets = [];
  let coefficientTotal = 0;

  switch (skill.pattern) {
    case "single":
    case "random-one":
      targets = eligible.slice(0, 1);
      coefficientTotal = targets.length ? skill.coefficients[0] : 0;
      break;

    case "two-random":
      // A deterministic representative sample. With equal enemy stats, which
      // eligible enemies are rolled does not change aggregate damage.
      targets = eligible.slice(0, 2);
      coefficientTotal = targets.length * skill.coefficients[0];
      break;

    case "adjacent": {
      // Model best legal primary-target selection: maximize total coefficients.
      const candidates = eligible.map((primary) => {
        const neighbours = formation.filter(
          (position) => position !== primary && ADJACENCY[primary].includes(position),
        );
        return {
          primary,
          targets: [primary, ...neighbours],
          total: skill.coefficients[0] + neighbours.length * skill.coefficients[1],
        };
      });
      candidates.sort((a, b) => b.total - a.total);
      const best = candidates[0];
      targets = best?.targets ?? [];
      coefficientTotal = best?.total ?? 0;
      break;
    }

    case "bounce-three": {
      // The first target must be eligible. Later bounces may hit any other
      // living enemy, following the current skill wording.
      const primary = eligible[0];
      targets = primary
        ? [primary, ...formation.filter((position) => position !== primary)].slice(0, 3)
        : [];
      coefficientTotal = targets.reduce(
        (total, _position, index) => total + skill.coefficients[index],
        0,
      );
      break;
    }

    case "all-enemies":
      targets = [...formation];
      coefficientTotal = targets.length * skill.coefficients[0];
      break;

    default:
      throw new Error(`Unsupported pattern: ${skill.pattern}`);
  }

  const normalizedDamage = (SCALING_STAT * coefficientTotal / 100) * DEFENCE_MULTIPLIER;
  return {
    targets,
    coefficientTotal,
    normalizedDamage,
    perTargetDamage: targets.length ? normalizedDamage / targets.length : 0,
  };
}

function rounded(value) {
  return value.toFixed(1);
}

function printCompactTeamSizeTable() {
  const compact = Object.entries(FORMATIONS).slice(0, 5);
  console.log("\nCOMPACT FORMATIONS — POST-DEFENCE NORMALIZED DAMAGE");
  console.log("Scaling stat 100; target Defence 50; Aspect neutral; no crit/statuses.");
  console.log(["Skill", ...compact.map(([, formation]) => String(formation.length))].join(" | "));
  console.log(["---", ...compact.map(() => "---:")].join(" | "));

  for (const skill of SKILLS) {
    const values = compact.map(([, formation]) =>
      rounded(resolveSkill(skill, formation).normalizedDamage),
    );
    console.log([skill.name, ...values].join(" | "));
  }
}

function printFormationComparison() {
  console.log("\nFORMATION COMPARISON — POST-DEFENCE NORMALIZED DAMAGE");
  const names = [
    "3 enemies — compact",
    "3 enemies — spread",
    "4 enemies — compact",
    "4 enemies — spread",
  ];
  const compared = SKILLS.filter((skill) =>
    ["Maren — two random", "Ilyra — two random", "Dax — adjacent", "Rook — bounce three", "S-rank — AoE baseline"].includes(skill.name),
  );
  console.log(["Skill", ...names].join(" | "));
  console.log(["---", ...names.map(() => "---:")].join(" | "));
  for (const skill of compared) {
    const values = names.map((name) =>
      rounded(resolveSkill(skill, FORMATIONS[name]).normalizedDamage),
    );
    console.log([skill.name, ...values].join(" | "));
  }
}

function printAssumptions() {
  console.log("\nASSUMPTIONS");
  console.log(`- Defence multiplier: 100 / (100 + ${ENEMY_DEFENCE}) = ${DEFENCE_MULTIPLIER.toFixed(3)}`);
  console.log("- Ordinary/random/lowest-Health target eligibility is restricted to the Front Row while it has a living unit.");
  console.log("- Adjacent skills choose a legal primary target maximizing total coefficient; adjacent living units can include the Back Row.");
  console.log("- Bounce's first target must be eligible; later bounces can hit any other living enemy.");
  console.log("- Two-random skills hit up to two eligible enemies; the target sample is deterministic because all enemies are identical.");
  console.log("- No crits, Aspect multipliers, status bonuses/reactions, shields, target deaths, or overkill.");
}

printAssumptions();
printCompactTeamSizeTable();
printFormationComparison();
