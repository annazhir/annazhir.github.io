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
// Vertical wheel movement always scrolls the page. Horizontal trackpad input
// and touch swipes use the browser's native scrolling, without interception.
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

// Mouse dragging complements native horizontal trackpad and touch scrolling.
let dragStartX=0,dragStartScroll=0,dragging=false,dragged=false;
gallery.querySelectorAll('img').forEach(image=>{image.draggable=false});
gallery.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='mouse'||event.button!==0)return;
  dragging=true;dragged=false;dragStartX=event.clientX;dragStartScroll=gallery.scrollLeft;
});
gallery.addEventListener('pointermove',event=>{
  if(!dragging)return;const delta=event.clientX-dragStartX;
  if(!dragged&&Math.abs(delta)<7)return;
  if(!dragged){dragged=true;gallery.setPointerCapture(event.pointerId);gallery.classList.add('is-dragging');gallery.style.scrollSnapType='none';}
  gallery.scrollLeft=dragStartScroll-delta;
});
function stopDrag(){if(!dragging)return;dragging=false;gallery.classList.remove('is-dragging');gallery.style.removeProperty('scroll-snap-type');setTimeout(()=>{dragged=false},0)}
gallery.addEventListener('pointerup',stopDrag);gallery.addEventListener('pointercancel',stopDrag);window.addEventListener('pointerup',stopDrag);
gallery.addEventListener('click',event=>{if(dragged){event.preventDefault();event.stopImmediatePropagation()}},true);
const stage=document.querySelector('.concept-stage');
stage.addEventListener('click',event=>{
  if(dragged||!matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine)').matches)return;
  const rect=stage.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width;
  const direction=x<.18&&gallery.scrollLeft>2?-1:x>.82&&gallery.scrollLeft<gallery.scrollWidth-gallery.clientWidth-2?1:0;
  if(!direction)return;
  event.preventDefault();event.stopImmediatePropagation();moveGallery(direction);
},true);
const caseCover=document.querySelector('.project .cover');
function sizeConcepts(){const height=caseCover.getBoundingClientRect().height;gallery.style.setProperty('--concept-height',height+'px');}
new ResizeObserver(sizeConcepts).observe(caseCover);sizeConcepts();
