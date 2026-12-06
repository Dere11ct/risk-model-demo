'use strict';

// One annual loss scenario: damage D occurs with probability p, otherwise zero.
// The calculation is the isolated pure function from an educational project.
const RISK_FIELDS = {
  prob: {name: 'Вероятность события', max: 100, unit: '%'},
  loss: {name: 'Ущерб при событии', max: 1e9, unit: '₽'},
  effP: {name: 'Снижение вероятности мерой', max: 100, unit: '%'},
  effD: {name: 'Снижение ущерба мерой', max: 100, unit: '%'},
  cost: {name: 'Годовая стоимость меры', max: 1e9, unit: '₽'},
};

function fail(key, message) {
  const error = new Error(message);
  error.field = key;
  return error;
}

function calculate(r) {
  for (const key of Object.keys(RISK_FIELDS)) {
    const {name, max, unit} = RISK_FIELDS[key];
    const range = `от 0 до ${max.toLocaleString('ru-RU')} ${unit}`;
    if (typeof r[key] !== 'number' || !Number.isFinite(r[key]))
      throw fail(key, `Поле «${name}» должно быть числом (${range})`);
    if (r[key] < 0 || r[key] > max)
      throw fail(key, `Поле «${name}»: допустимо значение ${range}`);
  }
  const p = r.prob / 100;
  const base = p * r.loss;
  const pAfter = p * (1 - r.effP / 100);
  const dAfter = r.loss * (1 - r.effD / 100);
  const residual = pAfter * dAfter;
  const saving = base - residual;
  const net = saving - r.cost;
  return {base, pAfter, dAfter, residual, saving, net,
    rosi: r.cost === 0 ? null : net / r.cost * 100};
}

if (typeof module !== 'undefined' && module.exports) module.exports = {calculate};
if (typeof window !== 'undefined') window.calculateRisk = calculate;
