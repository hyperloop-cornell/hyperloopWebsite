// <x-news-card src="news/fall-2025-newsletter.jpeg" type="newsletter" date="Newsletter · Fall 2025" heading="Card title" title="Viewer title">Viewer text</x-news-card>
export default ({ src, type, date, heading, title }, description, { images }) => {
  const { variants, width, height } = images.get(src);
  const view = variants.find(v => v.width >= 800) ?? variants.at(-1);
  return `
<button type="button" class="news-card" data-type="${type}" data-view="${view.url}" data-full="${variants.at(-1).url}" data-tag="${date}" data-title="${title}" data-desc="${description}">
  <span class="doc-preview sm${width === height ? " sq" : ""}"><span class="page block"><x-img src="${src}" alt="${title}" sizes="(min-width: 1024px) 219px, 165px"/><span class="page-cta"><span class="font-label-caps text-[10px] tracking-[0.2em] uppercase text-on-surface">View</span></span></span></span>
  <span class="block font-label-caps text-[10px] text-on-surface-variant/70 uppercase tracking-[0.16em] mb-1">${date}</span>
  <span class="block font-headline-md font-semibold text-on-surface uppercase text-[14px] leading-snug">${heading}</span>
</button>`;
};
