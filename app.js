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

function renderFrames(frames) {
  return `<div class="motion-frames">${frames.map(frame => `
        <figure class="motion-frame">
          ${frame.title || frame.caption ? `<figcaption class="motion-title">${escapeHtml(frame.title || frame.caption)}</figcaption>` : ''}
          <img class="step-illustration" src="${escapeHtml(frame.src)}" alt="${escapeHtml(frame.alt)}">
        </figure>`).join('')}
      </div>`;
}

function renderIllustrations(illustrations, sequence) {
  if (sequence) {
    return `<div class="motion">
      <span class="motion-view">${escapeHtml(sequence.view)}</span>
      ${renderFrames(sequence.frames)}
      ${sequence.complement ? `<span class="motion-view">${escapeHtml(sequence.complement.view)}</span>${renderFrames(sequence.complement.frames)}` : ''}
      ${sequence.legend?.length ? `<div class="motion-legend">${sequence.legend.map(item => `<span><span class="legend-dot" style="background-color:${/^#[0-9a-f]{6}$/i.test(item.color) ? item.color : 'transparent'}" aria-hidden="true"></span>${escapeHtml(item.label)}</span>`).join('')}</div>` : ''}
      ${sequence.note ? `<p class="motion-note">${escapeHtml(sequence.note)}</p>` : ''}
    </div>`;
  }
  if (!illustrations.length) return '';

  return `<div class="motion">${illustrations.map(({ src, width, height, view, alt }) => `
      ${view ? `<span class="motion-view">${escapeHtml(view)}</span>` : ''}
      <img class="step-illustration" src="${escapeHtml(src)}"${width > 0 && height > 0 ? ` width="${Number(width)}" height="${Number(height)}"` : ''} alt="${escapeHtml(alt ?? '')}">`).join('')}
    </div>`;
}

// "videoSurYoutube" : l'auteur interdit la lecture hors de YouTube, la vignette ouvre donc YouTube.
function renderLinks(links, name, surYoutube) {
  return links.filter(link => /^https?:\/\//i.test(link)).map(link => {
    const id = youtubeId(link);
    if (!id) return `<a href="${escapeHtml(link)}">${escapeHtml(link)}</a>`;
    const vertical = /\/shorts\//i.test(link);
    const classes = `video-button${vertical ? ' video-vertical' : ''}`;
    const thumbnail = `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">
        <span class="video-play" aria-hidden="true"></span>`;
    if (surYoutube) {
      return `<a class="${classes}" href="${escapeHtml(link)}" target="_blank" rel="noopener" title="Voir sur YouTube" aria-label="Voir la vidéo sur YouTube : ${escapeHtml(name)}">
        ${thumbnail}
      </a>`;
    }
    return `<button type="button" class="${classes}" data-video="${id}" data-link="${escapeHtml(link)}" data-name="${escapeHtml(name)}" aria-label="Lire la vidéo : ${escapeHtml(name)}">
        ${thumbnail}
      </button>`;
  }).join('');
}

// Le lecteur YouTube n'est chargé qu'au clic, et retiré à la fermeture pour couper le son.
function openVideo({ video, link, name }, vertical) {
  const dialog = document.querySelector('#video-dialog');
  dialog.classList.toggle('video-vertical', vertical);
  dialog.querySelector('#video-title').textContent = name;
  dialog.querySelector('#video-source').href = link;
  const player = document.createElement('iframe');
  player.src = `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&loop=1&playlist=${video}&playsinline=1&rel=0`;
  player.title = `Vidéo : ${name}`;
  player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.allowFullscreen = true;
  dialog.querySelector('.video-player').replaceChildren(player);
  dialog.showModal();
}

function setUpVideos() {
  const dialog = document.querySelector('#video-dialog');
  list.addEventListener('click', event => {
    const button = event.target.closest('button.video-button');
    if (button) openVideo(button.dataset, button.classList.contains('video-vertical'));
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('.video-close')) dialog.close();
  });
  dialog.addEventListener('close', () => dialog.querySelector('.video-player').replaceChildren());
}

function stepPriority(step) {
  if (step.heart === true) return 2;
  return step.favorite === true ? 1 : 0;
}

function renderStepMarker(step) {
  const priority = stepPriority(step);
  if (!priority) return '';

  const isHeart = priority === 2;
  const label = isHeart ? 'Coup de cœur' : 'Favori';
  const shape = isHeart
    ? '<path d="M12 21 3.8 12.8a5.2 5.2 0 0 1 7.4-7.4l.8.8.8-.8a5.2 5.2 0 0 1 7.4 7.4Z"/>'
    : '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9-5-4.9 6.9-1Z"/>';
  return ` <svg class="step-marker ${isHeart ? 'step-marker-heart' : 'step-marker-favorite'}" width="11" height="11" viewBox="0 0 24 24" role="img" aria-label="${label}"><title>${label}</title>${shape}</svg>`;
}

function render(steps) {
  const visible = steps.filter(step => matchesStep(step, search.value, '')
    && (!selectedStyles.size || step.styles.some(style => selectedStyles.has(style))));

  list.innerHTML = visible.map(step => `<article class="step-row${step.sequenceData || step.illustrations?.length ? '' : ' step-row-without-illustration'}" aria-labelledby="${escapeHtml(step.id)}-name">
    <div class="step-info">
      <span class="step-number">${String(steps.indexOf(step) + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}</span>
      <h2 id="${escapeHtml(step.id)}-name">${escapeHtml(step.name)}${renderStepMarker(step)}</h2>
      <div class="style-tags">${step.styles.map(style => `<span class="style-tag">${escapeHtml(style)}</span>`).join('')}</div>
    </div>
    ${renderIllustrations(step.illustrations ?? [], step.sequenceData)}
    <p class="step-note">${escapeHtml(step.description)}</p>
    <div class="step-links" aria-label="Liens pour ${escapeHtml(step.name)}">${renderLinks(step.links ?? [], step.name, step.videoSurYoutube)}</div>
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
  const orderedSteps = [...steps].sort((a, b) => stepPriority(b) - stepPriority(a));
  const update = () => render(orderedSteps);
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
    // "no-cache" : le navigateur redemande si le fichier a changé au lieu de resservir l'ancienne version
    const response = await fetch('./HipHopStepsList.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const steps = await response.json();
    await Promise.all(steps.filter(step => step.sequence).map(async step => {
      try {
        const response = await fetch(step.sequence, { cache: 'no-cache' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const sequence = await response.json();
        if (!Array.isArray(sequence.frames) || !sequence.frames.length) throw new Error('Séquence invalide');
        const base = new URL(step.sequence, location.href);
        // la date de la séquence dans l'adresse évite d'afficher d'anciens dessins gardés en cache
        const version = Date.parse(response.headers.get('Last-Modified')) || '';
        const withSources = part => ({
          ...part,
          frames: part.frames.map(frame => ({ ...frame, src: new URL(version ? `${frame.file}?v=${version}` : frame.file, base).href }))
        });
        step.sequenceData = withSources(sequence);
        if (sequence.complement) step.sequenceData.complement = withSources(sequence.complement);
      } catch (error) {
        console.error('Chargement de la séquence impossible', step.name, error);
      }
    }));
    showCatalog(steps);
  } catch (error) {
    empty.textContent = 'Impossible de charger HipHopStepsList.json. Vérifie que le serveur publie le dossier du projet, puis recharge la page.';
    empty.hidden = false;
    console.error('Chargement du répertoire impossible', error);
  }
}

setUpVideos();
loadCatalog();
