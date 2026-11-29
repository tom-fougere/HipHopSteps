const list = document.querySelector('#steps-list');
const search = document.querySelector('#search');
const styleFilter = document.querySelector('#style-filter');
const empty = document.querySelector('#empty-state');
const count = document.querySelector('#step-count');
const selectedStyles = new Set();

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

function renderIllustrations(illustrations) {
  if (!illustrations.length) return '';

  return `<div class="motion">${illustrations.map(({ src, width, height, view, alt }) => `
      ${view ? `<span class="motion-view">${escapeHtml(view)}</span>` : ''}
      <img class="step-illustration" src="${escapeHtml(src)}"${width > 0 && height > 0 ? ` width="${Number(width)}" height="${Number(height)}"` : ''} alt="${escapeHtml(alt ?? '')}">`).join('')}
    </div>`;
}

function renderLinks(links) {
  return links.filter(link => /^https?:\/\//i.test(link)).map(link =>
    `<a href="${escapeHtml(link)}">${escapeHtml(link)}</a>`
  ).join('');
}

function render(steps) {
  const visible = steps.filter(step => matchesStep(step, search.value, '')
    && (!selectedStyles.size || step.styles.some(style => selectedStyles.has(style))));

  list.innerHTML = visible.map(step => `<article class="step-row${step.illustrations?.length ? '' : ' step-row-without-illustration'}" aria-labelledby="${escapeHtml(step.id)}-name">
    <div class="step-info">
      <span class="step-number">${String(steps.indexOf(step) + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}</span>
      <h2 id="${escapeHtml(step.id)}-name">${escapeHtml(step.name)}</h2>
      <div class="style-tags">${step.styles.map(style => `<span class="style-tag">${escapeHtml(style)}</span>`).join('')}</div>
    </div>
    ${renderIllustrations(step.illustrations ?? [])}
    <p class="step-note">${escapeHtml(step.description)}</p>
    <div class="step-links" aria-label="Liens pour ${escapeHtml(step.name)}">${renderLinks(step.links ?? [])}</div>
  </article>`).join('');

  count.textContent = `${visible.length} pas`;
  empty.hidden = visible.length !== 0;
}

function showCatalog(steps) {
  if (!Array.isArray(steps) || !steps.every(step => step
    && typeof step.id === 'string' && typeof step.name === 'string'
    && typeof step.description === 'string' && Array.isArray(step.styles)
    && (step.aliases == null || Array.isArray(step.aliases))
    && (step.links == null || Array.isArray(step.links))
    && (step.illustrations == null || Array.isArray(step.illustrations)))) {
    throw new Error('Format de catalogue invalide');
  }

  const styles = [...new Set(steps.flatMap(step => step.styles))].sort((a, b) => a.localeCompare(b, 'fr'));
  const update = () => render(steps);
  for (const style of styles) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'style-filter-button';
    button.textContent = style;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      if (selectedStyles.has(style)) selectedStyles.delete(style);
      else selectedStyles.add(style);
      button.setAttribute('aria-pressed', String(selectedStyles.has(style)));
      update();
    });
    styleFilter.append(button);
  }
  update();
  search.addEventListener('input', update);
  document.addEventListener('keydown', event => {
    if (event.key === '/' && document.activeElement !== search && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      search.focus();
    }
    if (event.key === 'Escape' && document.activeElement === search) {
      search.value = '';
      update();
      search.blur();
    }
  });
}

function selectLocalCatalog() {
  const panel = document.querySelector('#local-catalog');
  const input = document.querySelector('#catalog-file');
  const message = document.querySelector('#catalog-file-error');
  panel.hidden = false;
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;

    input.disabled = true;
    message.hidden = true;
    try {
      showCatalog(JSON.parse(await file.text()));
      panel.hidden = true;
      search.focus();
    } catch (error) {
      message.textContent = 'Ce fichier ne contient pas un catalogue valide. Sélectionne HipHopStepsList.json dans le dossier du projet.';
      message.hidden = false;
      input.value = '';
      console.error('Lecture du fichier impossible', error);
    } finally {
      input.disabled = false;
    }
  });
}

async function loadCatalog() {
  if (location.protocol === 'file:') {
    selectLocalCatalog();
    return;
  }

  try {
    const response = await fetch('./HipHopStepsList.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    showCatalog(await response.json());
  } catch (error) {
    empty.textContent = 'Impossible de charger HipHopStepsList.json. Vérifie que le serveur publie le dossier du projet, puis recharge la page.';
    empty.hidden = false;
    console.error('Chargement du répertoire impossible', error);
  }
}

loadCatalog();
