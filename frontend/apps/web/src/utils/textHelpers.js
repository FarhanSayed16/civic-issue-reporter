/** Strip demo/seed prefixes so cards look production-ready. */
export function cleanIssueText(text) {
  if (!text) return '';
  return String(text)
    .replace(/^\s*\[(?:SEED|DEMO)\]\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Title-case category for cards (not full SCREAMING CAPS). */
export function formatCategory(category) {
  if (!category) return 'Uncategorized';
  return String(category)
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
