// Блог и вики публикуются по отдельности, но отправляют события в один счётчик.
(() => {
  const site = document.currentScript.dataset.site;

  function page(url) {
    if (!['http:', 'https:'].includes(url.protocol)) return;
    const host = url.origin === location.origin ? site : url.hostname;
    const path = url.pathname.replace(/\/+$/, '');
    if (host === 'azhidkov.pro') {
      const part = path.match(/^\/posts\/\d+\/\d+\/migrating-to-sb-4-(p\d+)$/);
      if (part) return 'series/' + part[1];
      const post = path.match(/^\/posts\/(\d+\/\d+\/[^/.]+)$/);
      if (post) return 'post/' + post[1];
      return 'blog' + path;
    }
    if (host === 'ergowiki.azhidkov.pro') return 'wiki' + path;
    if (host === 't.me' && /^\/(ergonomic_code|mad_ai_herder)(\/\d+)?$/.test(path)) return 'telegram' + path;
    if (host === 'max.ru' && path) return 'max/channel';
  }

  const source = page(location);

  function countLink(event) {
    if (event.defaultPrevented || event.button !== (event.type === 'click' ? 0 : 1)) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || link.getAttribute('href').startsWith('#')) return;
    if (/\.[^/]+$/.test(link.pathname)) return;
    const target = page(link);
    if (!source || !target || target === source) return;
    window.goatcounter?.count?.({
      event: true,
      path: 'click/' + source + '/to/' + target,
      title: source + ' → ' + target
    });
  }

  document.addEventListener('click', countLink);
  document.addEventListener('auxclick', countLink);
})();
