(() => {
  const button = document.querySelector('[data-open-digital-guide]');
  const launcher = document.querySelector('.ya-signal-launcher');
  if (!button || !launcher) return;
  button.hidden = false;
  button.addEventListener('click', () => {
    if (launcher.getAttribute('aria-expanded') !== 'true') launcher.click();
    else document.getElementById('ya-signal-input')?.focus();
  });
})();
