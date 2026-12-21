// Difficulty presets. Easy matches the current tuning; Hard is the
// original baseline; Impossible stacks the enemy.

export const DIFFICULTIES = {
  easy: {
    name: 'Easy',
    goldRate: 30,
    enemyHealthMul: 0.5,
    enemyDamageMul: 0.5,
    spawnMin: 6,
    spawnMax: 10,
  },
  hard: {
    name: 'Hard',
    goldRate: 20,
    enemyHealthMul: 1,
    enemyDamageMul: 1,
    spawnMin: 3,
    spawnMax: 5,
  },
  impossible: {
    name: 'Impossible',
    goldRate: 12,
    enemyHealthMul: 1.5,
    enemyDamageMul: 1.5,
    spawnMin: 1.5,
    spawnMax: 3,
  },
};
