(() => {
  const panels = [...document.querySelectorAll('.panel')];
  const links = [...document.querySelectorAll('.sidebar nav a')];
  const sidebar = document.getElementById('sidebar');
  const toggle = document.querySelector('.menu-toggle');
  const overlay = document.querySelector('.overlay');
  const ids = panels.map((p) => p.id);
  const label = (id) => links.find((a) => a.hash === '#' + id).textContent;

  // Menu mobile (tiroir à droite)
  const setMenu = (open) => {
    sidebar.classList.toggle('open', open);
    overlay.classList.toggle('show', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setMenu(!sidebar.classList.contains('open')));
  overlay.addEventListener('click', () => setMenu(false));
  links.forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Boutons « section précédente / suivante » en bas de chaque section
  panels.forEach((panel, i) => {
    const prev = panels[i - 1];
    const next = panels[i + 1];
    const pager = document.createElement('nav');
    pager.className = 'pager';
    pager.setAttribute('aria-label', 'Passer à une autre section');
    pager.innerHTML =
      (prev ? `<a href="#${prev.id}">Précédent : ${label(prev.id)}</a>` : '<span></span>') +
      (next ? `<a href="#${next.id}">Suivant : ${label(next.id)}</a>` : '<span></span>');
    panel.appendChild(pager);
  });

  // Affiche la section demandée par l'adresse (#portfolio, #contact…)
  const show = (moveFocus) => {
    const hash = location.hash.slice(1);
    const id = ids.includes(hash) ? hash : ids[0];
    panels.forEach((p) => p.classList.toggle('active', p.id === id));
    links.forEach((a) => {
      const current = a.hash === '#' + id;
      a.classList.toggle('current', current);
      if (current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (moveFocus) {
      const title = document.getElementById(id).querySelector('h1, h2');
      title.setAttribute('tabindex', '-1');
      title.focus({ preventScroll: true });
    }
    setMenu(false);
  };
  window.addEventListener('hashchange', () => show(true));
  show(false);

  // Une couleur par section, comme les bandes de W3Schools
  panels.forEach((p, i) => { p.dataset.tone = i % 4; });

  // Formulaire : le visiteur choisit sa messagerie, le message y est prérempli
  const services = {
    gmail: { name: 'Gmail', url: (to, s, b) => `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${s}&body=${b}` },
    outlook: { name: 'Outlook', url: (to, s, b) => `https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${s}&body=${b}` },
    yahoo: { name: 'Yahoo Mail', url: (to, s, b) => `https://compose.mail.yahoo.com/?to=${to}&subject=${s}&body=${b}` },
    app: { name: 'Appli mail', url: (to, s, b) => `mailto:${to}?subject=${s}&body=${b}` }
  };
  const form = document.querySelector('form');
  const send = form.querySelector('[type="submit"], button:not([type])');

  const picker = document.createElement('fieldset');
  picker.className = 'services';
  picker.innerHTML = '<legend>Envoyer avec</legend>' + Object.entries(services)
    .map(([key, s]) => `<label><input type="radio" name="service" value="${key}"><span>${s.name}</span></label>`)
    .join('');
  send.before(picker);

  const help = document.createElement('p');
  help.className = 'mail-help';
  help.textContent = 'Rien ne s’ouvre ? Voici mon adresse : ' + form.dataset.email;
  send.after(help);

  const relabel = () => {
    const key = new FormData(form).get('service');
    send[send.tagName === 'INPUT' ? 'value' : 'textContent'] =
      key === 'app' ? 'Ouvrir mon appli mail' : 'Écrire avec ' + services[key].name;
  };
  // Sur téléphone, l'appli mail est proposée par défaut
  const first = matchMedia('(pointer: coarse)').matches ? 'app' : 'gmail';
  picker.querySelector(`[value="${first}"]`).defaultChecked = true;
  picker.addEventListener('change', relabel);
  relabel();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const key = d.get('service');
    const subject = encodeURIComponent('Message depuis ton portfolio de la part de ' + d.get('name'));
    const body = encodeURIComponent(d.get('message') + '\n\n' + d.get('name') + ' (' + d.get('email') + ')');
    const url = services[key].url(form.dataset.email, subject, body);
    if (key === 'app') window.location.href = url;
    else window.open(url, '_blank', 'noopener');
  });
})();
