function matchesStep(step, query, style) {
  const normalizedQuery = query.trim().toLocaleLowerCase('fr');
  const searchableText = [step.name, ...(step.aliases ?? [])].join(' ').toLocaleLowerCase('fr');
  return searchableText.includes(normalizedQuery) && (!style || step.styles.includes(style));
}

// Identifiant d'une vidéo YouTube (watch, youtu.be, shorts ou embed), sinon null.
function youtubeId(link) {
  const match = /^https?:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})(?![\w-])/i.exec(link);
  return match ? match[1] : null;
}

if (typeof module !== 'undefined') module.exports = { matchesStep, youtubeId };
