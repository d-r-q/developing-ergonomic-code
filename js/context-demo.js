(() => {
  const demo = document.querySelector('.context-demo');
  const prompts = demo.querySelectorAll('[data-prompt]');
  const [prev, next] = demo.querySelectorAll('button');
  let current = 0;

  function move(step) {
    prompts[current].setAttribute('aria-hidden', 'true');
    current = (current + step + prompts.length) % prompts.length;
    prompts[current].removeAttribute('aria-hidden');
    const id = prompts[current].dataset.prompt;

    for (const doc of demo.querySelectorAll('details')) {
      const {start, route} = doc.dataset;
      doc.querySelector('summary').dataset.state =
        start === '*' || start === id ? 'start' : route === id ? 'route' : 'off';
    }
  }

  prev.disabled = next.disabled = false;
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);

  const picker = demo.querySelector('.cd-prompts');
  let touch;
  picker.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  });
  picker.addEventListener('touchend', event => {
    if (!touch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    if (Math.abs(dx) > Math.max(40, Math.abs(end.clientY - touch.clientY))) {
      move(dx < 0 ? 1 : -1);
    }
    touch = null;
  });
})();
