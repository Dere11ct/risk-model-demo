'use strict';

const form = document.getElementById('risk-form');
const error = document.getElementById('error');
const money = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 0});
const percent = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 1});
const FIELDS = ['prob', 'loss', 'effP', 'effD', 'cost'];
const OUTPUTS = ['net', 'base', 'residual', 'saving', 'rosi'];
const ROSI_LIMIT = 1000000;

function fieldLabel(element) {
  const label = form.querySelector(`label[for="${element.id}"]`);
  return label ? label.firstChild.textContent.trim() : element.name;
}

function formatMoney(value) {
  return `${money.format(Math.round(value) || 0)} ₽`;
}

function formatRosi(value) {
  if (value === null) return 'Не рассчитывается';
  if (value > ROSI_LIMIT) return '> 1 000 000 %';
  if (value < -ROSI_LIMIT) return '< −1 000 000 %';
  return `${percent.format(Math.round(value * 10) / 10 || 0)} %`;
}

function reset() {
  for (const id of OUTPUTS) document.getElementById(id).textContent = '—';
  document.getElementById('verdict').textContent = '';
}

function showError(message, element) {
  reset();
  error.textContent = message;
  error.hidden = false;
  if (element) {
    element.setAttribute('aria-invalid', 'true');
    element.setAttribute('aria-describedby', 'error');
    element.focus();
  }
}

function render() {
  error.hidden = true;
  for (const field of FIELDS) {
    const element = form.elements.namedItem(field);
    element.removeAttribute('aria-invalid');
    element.removeAttribute('aria-describedby');
  }
  const input = {};
  for (const field of FIELDS) {
    const element = form.elements.namedItem(field);
    if (element.validity.badInput) {
      showError(`Введите число в поле „${fieldLabel(element)}“`, element);
      return;
    }
    if (!element.value.trim()) {
      showError(`Заполните поле „${fieldLabel(element)}“`, element);
      return;
    }
    input[field] = Number(element.value);
  }
  try {
    const result = window.calculateRisk(input);
    document.getElementById('net').textContent = formatMoney(result.net);
    document.getElementById('base').textContent = formatMoney(result.base);
    document.getElementById('residual').textContent = formatMoney(result.residual);
    document.getElementById('saving').textContent = formatMoney(result.saving);
    document.getElementById('rosi').textContent = formatRosi(result.rosi);
    const rounded = Math.round(result.net);
    document.getElementById('verdict').textContent =
      rounded > 0 ? 'Мера окупается' : rounded < 0 ? 'Мера не окупается' : '';
  } catch (cause) {
    showError(cause.message, cause.field ? form.elements.namedItem(cause.field) : null);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  render();
});
render();
