'use strict';

// One annual loss scenario: damage D occurs with probability p, otherwise zero.
// The calculation is the isolated pure function from an educational project.
function calculate(r) {
  for (const key of ['prob', 'loss', 'effP', 'effD', 'cost']) {
    if (typeof r[key] !== 'number' || !Number.isFinite(r[key]) || r[key] < 0)
      throw new Error('Значения должны быть конечными неотрицательными числами');
  }
  if (r.prob > 100 || r.effP > 100 || r.effD > 100)
    throw new Error('Вероятность и эффективность должны быть от 0 до 100%');
  if (r.loss > 1e9 || r.cost > 1e9) throw new Error('Значение слишком велико');
  const p = r.prob / 100;
  const base = p * r.loss;
  const pAfter = p * (1 - r.effP / 100);
  const dAfter = r.loss * (1 - r.effD / 100);
  const residual = pAfter * dAfter;
  const saving = base - residual;
  const net = saving - r.cost;
  const variance = p * (1-p) * r.loss ** 2;
  return {base, pAfter, dAfter, residual, saving, net, variance,
    sigma: Math.sqrt(variance),
    rosi: r.cost === 0 ? null : net / r.cost * 100};
}

if (typeof module !== 'undefined' && module.exports) module.exports = {calculate};
if (typeof window !== 'undefined') window.calculateRisk = calculate;
