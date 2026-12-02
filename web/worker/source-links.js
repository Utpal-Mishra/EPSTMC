export function publisherURL(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function publisherLink(url, label) {
  const href = publisherURL(url);
  return href
    ? '<a href="' + h(href) + '" target="_blank" rel="noopener noreferrer">' + h(label) + '</a>'
    : '<span>' + h(label) + ' (source link unavailable)</span>';
}

export function refs(ids, story) {
  const indexed = new Map(story.sources.map(source => [source.id, source]));
  return [...new Set(ids)].map(id => {
    const source = indexed.get(id);
    return source ? publisherLink(source.url, source.publisher + ' · ' + source.title)
      : '<span>Source reference unavailable</span>';
  }).join(' · ');
}

export const sourceLinkProgram = [publisherURL, publisherLink, refs].map(fn => fn.toString()).join('\n');
