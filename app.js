'use strict';
const links = window.PORTFOLIO_LINKS || {};
const safeLink = value => {
  if (!value) return null;
  try { const url = new URL(value, location.href); return ['https:', 'http:'].includes(url.protocol) && (url.origin === location.origin || url.protocol === 'https:') ? url.href : null; } catch { return null; }
};
for (const button of document.querySelectorAll('[data-contact]')) {
  const key = button.dataset.contact;
  const href = safeLink(links[key]);
  if (!href) continue;
  const anchor = document.createElement('a');
  anchor.className = button.className;
  anchor.textContent = button.textContent;
  anchor.href = href;
  anchor.dataset.contact = key;
  if (key === 'cv') anchor.setAttribute('download', 'Анна Жир — CV.pdf');
  else { anchor.target = '_blank'; anchor.rel = 'noopener noreferrer'; }
  button.replaceWith(anchor);
}
for (const card of document.querySelectorAll('[data-project]')) {
  const href = safeLink(links[card.dataset.project]);
  if (!href) continue;
  if (card.tagName === 'A') { card.href = href; continue; }
  const anchor = document.createElement('a');
  for (const attr of card.attributes) anchor.setAttribute(attr.name, attr.value);
  anchor.href = href; anchor.target = '_blank'; anchor.rel = 'noopener noreferrer';
  anchor.setAttribute('aria-label', `${card.querySelector('h2').textContent}. Читать кейс в новой вкладке`);
  anchor.append(...card.childNodes); card.replaceWith(anchor);
}
const gallery = document.querySelector('.concept-gallery');
const previousConcept = document.querySelector('.gallery-prev');
const nextConcept = document.querySelector('.gallery-next');
const galleryBehavior = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
function updateGalleryEdges() {
  previousConcept.disabled = gallery.scrollLeft <= 2;
  nextConcept.disabled = gallery.scrollLeft >= gallery.scrollWidth - gallery.clientWidth - 2;
}
function moveGallery(direction) {
  const step = gallery.querySelector('.concept').getBoundingClientRect().width + parseFloat(getComputedStyle(gallery).gap);
  gallery.scrollBy({left: direction * step, behavior: galleryBehavior()});
}
previousConcept.addEventListener('click', () => moveGallery(-1));
nextConcept.addEventListener('click', () => moveGallery(1));
gallery.addEventListener('scroll', updateGalleryEdges, {passive:true});
new ResizeObserver(updateGalleryEdges).observe(gallery);
updateGalleryEdges();
gallery.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const step = gallery.querySelector('.concept').getBoundingClientRect().width + parseFloat(getComputedStyle(gallery).gap);
  gallery.scrollBy({ left: event.key === 'ArrowRight' ? step : -step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
});
// Wheel over the gallery moves the strip only while there are more slides in that direction.
gallery.addEventListener('wheel', event => {
  if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
  const max = gallery.scrollWidth - gallery.clientWidth;
  if (max < 1 || (event.deltaY < 0 && gallery.scrollLeft <= 0) || (event.deltaY > 0 && gallery.scrollLeft >= max - 1)) return;
  event.preventDefault(); gallery.scrollLeft += event.deltaY;
}, { passive: false });
const dialog = document.querySelector('.image-dialog');
const dialogImage = dialog.querySelector('figure img');
let opener;
for (const button of document.querySelectorAll('.concept')) button.addEventListener('click', () => {
  opener = button;
  dialog.querySelector('.fitness-art')?.remove();
  const fitness = button.querySelector('.fitness-art');
  dialogImage.hidden = Boolean(fitness);
  if (fitness) {
    dialogImage.removeAttribute('src');
    const art = fitness.cloneNode(true);
    dialog.querySelector('figure').prepend(art);
    document.dispatchEvent(new CustomEvent('fitness:mount', {detail: art}));
  } else {
    dialogImage.src = button.dataset.image;
    dialogImage.alt = button.querySelector('img').alt;
  }
  document.querySelector('#image-caption').textContent = button.dataset.caption;
  dialog.showModal();
});
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
dialog.addEventListener('close', () => { dialog.querySelector('.fitness-art')?.remove(); opener?.focus({ preventScroll: true }); });

// At the end of the page, the footer arrow aligns with the sticky CV button.
const profile = document.querySelector('.profile');
const footer = document.querySelector('.footer');
const caption = document.querySelector('.footer-caption');
function alignFooter() {
  if (matchMedia('(max-width:760px)').matches) { footer.style.removeProperty('--footer-bottom-space'); return; }
  const contact = profile.querySelector('[data-contact="cv"]');
  const relativeCenter = contact.getBoundingClientRect().top - profile.getBoundingClientRect().top + contact.offsetHeight / 2;
  const stickyTop = parseFloat(getComputedStyle(profile).top);
  const pageBottom = parseFloat(getComputedStyle(document.querySelector('.page')).paddingBottom);
  const bottom = innerHeight - pageBottom - stickyTop - relativeCenter - caption.offsetHeight / 2;
  footer.style.setProperty('--footer-bottom-space', `${Math.max(32, bottom)}px`);
}
new ResizeObserver(alignFooter).observe(profile);
window.addEventListener('resize', alignFooter, {passive:true});
document.fonts.ready.then(alignFooter);
