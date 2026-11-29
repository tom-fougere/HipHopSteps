function matchesStep(step, query, style) {
  const normalizedQuery = query.trim().toLocaleLowerCase('fr');
  const searchableText = [step.name, ...(step.aliases ?? [])].join(' ').toLocaleLowerCase('fr');
  return searchableText.includes(normalizedQuery) && (!style || step.styles.includes(style));
}

if (typeof module !== 'undefined') module.exports = { matchesStep };
