/* Portraits locaux : indices historiques 0 à 11 conservés pour les profils V4/V5. */
const avatarPortraits = [
  { label: 'Carré argenté', description: 'Femme aux cheveux argentés ondulés, lunettes rondes et cardigan marine.' },
  { label: 'Barbe grise', description: 'Homme aux cheveux gris courts, barbe courte et pull orange.' },
  { label: 'Boucles courtes', description: 'Femme à la peau foncée, cheveux crépus courts et haut orange.' },
  { label: 'Cheveux roux', description: 'Homme aux cheveux roux ondulés et pull sauge.' },
  { label: 'Cheveux gris', description: 'Femme aux cheveux gris mi-longs et cardigan orange.' },
  { label: 'Lunettes carrées', description: 'Homme à la peau foncée, crâne rasé, lunettes rectangulaires et polo sauge.' },
  { label: 'Boucles attachées', description: 'Femme aux cheveux bruns bouclés attachés et blouse marine.' },
  { label: 'Cheveux noirs', description: 'Homme aux cheveux noirs raides et pull orange.' },
  { label: 'Coupe auburn', description: 'Femme à la coupe courte auburn grisonnante, lunettes ovales et blouse sauge.' },
  { label: 'Tempes argentées', description: 'Homme aux cheveux argentés aux tempes et cardigan marine.' },
  { label: 'Lunettes fines', description: 'Femme aux cheveux noirs attachés, lunettes fines et blouse orange.' },
  { label: 'Barbe brune', description: 'Homme aux cheveux bruns courts, barbe et surchemise orange.' }
];

function avatarIndex(value) {
  const index = Number(value);
  return Number.isInteger(index) && index >= 0 && index < avatarPortraits.length ? index : 0;
}

/* Un portrait vectoriel sobre apparaît uniquement si le portrait WebP n’est pas disponible. */
function avatarFallback(index) {
  const skin = ['#c58a62', '#d8a27e', '#795241', '#e7b895', '#bf896c', '#6c4534'][index % 6];
  const shirt = ['#596a7d', '#c68a51', '#b77846', '#71867a', '#bf874e', '#6d8177'][index % 6];
  const hair = ['#b9b7b3', '#878783', '#302b29', '#885232', '#c4c0b9', '#37302e'][index % 6];
  return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="18" fill="#d8d2c9"/><path d="M10 100q0-25 25-29l15-4 15 4q25 4 25 29" fill="${shirt}"/><path d="M42 60h16v15q-8 8-16 0" fill="${skin}"/><ellipse cx="50" cy="42" rx="24" ry="29" fill="${skin}"/><path d="M26 42Q17 10 49 9q34-1 26 33l-7-16q-19 12-37 0z" fill="${hair}"/><path d="M37 43h5m16 0h5" stroke="#45362f" stroke-width="2.4" stroke-linecap="round"/><path d="M44 56q6 4 12 0" fill="none" stroke="#805540" stroke-width="2" stroke-linecap="round"/>${[0,5,8,10].includes(index)?'<g fill="none" stroke="#4a4746" stroke-width="1.8"><rect x="32" y="36" width="17" height="14" rx="5"/><rect x="51" y="36" width="17" height="14" rx="5"/><path d="M49 42h2"/></g>':''}</svg>`;
}

/* Le nom de fonction est conservé pour les appels dans le parcours et le profil. */
function avatarSVG(value) {
  const index = avatarIndex(value);
  const portrait = avatarPortraits[index];
  const file = String(index + 1).padStart(2, '0');
  return `<span class="avatar-portrait"><span class="avatar-portrait-fallback" aria-hidden="true">${avatarFallback(index)}</span><img class="avatar-portrait-image" data-avatar-image src="assets/avatars/avatar-${file}.webp" width="256" height="256" alt="${esc(portrait.description)}" draggable="false" decoding="async"></span>`;
}

document.addEventListener('error', event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.hasAttribute('data-avatar-image')) return;
  const portrait = image.closest('.avatar-portrait');
  const fallback = portrait?.querySelector('.avatar-portrait-fallback');
  image.hidden = true;
  portrait?.classList.add('is-fallback');
  if (fallback) {
    fallback.removeAttribute('aria-hidden');
    fallback.setAttribute('role', 'img');
    fallback.setAttribute('aria-label', image.alt);
  }
}, true);

function showAvatar(edit = false) {
  const host = $('onboarding');
  const previousFocus = document.activeElement;
  let selected = avatarIndex(s.avatar ?? 0);
  host.hidden = false;
  host.classList.add('avatar-onboarding');
  host.setAttribute('role', 'dialog');
  host.setAttribute('aria-modal', 'true');
  host.setAttribute('aria-labelledby', 'avatarTitle');
  $('app').inert = true;
  host.innerHTML = `<form class="avatar-onboarding-screen">
    <header class="avatar-topbar">
      <img class="avatar-brand" src="assets/logo.webp" alt="La Ressource IT">
      <span class="avatar-step-label">${edit ? 'MON PROFIL' : 'VOTRE PARCOURS COMMENCE ICI'}</span>
      ${edit ? `<button type="button" class="avatar-close" data-avatar-cancel aria-label="Fermer le choix d’avatar">${ic('close')}</button>` : ''}
    </header>
    <div class="avatar-onboarding-layout">
      <section class="avatar-intro">
        <span class="kicker">${edit ? 'À VOTRE IMAGE' : 'BIENVENUE DANS L’ACADÉMIE'}</span>
        <h1 id="avatarTitle">${edit ? 'Choisissez votre avatar' : 'Un visage pour votre parcours'}</h1>
        <p>Choisissez le portrait qui vous plaît. Vous pourrez en changer depuis votre profil.</p>
        <div class="avatar-preview">
          <div class="avatar-preview-picture" id="avatarPreview">${avatarSVG(selected)}</div>
          <div class="avatar-preview-caption" aria-live="polite" aria-atomic="true">
            <span class="avatar-selection-tag">${ic('check')} Votre sélection</span>
            <strong id="avatarSelectedLabel">${esc(avatarPortraits[selected].label)}</strong>
            <span id="avatarSelectedNumber">Portrait ${String(selected + 1).padStart(2, '0')} / 12</span>
          </div>
        </div>
      </section>
      <section class="avatar-picker" aria-label="Choix du portrait">
        <div class="avatar-picker-heading"><h2>Les portraits</h2><span>12 choix</span></div>
        <div class="avatar-grid" role="group" aria-label="Choisissez un avatar parmi douze portraits">
          ${avatarPortraits.map((portrait, index) => `<button type="button" class="avatar-choice ${index === selected ? 'selected' : ''}" data-avatar="${index}" aria-label="Portrait ${index + 1} : ${esc(portrait.label)}" aria-pressed="${index === selected}" title="${esc(portrait.description)}">
            <span class="avatar-choice-check" aria-hidden="true">${ic('check')}</span>
            <span class="avatar-choice-picture">${avatarSVG(index)}</span>
            <span class="avatar-choice-name">${esc(portrait.label)}</span>
          </button>`).join('')}
        </div>
      </section>
    </div>
    <footer class="avatar-onboarding-actions">
      <label class="avatar-name-field" for="avatarName"><span>Votre prénom <small>facultatif</small></span><input id="avatarName" name="given-name" maxlength="30" autocomplete="given-name" value="${esc(s.name || '')}" placeholder="Comment souhaitez-vous être appelé ?"></label>
      <p>Un espace à vous,<br>pour apprendre à votre rythme.</p>
      <div class="avatar-action-buttons">${edit ? '<button type="button" class="quiet" data-avatar-cancel>Annuler</button>' : ''}<button type="submit" class="action" id="avatarConfirm">${edit ? 'Enregistrer' : 'Continuer'} ${ic('arrow')}</button></div>
    </footer>
  </form>`;

  const choose = index => {
    selected = index;
    host.querySelectorAll('[data-avatar]').forEach(button => {
      const active = Number(button.dataset.avatar) === index;
      button.classList.toggle('selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    $('avatarPreview').innerHTML = avatarSVG(index);
    $('avatarSelectedLabel').textContent = avatarPortraits[index].label;
    $('avatarSelectedNumber').textContent = `Portrait ${String(index + 1).padStart(2, '0')} / 12`;
  };

  const close = () => {
    host.hidden = true;
    host.classList.remove('avatar-onboarding');
    host.removeAttribute('role');
    host.removeAttribute('aria-modal');
    host.removeAttribute('aria-labelledby');
    host.onkeydown = null;
    $('app').inert = false;
  };

  const cancel = () => {
    close();
    if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    else $('editAvatar')?.focus();
  };

  host.querySelectorAll('[data-avatar]').forEach(button => {
    button.onclick = () => choose(Number(button.dataset.avatar));
  });
  host.querySelectorAll('[data-avatar-cancel]').forEach(button => { button.onclick = cancel; });
  host.querySelector('form').onsubmit = event => {
    event.preventDefault();
    s.avatar = selected;
    s.name = $('avatarName').value.trim();
    save();
    close();
    render();
    if (!edit) window.beginLearnerSetup?.();
    else ($('editAvatar') || document.querySelector('.avatar-small'))?.focus();
  };
  host.onkeydown = event => {
    if (edit && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    }
    if (event.key === 'Tab') {
      const focusable = [...host.querySelectorAll('button:not([disabled]),input')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  };
  host.querySelector(`[data-avatar="${selected}"]`)?.focus({ preventScroll: true });
}
