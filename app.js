'use strict';

const form = document.getElementById('risk-form');
const error = document.getElementById('error');
const money = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 0});
const percent = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 1});

function render() {
  error.hidden = true;
  const input = {};
  for (const field of ['prob', 'loss', 'effP', 'effD', 'cost']) {
    const element = form.elements.namedItem(field);
    if (!element.value.trim()) {
      error.textContent = 'Заполните все поля.';
      error.hidden = false;
      element.focus();
      return;
    }
    input[field] = Number(element.value);
  }
  try {
    const result = window.calculateRisk(input);
    document.getElementById('net').textContent = `${money.format(result.net)} ₽`;
    document.getElementById('base').textContent = `${money.format(result.base)} ₽`;
    document.getElementById('residual').textContent = `${money.format(result.residual)} ₽`;
    document.getElementById('saving').textContent = `${money.format(result.saving)} ₽`;
    document.getElementById('rosi').textContent = result.rosi === null ? 'Не рассчитывается' : `${percent.format(result.rosi)} %`;
  } catch (cause) {
    error.textContent = cause.message;
    error.hidden = false;
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  render();
});
render();
