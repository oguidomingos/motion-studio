export const ensureFont = (href: string) => {
  if (!href) return;
  const existing = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).find((l) => l.getAttribute('href') === href);
  if (existing) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
};
