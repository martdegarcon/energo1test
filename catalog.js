const cards = [...document.querySelectorAll('.product-card')];
const searchInput = document.querySelector('#catalog-search');
const voltageSelect = document.querySelector('#filter-voltage');
const constructionSelect = document.querySelector('#filter-construction');
const purposeSelect = document.querySelector('#filter-purpose');
const resultCount = document.querySelector('#results-count');
const noResults = document.querySelector('#no-results');
const specPanel = document.querySelector('#spec-panel');
const backdrop = document.querySelector('#panel-backdrop');
const specItems = document.querySelector('#spec-items');
const sendSpec = document.querySelector('#send-spec');
let specification = new Set();

function normalize(value) {
  return value.toLocaleLowerCase('ru-RU').replace(/ё/g, 'е').trim();
}

function applyFilters() {
  const query = normalize(searchInput.value);
  const voltage = voltageSelect.value;
  const construction = constructionSelect.value;
  const purpose = purposeSelect.value;
  let shown = 0;

  cards.forEach((card) => {
    const matches = (!query || normalize(card.dataset.name).includes(query))
      && (voltage === 'all' || card.dataset.voltage === voltage)
      && (construction === 'all' || card.dataset.construction === construction)
      && (purpose === 'all' || card.dataset.purpose === purpose);
    card.hidden = !matches;
    if (matches) shown += 1;
  });

  resultCount.textContent = String(shown);
  noResults.hidden = shown !== 0;
}

[searchInput, voltageSelect, constructionSelect, purposeSelect].forEach((control) => {
  control?.addEventListener(control === searchInput ? 'input' : 'change', applyFilters);
});

document.querySelector('#reset-filters')?.addEventListener('click', () => {
  searchInput.value = '';
  voltageSelect.value = 'all';
  constructionSelect.value = 'all';
  purposeSelect.value = 'all';
  applyFilters();
});

function openSpecification() {
  specPanel.classList.add('open');
  backdrop.classList.add('open');
  specPanel.setAttribute('aria-hidden', 'false');
  document.body.classList.add('panel-open');
}

function closeSpecification() {
  specPanel.classList.remove('open');
  backdrop.classList.remove('open');
  specPanel.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('panel-open');
}

function renderSpecification() {
  const count = specification.size;
  document.querySelectorAll('.spec-count').forEach((node) => { node.textContent = String(count); });
  cards.forEach((card) => {
    const button = card.querySelector('.add-spec');
    const added = specification.has(card.dataset.name);
    button.classList.toggle('added', added);
    button.textContent = added ? 'Добавлено ✓' : 'В спецификацию +';
  });

  if (!count) {
    specItems.innerHTML = '<p class="spec-empty">Добавляйте нужные опоры из каталога. Список войдёт в письмо инженеру.</p>';
    sendSpec.classList.add('disabled');
    sendSpec.href = 'mailto:info@energo-1.ru';
    return;
  }

  specItems.innerHTML = [...specification].map((name) => {
    const card = cards.find((item) => item.dataset.name === name);
    return `<div class="spec-item"><div><strong>${name}</strong><br><span>${card.dataset.voltage} кВ · ${card.querySelector('dd').textContent}</span></div><button type="button" data-remove="${name}" aria-label="Удалить ${name}">Удалить</button></div>`;
  }).join('');
  const body = `Здравствуйте! Прошу подготовить ТКП по следующим позициям:\n\n${[...specification].map((name, index) => `${index + 1}. ${name}`).join('\n')}\n\nКонтактные данные:\nКомпания:\nИмя:\nТелефон:`;
  sendSpec.href = `mailto:info@energo-1.ru?subject=${encodeURIComponent('Запрос ТКП по спецификации')}&body=${encodeURIComponent(body)}`;
  sendSpec.classList.remove('disabled');
}

cards.forEach((card) => {
  card.querySelector('.add-spec')?.addEventListener('click', () => {
    const name = card.dataset.name;
    specification.has(name) ? specification.delete(name) : specification.add(name);
    renderSpecification();
    if (specification.has(name)) openSpecification();
  });
});

specItems?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  specification.delete(button.dataset.remove);
  renderSpecification();
});

document.querySelectorAll('.spec-open').forEach((button) => button.addEventListener('click', openSpecification));
document.querySelector('.spec-close')?.addEventListener('click', closeSpecification);
backdrop?.addEventListener('click', closeSpecification);
document.querySelector('#clear-spec')?.addEventListener('click', () => { specification.clear(); renderSpecification(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeSpecification(); });

const params = new URLSearchParams(window.location.search);
if (params.has('construction')) constructionSelect.value = params.get('construction');
if (params.has('voltage')) voltageSelect.value = params.get('voltage');
applyFilters();
renderSpecification();
