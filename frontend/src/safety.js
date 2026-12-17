export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

export function safeLink(source) {
  try {
    const url = new URL(source.url);
    if (url.protocol !== 'https:') return '';
    return `<a class="source-link" href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title || 'Official source')} ↗</a>`;
  } catch {
    return '';
  }
}
