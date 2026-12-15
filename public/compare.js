(() => {
  const dialog = document.querySelector('.catalog dialog');
  if (!dialog?.showModal) return;
  const content = dialog.querySelector('.modal-content');
  const title = dialog.querySelector('h2');
  const checks = [...document.querySelectorAll('.choose input')];
  const tray = document.querySelector('.compare-tray');
  const compare = tray.querySelector('[data-compare]');
  const cardOf = input => input.closest('.product');
  const picked = () => checks.filter(input=>input.checked);
  const model = card => card.querySelector('h4').textContent;
  const copy = (card,selector) => card.querySelector(selector)?.cloneNode(true);
  const reset = tray.querySelector('[data-reset]');

  function show(text, mode, nodes) {
    title.textContent = text;
    dialog.className = mode;
    content.tabIndex = 0;
    content.replaceChildren(...nodes.filter(Boolean));
    dialog.showModal();
    content.scrollTop = 0;
    content.scrollLeft = 0;
  }
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {if (e.target === dialog) dialog.close();});
  dialog.addEventListener('close', () => content.replaceChildren());
  document.querySelectorAll('.equipment-details summary').forEach(summary => {
    summary.addEventListener('click', e => {
      e.preventDefault();
      const card = cardOf(summary);
      const quote = copy(card,'.quote');
      show(model(card), 'individual', [copy(card,'.product-figure'), quote, copy(card,'.sheet')]);
      window.gtag?.('event','view_product_category',{
        product_category:summary.parentElement.dataset.category,
        site_language:document.documentElement.lang
      });
    });
  });

  function refresh() {
    const checked = picked();
    const family = checked[0]?.closest('.product').dataset.family;
    for (const input of checks) {
      input.parentElement.hidden = false;
      input.disabled = !input.checked && (checked.length >= 3 || !!family && family !== cardOf(input).dataset.family);
    }
    tray.querySelector('b').textContent = checked.length;
    tray.hidden = !checked.length;
    document.body.classList.toggle('comparing', !!checked.length);
    compare.disabled = checked.length < 2;
  }
  checks.forEach(input => input.addEventListener('change',refresh));
  reset.addEventListener('click', () => {
    const first = picked()[0];
    checks.forEach(input => input.checked=false);
    refresh();
    first?.focus();
  });
  compare.addEventListener('click', () => {
    const cards = picked().map(cardOf);
    const table = document.createElement('table');
    table.setAttribute('aria-label',dialog.dataset.compareTitle);
    const row = table.createTHead().insertRow();
    const body = table.createTBody();
    const specs = new Map();
    cards.forEach((card,i) => {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.append(copy(card,'.product-photo img') || '',model(card));
      row.append(cell);
      card.querySelectorAll('.facts div').forEach(fact => {
        const key = fact.querySelector('dt').textContent;
        if (!specs.has(key)) specs.set(key,[]);
        specs.get(key)[i] = fact.querySelector('dd').textContent;
      });
    });
    for (const [key, values] of specs) {
      const label = document.createElement('th');
      label.colSpan = cards.length;
      label.textContent = key;
      body.insertRow().append(label);
      const valuesRow = body.insertRow();
      cards.forEach((_,i) => { valuesRow.insertCell().textContent = values[i] ?? '—'; });
    }
    const actions = table.createTFoot().insertRow();
    cards.forEach(card => actions.insertCell().append(copy(card,'.quote')));
    show(dialog.dataset.compareTitle,'comparison',[table]);
  });
  window.addEventListener('pageshow',refresh);
  refresh();
})();
