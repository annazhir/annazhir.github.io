/* Yandex Metrica: visits and explicit portfolio link clicks. */
(() => {
  'use strict';
  // Preview and local QA must not enter the public site's statistics.
  if (location.hostname !== 'annazhir.github.io') return;
  const counterId = 116394742;
  window.ym = window.ym || function () {
    (window.ym.a = window.ym.a || []).push(arguments);
  };
  window.ym.l = window.ym.l || Date.now();
  const tagUrl = 'https://mc.yandex.ru/metrika/tag.js';
  if (![...document.scripts].some(script => script.src === tagUrl)) {
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = tagUrl;
    document.head.appendChild(tag);
  }
  window.ym(counterId, 'init', {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: false
  });

  function recordClick(event) {
    if (event.defaultPrevented) return;
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest?.('a');
    if (!link) return;
    let goal;
    const project = link.dataset.project;
    if (['panam', 'harmony', 'sewing'].includes(project)) {
      goal = 'case_' + project;
    } else {
      const url = new URL(link.href, location.href);
      if (url.hostname === 't.me' && url.pathname === '/anya_zhir') goal = 'telegram_click';
      else if (url.origin === location.origin && url.pathname.endsWith('/assets/cv.pdf')) goal = 'cv_click';
    }
    if (!goal) return;
    const placement = link.closest('.footer') ? 'footer' : link.closest('.hero') ? 'hero' : 'projects';
    window.ym(counterId, 'reachGoal', goal, { placement });
  }
  document.addEventListener('click', recordClick);
  document.addEventListener('auxclick', recordClick);
})();
