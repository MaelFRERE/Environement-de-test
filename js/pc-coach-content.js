/* Step-by-step coaching for the 60 desktop activities.
 * Read-only: this module never clicks, types, changes state or validates a mission.
 * All target selectors are relative to the current desk.root.
 */
(function (global) {
  'use strict';

  const names = {browser:'Navigateur',files:'Explorateur',notes:'Bloc-notes',mail:'Messagerie',settings:'Paramètres',sheet:'Tableur',flow:'Flux de données',sms:'Messages'};
  const folders = {desktop:'Bureau',documents:'Documents',downloads:'Téléchargements',pictures:'Images',trash:'Corbeille'};
  const subjects = {appointment:'Rendez-vous',confirmation:'Confirmation de votre inscription',parcel:'Colis urgent : livraison suspendue',bank:'Votre compte bancaire sera bloqué',code:'Votre code de connexion',seller:'Paiement hors plateforme',invoice:'Facture à régler aujourd’hui',refund:'Votre remboursement est disponible'};
  const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const exact = (a, b) => String(a ?? '').normalize('NFC').trim() === String(b ?? '').normalize('NFC').trim();
  const same = (a, b) => normalize(a) === normalize(b);
  const cssValue = value => String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');

  function get(scenario, stepIndex, desk) {
    const root = desk && desk.root;
    if (!scenario || !root) return {title:'Préparer le bureau',text:'Ouvrez une activité pour être accompagné pas à pas.',spoken:'Ouvrez une activité pour commencer.',targets:[]};
    const lesson = scenario.lessonId || String(scenario.id || '').split(':')[0];
    const index = Number(scenario.index ?? String(scenario.id || '').split(':')[1]) || 0;
    const step = Math.max(0, Number(stepIndex) || 0);
    const config = scenario.config || {}, state = desk.state || {}, events = desk.events || [], files = desk.files || [];
    const q = selector => {try {return root.querySelector(selector);} catch (_) {return null;}};
    const qa = selector => {try {return Array.from(root.querySelectorAll(selector));} catch (_) {return [];}};
    const win = app => `.pc-window[data-app="${app}"]`;
    const inApp = (app, selector) => win(app) + ' ' + selector;
    const value = selector => q(selector)?.value ?? '';
    const last = (type, predicate = () => true) => {
      for (let i = events.length - 1; i >= 0; i--) if (events[i].type === type && predicate(events[i].detail || {})) return events[i].detail || {};
      return null;
    };

    // Respect clipped app viewports as well as hidden/minimized windows.
    function visible(element) {
      if (!element || element.hidden || !element.getClientRects().length) return false;
      const view = element.ownerDocument.defaultView;
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      let left = rect.left, right = rect.right, top = rect.top, bottom = rect.bottom;
      for (let parent = element; parent; parent = parent.parentElement) {
        const style = view.getComputedStyle(parent);
        if (parent.hidden || style.display === 'none' || style.visibility === 'hidden') return false;
        if (parent !== element && /(hidden|clip|auto|scroll)/.test(style.overflow + style.overflowX + style.overflowY)) {
          const box = parent.getBoundingClientRect();
          left = Math.max(left, box.left);right = Math.min(right, box.right);top = Math.max(top, box.top);bottom = Math.min(bottom, box.bottom);
          if (right <= left || bottom <= top) return false;
        }
        if (parent === root) break;
      }
      return right > 0 && bottom > 0 && left < view.innerWidth && top < view.innerHeight;
    }
    const shown = selector => qa(selector).some(visible);
    function coach(title, text, targets = [], tip) {
      const options = Array.from(new Set((Array.isArray(targets) ? targets : [targets]).filter(Boolean)));
      const usable = options.filter(selector => shown(selector));
      // `spoken` is the next gesture only: no repeated heading or upfront lesson.
      // Each live state produces one action, shared by the speech bubble and audio.
      const result = {title, text, spoken:text, targets:usable.length ? usable : options};
      if (tip) result.tip = tip;
      return result;
    }
    const closeDialog = app => coach('Fermer cette boîte de dialogue', 'Cliquez sur « Annuler » pour retrouver la fenêtre de travail.', [inApp(app,'.pc-app-dialog footer [data-dialog-close]'),inApp(app,'.pc-app-dialog [data-dialog-close]')]);
    const dialog = app => q(inApp(app,'.pc-app-dialog'));

    function appReady(app) {
      const window = desk.windows?.get?.(app), element = q(win(app));
      const task = `[data-task-app="${app}"]`, desktop = `[data-desktop-app="${app}"]`, start = `[data-start-app="${app}"]`;
      if (shown(start)) return coach('Ouvrir ' + names[app], 'Dans le menu Démarrer, cliquez sur « ' + names[app] + ' ».', start);
      if (shown('.pc-start-menu')) return coach('Retrouver le bureau', 'Cliquez sur Démarrer, en bas à gauche, pour fermer ce menu.', '.pc-start');
      if (window && !window.minimized && visible(element) && (!desk.activeApp || desk.activeApp === app)) return null;
      if (window || (desk.activeApp && shown(task))) return coach('Retrouver ' + names[app], 'Cliquez sur l’icône « ' + names[app] + ' » dans la barre tout en bas du bureau.', [task,desktop], 'Une fenêtre réduite reste ouverte : son icône permet de la retrouver.');
      if (shown(desktop) && !desk.activeApp) return coach('Ouvrir ' + names[app], 'Sur le bureau, double-cliquez sur l’icône « ' + names[app] + ' ».', desktop, 'Deux clics rapides avec le bouton gauche. Vous pouvez aussi sélectionner l’icône puis appuyer sur Entrée.');
      if (shown(task)) return coach('Ouvrir ' + names[app], 'Cliquez une fois sur l’icône « ' + names[app] + ' » dans la barre tout en bas.', task);
      return coach('Ouvrir le menu Démarrer', 'Cliquez sur le bouton Démarrer, en bas à gauche du bureau.', '.pc-start', 'Vous pourrez ensuite choisir « ' + names[app] + ' ».');
    }

    function currentFolder() {
      return q(inApp('files','.pc-file-nav [data-folder].active'))?.dataset.folder || last('folder:open')?.folder;
    }
    function folderReady(id) {
      const ready = appReady('files');if (ready) return ready;
      if (dialog('files')) return closeDialog('files');
      if (shown(inApp('files','.pc-file-preview'))) return coach('Fermer l’aperçu', 'Cliquez sur la croix de l’aperçu pour retrouver vos fichiers.', inApp('files','.pc-file-preview header button'));
      if (currentFolder() === id) return null;
      const label = folders[id] || files.find(file => file.id === id)?.name || 'Documents';
      return coach('Ouvrir ' + label, 'Cliquez sur « ' + label + ' », à gauche dans l’Explorateur.', inApp('files',`[data-folder="${cssValue(id)}"]`));
    }
    function folderInstruction(id) {
      return folderReady(id) || coach('Consulter ' + (folders[id] || id), 'Cliquez sur « ' + (folders[id] || id) + ' », à gauche dans l’Explorateur.', inApp('files',`[data-folder="${cssValue(id)}"]`));
    }
    function findFile(idOrName) {return files.find(file => file.id === idOrName) || files.find(file => same(file.name,idOrName));}
    function fileSelector(file) {return inApp('files',`[data-file="${cssValue(file.id)}"]`);}
    function selectFile(idOrName, openIt = false, useContext = false) {
      const file = findFile(idOrName);
      const ready = folderReady(file?.parent || 'documents');if (ready) return ready;
      const selector = file ? fileSelector(file) : inApp('files','.pc-file-items');
      const search = inApp('files','.pc-file-search input');
      if (!q(selector) && value(search)) return coach('Afficher les fichiers', 'Effacez le texte dans la recherche de ce dossier pour retrouver tous les fichiers.', search, 'Cliquez dans la recherche, faites Ctrl+A puis appuyez sur Retour arrière.');
      const label = file?.name || idOrName;
      if (openIt) return coach('Ouvrir ' + label, 'Double-cliquez sur le fichier « ' + label + ' ».', selector, 'Vous pouvez aussi le sélectionner puis appuyer sur Entrée.');
      if (useContext) return coach('Afficher les actions du fichier', 'Faites un clic droit sur « ' + label + ' ».', selector, 'Le clic droit ouvre un petit menu. Le bouton « Renommer » de la barre du haut est aussi disponible.');
      if (q(selector)?.getAttribute('aria-selected') === 'true') return null;
      return coach('Sélectionner ' + label, 'Cliquez une fois sur « ' + label + ' ».', selector, 'Un seul clic sélectionne le fichier ; deux clics l’ouvrent.');
    }
    function renameFile(id, source, destination, context = false) {
      const ready = appReady('files');if (ready) return ready;
      const record = findFile(id), expected = record && record.name !== source ? source : destination;
      const input = inApp('files','.pc-app-dialog [name="fileName"]');
      if (dialog('files')) {
        if (!q(input)) return closeDialog('files');
        if (!same(value(input), expected)) return coach('Nommer le document', 'Remplacez le nom affiché par « ' + expected + ' ».', input, expected === source ? 'Nous remettons d’abord le nom d’origine pour reprendre le renommage correctement.' : 'Gardez aussi la partie après le point : elle indique le type de fichier.');
        return coach('Valider le nouveau nom', 'Cliquez sur « Enregistrer ».', inApp('files','.pc-app-dialog button[type="submit"]'));
      }
      const selected = selectFile(id, false, false);if (selected && !context) return selected;
      if (context && !shown(inApp('files','.pc-context-menu [data-act="rename"]'))) return selectFile(id,false,true);
      return coach('Choisir Renommer', 'Cliquez sur « Renommer ».', [inApp('files','.pc-context-menu [data-act="rename"]'),inApp('files','.pc-file-toolbar [data-act="rename"]')]);
    }
    function newFolder(name) {
      const ready = appReady('files');if (ready) return ready;
      const input = inApp('files','.pc-app-dialog [name="folderName"]');
      if (dialog('files')) {
        if (!q(input)) return closeDialog('files');
        if (!same(value(input),name)) return coach('Donner un nom au dossier', 'Dans le champ du nom, saisissez « ' + name + ' ».', input);
        return coach('Créer le dossier', 'Cliquez sur « Créer ».', inApp('files','.pc-app-dialog button[type="submit"]'));
      }
      const folder = folderReady('documents');if (folder) return folder;
      return coach('Ajouter un dossier', 'Cliquez sur « Nouveau », en haut de l’Explorateur.', inApp('files','.pc-file-toolbar [data-act="new"]'));
    }
    function moveFiles(fileNames, destinationName) {
      const ready = appReady('files');if (ready) return ready;
      const destination = files.find(file => file.kind === 'folder' && file.parent === 'documents' && same(file.name,destinationName));
      if (!destination) return newFolder(destinationName);
      const remaining = fileNames.map(findFile).filter(Boolean).filter(file => file.parent !== destination.id);
      if (!remaining.length) return coach('Consulter le dossier rangé', 'Ouvrez « ' + destinationName + ' » pour retrouver les documents que vous venez de ranger.', inApp('files',`[data-folder="${cssValue(destination.id)}"]`));
      const file = remaining[0], input = inApp('files','.pc-app-dialog [name="destination"]');
      if (dialog('files')) {
        if (!q(input)) return closeDialog('files');
        if (value(input) !== destination.id) return coach('Choisir le dossier d’arrivée', 'Dans la liste, choisissez « ' + destinationName + ' ».', input);
        return coach('Déplacer le document', 'Cliquez sur « Déplacer » pour ranger le fichier dans « ' + destinationName + ' ».', inApp('files','.pc-app-dialog button[type="submit"]'));
      }
      const selected = selectFile(file.id);if (selected) return selected;
      return coach('Ranger ' + file.name, 'Cliquez sur « Déplacer » dans la barre du haut.', [inApp('files','.pc-context-menu [data-act="move"]'),inApp('files','.pc-file-toolbar [data-act="move"]')], 'Vous pouvez aussi faire glisser le fichier sur le dossier « ' + destinationName + ' ».');
    }
    function restoreFile() {
      const ready = folderReady('trash');if (ready) return ready;
      const selected = selectFile('trash-note');if (selected) return selected;
      return coach('Récupérer le document', 'Cliquez sur « Restaurer », dans la barre au-dessus des fichiers.', inApp('files','.pc-file-toolbar [data-act="restore"]'), 'Le fichier retrouvera son dossier d’origine.');
    }

    function address(url, label) {
      const ready = appReady('browser');if (ready) return ready;
      const selector = inApp('browser','.pcb-address'), entered = value(selector).replace(/^https?:\/\//i,'').replace(/\/$/,'');
      const expected = url.replace(/^https?:\/\//i,'').replace(/\/$/,'');
      if (same(entered,expected)) return coach('Ouvrir le site', 'Appuyez sur la touche Entrée pour ouvrir ' + label + '.', selector, 'La touche Entrée confirme ce que vous avez saisi.');
      return coach('Saisir une adresse', 'Dans la barre d’adresse en haut, saisissez « ' + expected + ' ».', selector, 'S’il y a déjà du texte, sélectionnez-le avec Ctrl+A avant de le remplacer.');
    }
    function search(query) {
      const ready = appReady('browser');if (ready) return ready;
      const searchInput = inApp('browser','.pcb-search-form input'), addressInput = inApp('browser','.pcb-address');
      const active = root.ownerDocument.activeElement;
      const selector = active === q(addressInput) ? addressInput : shown(searchInput) ? searchInput : addressInput;
      if (/mediatheque|bibliotheque/.test(normalize(value(selector)))) return coach('Lancer la recherche', selector === searchInput ? 'Cliquez sur la flèche à droite de votre recherche.' : 'Appuyez sur Entrée pour lancer votre recherche.', selector === searchInput ? [inApp('browser','.pcb-search-form button[type="submit"]'),selector] : selector, 'La touche Entrée permet aussi de lancer la recherche.');
      return coach('Écrire votre recherche', (selector === addressInput ? 'Dans la barre tout en haut, saisissez « ' : 'Dans la case de recherche, saisissez « ') + query + ' ».', selector, 'Vous pouvez écrire des mots ordinaires. Une recherche n’a pas besoin de commencer par www.');
    }
    function libraryResult() {
      const ready = appReady('browser');if (ready) return ready;
      const result = inApp('browser','.pcb-result > a[data-url="https://mediatheque.exemple.fr/"]');
      if (shown(result)) return coach('Ouvrir le résultat municipal', 'Cliquez sur le titre « Médiathèque des Rives · Site municipal ».', result, 'Choisissez le résultat dont l’adresse est mediatheque.exemple.fr.');
      if (state.browser?.page === 'search') return search('horaires médiathèque');
      return search('horaires médiathèque');
    }
    function hours(which) {
      const ready = appReady('browser');if (ready) return ready;
      const library = which === 'library', url = library ? 'https://mediatheque.exemple.fr/horaires' : 'https://mairie.exemple.fr/horaires';
      const selector = inApp('browser',`.pcsite-primary[data-url="${url}"]`), nav = inApp('browser',`.pcsite-header a[data-url="${url}"]`);
      if (shown(selector)) return coach('Consulter les horaires', 'Cliquez sur « ' + (library ? 'Consulter les horaires' : 'Voir les horaires') + ' ».', selector);
      if (shown(nav)) return coach('Consulter les horaires', 'Cliquez sur « ' + q(nav).textContent.trim() + ' », dans le menu du site.', nav);
      return address(library ? 'mediatheque.exemple.fr' : 'mairie.exemple.fr',library ? 'la médiathèque' : 'la mairie');
    }
    function bookmark() {
      const ready = appReady('browser');if (ready) return ready;
      if (!String(state.browser?.url || '').includes('mediatheque.exemple.fr')) return libraryResult();
      return coach('Garder ce site en favori', 'Cliquez sur « Ajouter aux favoris », à droite de la barre d’adresse.', inApp('browser','[data-browser="bookmark"]'), 'Un favori permet de retrouver un site sans refaire la recherche.');
    }

    const noteBody = inApp('notes','[data-note-body]'), noteTitle = inApp('notes','[data-note-title]');
    function noteText(text, title = 'Écrire le texte', tip) {
      const ready = appReady('notes');if (ready) return ready;
      if (dialog('notes')) return closeDialog('notes');
      return coach(title, 'Dans la grande zone blanche, saisissez : « ' + text + ' ».', noteBody, tip || 'Vérifiez les espaces, les accents et les signes de ponctuation.');
    }
    function noteHeading(title) {
      const ready = appReady('notes');if (ready) return ready;
      if (dialog('notes')) return closeDialog('notes');
      return coach('Donner un titre', 'Dans la case « Titre du document », saisissez « ' + title + ' ».', noteTitle, 'Le titre se trouve au-dessus de la grande zone de texte.');
    }
    function saveNote(name) {
      const ready = appReady('notes');if (ready) return ready;
      const input = inApp('notes','.pc-app-dialog [name="name"]');
      if (dialog('notes')) {
        if (!q(input)) return closeDialog('notes');
        if (!same(value(input),name)) return coach('Nommer le fichier', 'Remplacez le nom affiché par « ' + name + ' ».', input, 'Le nom vous aidera à retrouver votre document plus tard.');
        const folder = inApp('notes','.pc-app-dialog [name="folder"]');
        if (q(folder) && value(folder) !== 'documents') return coach('Choisir Documents', 'Dans la liste « Emplacement », choisissez « Documents ».', folder);
        return coach('Terminer l’enregistrement', 'Cliquez sur « Enregistrer », en bas de cette petite fenêtre.', inApp('notes','.pc-app-dialog button[type="submit"]'));
      }
      return coach('Enregistrer votre document', 'Cliquez sur « Enregistrer », en haut à gauche de Bloc-notes.', [inApp('notes','.pc-notes-toolbar [data-act="save"]'),inApp('notes','[data-edit="save"]')], 'Le raccourci Ctrl+S ouvre la même fenêtre.');
    }
    function selectText(source) {
      const ready = appReady('notes');if (ready) return ready;
      if (dialog('notes')) return closeDialog('notes');
      if (!exact(value(noteBody),source)) return noteText(source,'Retrouver la phrase de départ','Remplacez le texte modifié par la phrase de l’exercice, puis nous la sélectionnerons.');
      if (shown(inApp('notes','[data-edit="select"]'))) return coach('Sélectionner toute la phrase', 'Dans le menu Édition, cliquez sur « Tout sélectionner ».', inApp('notes','[data-edit="select"]'));
      if (root.ownerDocument.activeElement !== q(noteBody)) return coach('Activer la zone de texte', 'Cliquez dans la phrase du Bloc-notes.', noteBody);
      return coach('Sélectionner toute la phrase', 'Appuyez sur Ctrl+A pour sélectionner toute la phrase.', noteBody, 'Sur Mac, utilisez Cmd+A. Le texte sélectionné apparaît sur un fond coloré.');
    }
    function copyText(source) {
      const ready = appReady('notes');if (ready) return ready;
      if (dialog('notes')) return closeDialog('notes');
      if (!exact(value(noteBody),source)) return noteText(source,'Retrouver la phrase à copier','Remplacez le texte modifié par la phrase de l’exercice.');
      const body = q(noteBody), selected = body?.value.slice(body.selectionStart,body.selectionEnd);
      if (!exact(selected,source)) return selectText(source);
      if (shown(inApp('notes','[data-edit="copy"]'))) return coach('Copier la phrase', 'Dans le menu Édition, cliquez sur « Copier ».', inApp('notes','[data-edit="copy"]'));
      return coach('Copier la phrase', 'Appuyez sur Ctrl+C pour copier la phrase sélectionnée.', noteBody, 'Sur Mac : Cmd+C. Copier garde une copie du texte sans effacer la phrase.');
    }
    function pasteText(source) {
      const ready = appReady('notes');if (ready) return ready;
      if (dialog('notes')) return closeDialog('notes');
      if (!exact(state.clipboard,source)) return copyText(source);
      const body = value(noteBody), field = q(noteBody);
      if (root.ownerDocument.activeElement !== field) return coach('Retrouver le texte', 'Cliquez dans la phrase du Bloc-notes.', noteBody);
      if (field.selectionStart !== body.length || field.selectionEnd !== body.length) return coach('Placer le curseur à la fin', 'Placez le curseur après le dernier caractère du texte.', noteBody, 'La touche Fin place le curseur en fin de ligne.');
      if (!body.endsWith('\n')) return coach('Préparer la nouvelle ligne', 'Appuyez sur Entrée pour créer une nouvelle ligne.', noteBody, 'Le petit trait qui clignote indique où le prochain caractère sera écrit.');
      if (shown(inApp('notes','[data-edit="paste"]'))) return coach('Coller la copie', 'Dans le menu Édition, cliquez sur « Coller ».', inApp('notes','[data-edit="paste"]'));
      return coach('Coller la copie', 'Appuyez sur Ctrl+V pour coller la phrase sur cette nouvelle ligne.', noteBody, 'Sur Mac : Cmd+V. La phrase copiée doit apparaître une deuxième fois.');
    }
    function formatNote(format, label, explanation) {
      const ready = appReady('notes');if (ready) return ready;
      if (dialog('notes')) return closeDialog('notes');
      return coach(label, explanation, inApp('notes',`[data-format="${format}"]`));
    }

    function messageReady(id, preferredFolder) {
      const ready = appReady('mail');if (ready) return ready;
      if (dialog('mail')) return closeDialog('mail');
      const current = q(inApp('mail','.pc-mail-message h2'))?.textContent;
      if (same(current,subjects[id])) return null;
      const message = (state.mail?.inbox || []).find(item => item.id === id), folder = preferredFolder || message?.folder || 'inbox';
      const row = inApp('mail',`[data-mail-id="${id}"]`);
      if (shown(row)) return coach('Lire le message', 'Cliquez sur le message « ' + subjects[id] + ' ».', row);
      const activeFolder = q(inApp('mail','[data-mail-folder].active'))?.dataset.mailFolder;
      if (activeFolder !== folder || q(inApp('mail','[name="to"]'))) return coach('Ouvrir ' + (folder === 'archive' ? 'les archives' : 'la boîte de réception'), 'Dans la colonne de gauche, cliquez sur « ' + (folder === 'archive' ? 'Archives' : folder === 'spam' ? 'Indésirables' : 'Boîte de réception') + ' ».', inApp('mail',`[data-mail-folder="${folder}"]`));
      return coach('Retrouver la liste des messages', 'Cliquez sur « Retour » pour choisir le message demandé.', inApp('mail','.pc-mail-message-tools [data-act="back"]'));
    }
    function compose(reply = false) {
      const ready = appReady('mail');if (ready) return ready;
      if (q(inApp('mail','[name="to"]'))) return null;
      if (reply) {
        const message = messageReady('appointment');if (message) return message;
        return coach('Répondre au rendez-vous', 'Cliquez sur « Répondre », au-dessus du message.', inApp('mail','.pc-mail-message-tools [data-act="reply"]'), 'L’adresse et l’objet sont repris automatiquement dans la réponse.');
      }
      return coach('Créer un nouveau message', 'Cliquez sur « Nouveau message », dans la colonne de gauche.', inApp('mail','.pc-compose'));
    }
    function attachFile(name) {
      const ready = appReady('mail');if (ready) return ready;
      const file = findFile(name), input = inApp('mail','.pc-app-dialog [name="attachmentFolder"]');
      if (dialog('mail')) {
        if (!q(input)) return closeDialog('mail');
        const parent = file?.parent || 'documents';
        if (value(input) !== parent) return coach('Ouvrir le bon dossier', 'Dans la liste « Emplacement », choisissez « ' + (folders[parent] || files.find(item => item.id === parent)?.name || 'Documents') + ' ».', input);
        const selector = inApp('mail',`[data-attach-id="${cssValue(file?.id || '')}"]`);
        if (!q(selector)?.classList.contains('selected')) return coach('Choisir le document à joindre', 'Cliquez une fois sur « ' + name + ' ».', selector);
        return coach('Joindre le document', 'Cliquez sur « Joindre », en bas de la fenêtre.', inApp('mail','.pc-app-dialog button[type="submit"]'));
      }
      const writing = compose(index === 1 && lesson === 'email');if (writing) return writing;
      const chip = q(inApp('mail','.pc-attachment-chip'));
      if (chip && !chip.textContent.includes(name)) return coach('Retirer le mauvais document', 'Cliquez sur la petite croix à côté du document joint.', inApp('mail','[data-remove-attachment]'), 'Nous ajouterons ensuite « ' + name + ' ».');
      return coach('Ajouter une pièce jointe', 'Cliquez sur « Joindre un fichier », à côté du bouton Envoyer.', inApp('mail','[data-attach]'), 'Une pièce jointe est un document envoyé avec le message.');
    }
    function writeMail() {
      const ready = appReady('mail');if (ready) return ready;
      if (dialog('mail')) return config.mailAttachment ? attachFile(config.mailAttachment) : closeDialog('mail');
      const writing = compose(index === 1);if (writing) return writing;
      const to = inApp('mail','input[name="to"]'), subject = inApp('mail','input[name="subject"]'), body = inApp('mail','textarea[name="body"]');
      if (config.mailTo && !same(value(to),config.mailTo)) return coach('Indiquer le destinataire', 'Dans la case « À », saisissez « ' + config.mailTo + ' ».', to, 'Recopiez l’adresse complète, avec le signe @ et le point.');
      if (config.mailSubject && !same(value(subject),config.mailSubject)) return coach('Écrire l’objet', 'Dans la case « Objet », saisissez « ' + config.mailSubject + ' ».', subject, 'L’objet annonce en quelques mots le sujet de votre message.');
      if (config.mailBody && !exact(value(body),config.mailBody)) return coach('Rédiger votre message', 'Dans la grande zone blanche, écrivez : « ' + config.mailBody + ' ».', body);
      if (!value(body).trim()) return coach('Ajouter un court message', 'Écrivez un petit message pour accompagner le document.', body, 'Par exemple : « Bonjour, vous trouverez mon document en pièce jointe. Merci. »');
      if (config.mailAttachment && !q(inApp('mail','.pc-attachment-chip'))?.textContent.includes(config.mailAttachment)) return attachFile(config.mailAttachment);
      return coach('Envoyer le message', 'Cliquez sur « Envoyer ».', inApp('mail','[data-send]'), 'L’envoi reste dans cet ordinateur d’entraînement.');
    }
    function inspectMessage(id) {
      const ready = messageReady(id);if (ready) return ready;
      return coach('Vérifier l’expéditeur', 'Cliquez sur « Afficher l’adresse de l’expéditeur », sous son nom.', inApp('mail','[data-inspect]'), 'Le nom affiché peut être trompeur. Regardez aussi l’adresse complète.');
    }
    function reportMessage(id) {
      const ready = messageReady(id);if (ready) return ready;
      return coach('Signaler le message suspect', 'Cliquez sur « Signaler », au-dessus du message.', inApp('mail','.pc-mail-message-tools [data-act="report"]'), 'Pour cette mission, laissez le lien et les demandes d’informations personnelles de côté.');
    }

    function settingsSection(section, label) {
      const ready = appReady('settings');if (ready) return ready;
      if (q(inApp('settings',`[data-section="${section}"]`))?.classList.contains('active')) return null;
      return coach('Ouvrir ' + label, 'Dans la colonne de gauche, cliquez sur « ' + label + ' ».', inApp('settings',`[data-section="${section}"]`));
    }
    function toggleSetting(key, desired) {
      const ready = settingsSection(key === 'location' ? 'privacy' : 'security',key === 'location' ? 'Confidentialité' : 'Sécurité');if (ready) return ready;
      const selector = inApp('settings',`[data-toggle="${key}"]`);
      if (key === 'location') return coach('Refuser la localisation', 'Cliquez sur l’interrupteur « Localisation » pour le désactiver.', selector, 'Quand il est désactivé, l’interrupteur n’est plus bleu.');
      if (state.settings?.twoFactor === desired) return coach('Reprendre l’activation', 'Cliquez sur « Vérification en deux étapes » pour la désactiver.', selector, 'La mission demande cette activation après l’enregistrement du mot de passe. Vous pourrez ensuite la réactiver.');
      return coach('Activer la deuxième protection', 'Cliquez sur l’interrupteur « Vérification en deux étapes ».', selector, 'Il devient bleu lorsque cette protection est activée.');
    }
    function password() {
      const ready = settingsSection('security','Sécurité');if (ready) return ready;
      const selector = inApp('settings','[data-password]'), text = value(selector);
      if (text.length < 14 || !/[a-zà-ÿ]/i.test(text) || !/[0-9]/.test(text)) return coach('Créer un exemple de mot de passe', 'Saisissez une phrase inventée d’au moins 14 caractères, avec une lettre et un chiffre.', selector, 'Utilisez un exemple pour l’exercice, jamais votre véritable mot de passe.');
      return coach('Enregistrer ce mot de passe fictif', 'Cliquez sur « Enregistrer le mot de passe ».', inApp('settings','[data-save-password]'));
    }
    function power(action) {
      const button = `.pc-start-menu [data-power="${action}"]`;
      if (shown(button)) return coach(action === 'lock' ? 'Verrouiller la session' : 'Arrêter le PC d’entraînement', 'Cliquez sur « ' + (action === 'lock' ? 'Verrouiller' : 'Arrêter') + ' » dans le petit menu.', button, 'Cette commande concerne uniquement le bureau de l’exercice.');
      if (shown('.pc-start-menu')) return coach(action === 'lock' ? 'Ouvrir le menu du compte' : 'Ouvrir le menu d’alimentation', 'Cliquez sur « ' + (action === 'lock' ? 'Apprenant' : 'Marche / Arrêt') + ' », en bas ' + (action === 'lock' ? 'à gauche' : 'à droite') + ' du menu.', action === 'lock' ? '.pc-start-menu .pc-user' : '.pc-start-menu .pc-power');
      return coach('Ouvrir Démarrer', 'Cliquez sur Démarrer, le bouton à quatre carrés en bas à gauche.', '.pc-start');
    }

    function sheetValues() {
      const ready = appReady('sheet');if (ready) return ready;
      if (dialog('sheet')) return closeDialog('sheet');
      for (const cell of ['B2','B3']) {
        const selector = inApp('sheet',`[data-cell="${cell}"]`), expected = String(config.values?.[cell] ?? '');
        if (Number(value(selector).replace(',','.')) !== Number(expected.replace(',','.')) || !value(selector).trim()) return coach('Remplir la case ' + cell, 'Dans la case ' + cell + ', saisissez « ' + expected + ' ».', selector, 'La lettre indique la colonne, le chiffre indique la ligne. Écrivez seulement le nombre, sans le symbole €.');
      }
      return null;
    }
    function formula() {
      const ready = sheetValues();if (ready) return ready;
      const cell = inApp('sheet','[data-cell="B4"]'), bar = inApp('sheet','[data-formula]'), expected = config.formula;
      const compact = text => String(text).replace(/\s/g,'').toUpperCase();
      if (state.sheet?.selected === 'B4' && compact(value(bar)) === compact(expected) && root.ownerDocument.activeElement === q(bar)) return coach('Valider le calcul', 'Appuyez sur Entrée pour valider la formule.', [bar,inApp('sheet','[data-apply-formula]')], 'La coche à droite de la formule permet aussi de la valider.');
      if (compact(value(cell)) === compact(expected)) return coach('Valider le calcul', 'Dans la case B4, appuyez sur Entrée pour calculer le résultat.', cell);
      if (compact(q(cell)?.dataset.formula) === compact(expected)) return coach('Recalculer le résultat', 'Cliquez sur « Calculer » pour mettre le résultat à jour.', inApp('sheet','.pc-sheet-tools [data-act="calculate"]'));
      return coach('Écrire la formule', 'Dans la case B4, saisissez « ' + expected + ' ».', cell, 'Commencez par le signe =. Il indique au tableur que vous voulez effectuer un calcul.');
    }
    function saveSheet() {
      const ready = appReady('sheet');if (ready) return ready;
      const input = inApp('sheet','.pc-app-dialog [name="sheetName"]');
      if (dialog('sheet')) {
        if (!q(input)) return closeDialog('sheet');
        if (!same(value(input),'Budget.csv')) return coach('Nommer le tableau', 'Saisissez « Budget.csv » comme nom de fichier.', input);
        return coach('Enregistrer le tableau', 'Cliquez sur « Enregistrer ».', inApp('sheet','.pc-app-dialog button[type="submit"]'));
      }
      return coach('Conserver votre budget', 'Cliquez sur « Enregistrer », en haut du tableur.', inApp('sheet','.pc-sheet-tools [data-act="save"]'));
    }

    function flow() {
      const ready = appReady('flow');if (ready) return ready;
      const links = state.flow?.links || [], nodes = config.nodes || [], order = config.order || [];
      const expected = order.slice(0,-1).map((from,i) => ({from,to:order[i+1]}));
      const extra = links.find(link => !expected.some(edge => edge.from === link.from && edge.to === link.to));
      if (extra) {
        const selector = inApp('flow',`[data-delete-link="${extra.from}:${extra.to}"]`);
        if (!shown(selector) && shown(inApp('flow','[data-flow-panel]'))) return coach('Afficher les liaisons', 'Cliquez sur « Liaisons » pour retrouver les connexions de votre schéma.', inApp('flow','[data-flow-panel]'));
        return coach('Corriger une liaison', 'Supprimez la liaison « ' + nodes[extra.from] + ' vers ' + nodes[extra.to] + ' » avec sa petite croix.', selector, 'Le sens de la flèche compte : les données vont de la sortie vers l’entrée.');
      }
      const missing = expected.find(edge => !links.some(link => edge.from === link.from && edge.to === link.to));
      if (missing) {
        const source = inApp('flow',`[data-flow-output="${missing.from}"]`);
        if (q(source)?.getAttribute('aria-pressed') !== 'true') return coach('Choisir le point de départ', 'Cliquez sur le petit rond « Sortie », à droite de « ' + nodes[missing.from] + ' ».', source, 'Un premier clic choisit l’élément qui envoie les données.');
        return coach('Choisir le point d’arrivée', 'Cliquez sur le petit rond « Entrée », à gauche de « ' + nodes[missing.to] + ' ».', inApp('flow',`[data-flow-input="${missing.to}"]`), 'La flèche apparaîtra entre les deux éléments.');
      }
      return coach('Tester le trajet', 'Cliquez sur « Exécuter », en haut à gauche de l’atelier.', inApp('flow','[data-flow-run]'), 'Le journal vous indiquera si les données suivent le bon trajet.');
    }

    if (Number(stepIndex) < 0 || Number(stepIndex) >= (scenario.steps || []).length) return {title:'Mission terminée',text:scenario.finalMessage || 'Vous avez terminé les gestes de cette activité.',spoken:'Bravo, vous avez terminé cette activité.',targets:[]};
    if (shown('.pc-lockscreen:not([hidden])')) return coach('Revenir au bureau', 'Cliquez sur « ' + q('.pc-lockscreen button').textContent.trim() + ' », au centre de l’écran.', '.pc-lockscreen button');

    if (lesson === 'computer') {
      if (index === 0) return step === 0 ? appReady('notes') || coach('Ouvrir Bloc-notes','Cliquez sur l’icône Bloc-notes.', '[data-task-app="notes"]') : appReady('notes') || coach('Agrandir la fenêtre','Cliquez sur le petit carré en haut à droite de la fenêtre Bloc-notes.',inApp('notes','[data-window="maximize"]'),'La croix ferme la fenêtre ; le carré change sa taille.');
      if (index === 1) {
        if (step === 0) return folderInstruction('documents');
        if (step === 1) return appReady('files') || coach('Réduire la fenêtre','Cliquez sur le petit trait horizontal en haut à droite de l’Explorateur.',inApp('files','[data-window="minimize"]'),'Réduire masque la fenêtre sans la fermer.');
        return coach('Retrouver l’Explorateur','Cliquez sur l’icône de dossier dans la barre tout en bas du bureau.','[data-task-app="files"]');
      }
      if (index === 2) return step === 0 ? appReady('files') || folderInstruction('downloads') : step === 1 ? folderInstruction('downloads') : selectFile('guide',true);
      if (index === 3) return power('shutdown');
      if (step === 0) return folderInstruction('documents');
      if (step === 1) return selectFile('welcome',true);
      return appReady('notes') || coach('Fermer le document','Cliquez sur la croix en haut à droite de la fenêtre Bloc-notes.',inApp('notes','[data-window="close"]'));
    }

    if (lesson === 'mouse') {
      if (index === 0) {
        if (desk.activeApp) return coach('Retrouver les icônes du bureau','Cliquez sur « Afficher le bureau », tout à droite de la barre du bas.','.pc-show-desktop');
        const app = ['browser','files','notes'][Math.min(step,2)];
        return coach('Sélectionner ' + names[app],'Cliquez une seule fois sur l’icône « ' + names[app] + ' ».','[data-desktop-app="' + app + '"]','Le but est de sélectionner l’icône, sans ouvrir l’application.');
      }
      if (index === 1) {
        if (step === 0) return appReady('files') || folderInstruction('documents');
        if (step === 2) return folderInstruction('pictures');
        const ready = appReady('files');if (ready) return ready;
        if (desk.windows?.get?.('files')?.maximized) return coach('Rendre la fenêtre déplaçable','Cliquez sur le carré en haut à droite pour réduire la taille de la fenêtre.',inApp('files','[data-window="maximize"]'));
        return coach('Déplacer la fenêtre','Maintenez le bouton gauche sur le titre de la fenêtre, déplacez la souris, puis relâchez.',inApp('files','.pc-window-titlebar'),'Attrapez la partie avec le nom du dossier, sans cliquer sur les boutons à droite.');
      }
      if (index === 2) return step === 0 ? folderInstruction('desktop') : renameFile('desktop-note','Notes.txt',config.renameTarget||'Pense-bete.txt',true);
      if (index === 3) {
        if (step === 0) return appReady('browser') || address('mediatheque.exemple.fr/ateliers','les ateliers de la médiathèque');
        if (step === 1) return address('mediatheque.exemple.fr/ateliers','les ateliers de la médiathèque');
        const ready = appReady('browser');if (ready) return ready;
        const button = inApp('browser','[data-scroll-complete]');
        if (shown(button)) return coach('Repérer les inscriptions','Cliquez sur « J’ai trouvé les inscriptions ».',button);
        return coach('Descendre dans la page','Placez la souris sur la page, puis faites tourner la molette vers le bas jusqu’aux inscriptions.',inApp('browser','.pcb-page'),'Sur un pavé tactile, faites glisser deux doigts vers le haut.');
      }
      return step === 0 ? folderInstruction('documents') : moveFiles(config.moveTargets,config.moveFolder||'Administratif');
    }

    if (lesson === 'keyboard') {
      const ready = appReady('notes');if (ready) return ready;
      if (step <= 1 || !exact(value(noteBody),config.targetText)) return noteText(config.targetText,index === 3 ? 'Corriger le texte' : 'Écrire avec le clavier',index === 1 ? 'Pour une majuscule, maintenez Maj enfoncée pendant que vous appuyez sur la lettre.' : index === 3 ? 'Cliquez près de l’erreur. Retour arrière efface le caractère à gauche du petit trait qui clignote.' : undefined);
      return saveNote(config.saveName || 'Message.txt');
    }

    if (lesson === 'shortcuts') {
      const ready = appReady('notes');if (ready) return ready;
      const source = config.initialText || '';
      if (dialog('notes') && !(index === 4 && step >= 3 && value(noteBody).split(source).length - 1 >= 2)) return closeDialog('notes');
      if (index === 0) return selectText(source);
      if (index === 1) return copyText(source);
      if (index === 2) return step <= 1 ? copyText(source) : pasteText(source);
      if (index === 3) return step <= 1 ? coach('Modifier la phrase','Ajoutez une lettre à la fin de la phrase.',noteBody,'Nous allons ensuite annuler cette modification.') : coach('Annuler la modification','Cliquez sur « Annuler », en haut de Bloc-notes.',inApp('notes','.pc-notes-toolbar [data-act="undo"]'),'Vous pouvez aussi utiliser Ctrl+Z, ou Cmd+Z sur Mac.');
      if (step <= 1) return copyText(source);
      if (step === 2 || value(noteBody).split(source).length - 1 < 2) return pasteText(source);
      return saveNote('Rendez-vous.txt');
    }

    if (lesson === 'internet') {
      if (index === 0) return address('mairie.exemple.fr','le site de la mairie');
      if (index === 1) {
        const ready = appReady('browser');if (ready) return ready;
        return step <= 1 ? coach('Créer un deuxième onglet','Cliquez sur le bouton + à droite des onglets.',inApp('browser','.pcb-newtab'),'Un onglet permet de garder plusieurs pages dans la même fenêtre.') : coach('Revenir au premier onglet','Cliquez sur le premier onglet, tout à gauche en haut du navigateur.',inApp('browser','[data-tab="0"]'),'Cliquez sur le nom de l’onglet, pas sur sa petite croix.');
      }
      if (index === 2) {
        if (step === 0) return address('mairie.exemple.fr','le site de la mairie');
        if (step === 1) return hours('town');
        return appReady('browser') || coach('Revenir à la page précédente','Cliquez sur la flèche vers la gauche, en haut à gauche du navigateur.',inApp('browser','[data-browser="back"]'),'Cette flèche retrouve la page que vous regardiez juste avant.');
      }
      if (index === 3) return step === 0 ? search('bibliothèque municipale') : step === 1 ? libraryResult() : bookmark();
      if (step === 0) return appReady('browser') || search('horaires médiathèque');
      if (step === 1) return search('horaires médiathèque');
      if (step === 2) return libraryResult();
      if (step === 3) return hours('library');
      if (step === 4) return appReady('notes') || noteText('Samedi : 9 h à 12 h','Noter les horaires');
      const ready = appReady('notes');if (ready) return ready;
      const text = value(noteBody);
      if (!/samedi/i.test(text) || !/(?:^|[^\d])0?9\s*(?:h(?:eures?)?(?:\s*00)?|:00)(?!\s*\d)/i.test(text) || !/(?:^|[^\d])12\s*(?:h(?:eures?)?(?:\s*00)?|:00)(?!\s*\d)/i.test(text)) return noteText('Samedi : 9 h à 12 h','Noter les horaires du samedi','Vous pouvez revenir au navigateur avec son icône dans la barre du bas pour relire les horaires.');
      return saveNote('Horaires.txt');
    }

    if (lesson === 'security') {
      if (index === 0) return power('lock');
      if (index === 1) {
        const ready = settingsSection('update','Mises à jour');if (ready) return ready;
        return step <= 1 ? coach('Chercher une mise à jour','Cliquez sur « Rechercher des mises à jour ».',inApp('settings','[data-update-check]')) : coach('Installer la mise à jour','Cliquez sur « Installer », à côté de la mise à jour disponible.',inApp('settings','[data-update-install]'));
      }
      if (index === 2) return toggleSetting('twoFactor',true);
      if (index === 3) return toggleSetting('location',false);
      return step <= 1 ? password() : toggleSetting('twoFactor',true);
    }

    if (lesson === 'email') {
      if (index === 0) return step <= 1 ? compose() || writeMail() : writeMail();
      if (index === 1) return step === 0 ? messageReady('appointment') || inspectMessage('appointment') : step === 1 ? compose(true) || writeMail() : writeMail();
      if (index === 2) return step === 0 ? compose() || attachFile('Justificatif.pdf') : step === 1 ? attachFile('Justificatif.pdf') : writeMail();
      if (index === 3) {
        if (step === 0) return messageReady('confirmation') || coach('Lire la confirmation','Prenez un instant pour lire le message, puis nous allons l’archiver.',inApp('mail','.pc-mail-body'));
        if (step === 1) return messageReady('confirmation') || coach('Archiver le message','Cliquez sur « Archiver », au-dessus du message.',inApp('mail','.pc-mail-message-tools [data-act="archive"]'),'Le message reste conservé dans le dossier Archives.');
        return messageReady('confirmation','archive') || coach('Lire le message archivé','Votre message est conservé dans Archives.',inApp('mail','.pc-mail-body'));
      }
      if (step === 0) return folderInstruction('documents');
      if (step === 1) return compose() || attachFile('Inscription.pdf');
      if (step === 2) return attachFile('Inscription.pdf');
      return writeMail();
    }

    if (lesson === 'files') {
      if (index === 0) return step === 0 ? folderInstruction('documents') : newFolder(config.createFolder||'Documents 2026');
      if (index === 1) return step === 0 ? folderInstruction('documents') : renameFile('scan','scan.pdf',config.renameTarget||'Assurance.pdf');
      if (index === 2) return step === 0 ? folderInstruction('documents') : moveFiles(config.moveTargets,config.moveFolder||'Administratif');
      if (index === 3) return step === 0 ? folderInstruction('trash') : restoreFile();
      if (step === 0) return folderInstruction('documents');
      if (step === 1) return renameFile('scan001','scan001.pdf','Facture.pdf');
      if (step === 2) return newFolder('Factures');
      return moveFiles(['Facture.pdf'],'Factures');
    }

    if (lesson === 'scam') {
      if(config.suspiciousSMS){
        const ready=appReady('sms');if(ready)return ready;
        const id=config.suspiciousSMS;
        const expectedSubject=id==='sms-fine'?'Dernier rappel avant majoration':'Votre colis attend';
        if(step===0||q(inApp('sms','.pc-sms-message-head>div>span'))?.textContent!==expectedSubject)return coach('Ouvrir le SMS', 'Cliquez sur le message « '+expectedSubject+' ».',inApp('sms',`[data-sms-open="${id}"]`));
        if(step===1)return coach('Examiner l’expéditeur','Cliquez sur « Détails », en haut du message.',inApp('sms','[data-sms-sender]'));
        if(step===2)return coach('Examiner l’adresse','Cliquez sur « Voir l’adresse sans ouvrir ».',inApp('sms','[data-sms-link-inspect]'));
        return coach('Écarter le SMS suspect','Cliquez sur « Signaler », sous le message.',inApp('sms','[data-sms-report]'));
      }
      const id = config.suspiciousMessage || 'bank';
      if (index === 1) {
        if (step === 0) return messageReady('bank') || inspectMessage('bank');
        if (step === 1) return appReady('browser') || address('banque.exemple.fr','le site d’entraînement de la banque');
        return address('banque.exemple.fr','le site d’entraînement de la banque');
      }
      if (step === 0) return messageReady(id) || inspectMessage(id);
      if (index === 4 && step === 3) return messageReady('confirmation') || coach('Conserver la confirmation','Cliquez sur « Archiver », au-dessus de la confirmation.',inApp('mail','.pc-mail-message-tools [data-act="archive"]'));
      if (step === 1 && index !== 4) return inspectMessage(id);
      if (config.inspectLink && step === (index === 4 ? 1 : 2)) return messageReady(id) || {...coach('Examiner le lien','Survolez le lien sans cliquer pour voir l’adresse vers laquelle il mène.',inApp('mail','[data-mail-link]'),'Au clavier, la touche Tab permet aussi de placer le focus sur le lien.'),gesture:'hover'};
      return reportMessage(id);
    }

    if (lesson === 'word') {
      const ready = appReady('notes');if (ready) return ready;
      const canSave = (index === 3 && value(noteBody).trim().length >= (config.minTextLength||10)) || (index === 4 && exact(value(noteTitle),'Invitation') && state.notes?.bold && value(noteBody).trim().length >= 10);
      if (dialog('notes') && !canSave) return closeDialog('notes');
      if (index === 0) return !exact(value(noteTitle),config.noteTitle||'Lettre') ? noteHeading(config.noteTitle||'Lettre') : noteText(config.targetText||'Madame, Monsieur,','Commencer la lettre');
      if (index === 1) {
        if (!exact(value(noteTitle),config.noteTitle||'Mon premier document')) return noteHeading(config.noteTitle||'Mon premier document');
        if (!state.notes?.bold) return formatNote('bold','Mettre le titre en gras','Cliquez sur le bouton B, dans la barre au-dessus du document.');
        return formatNote('center','Centrer le titre','Cliquez sur le bouton « Centrer », à côté du bouton d’alignement à gauche.');
      }
      if (index === 2) {
        const items=config.listItems||['Pain','Lait'], title=config.noteTitle||'Courses';
        if (!exact(value(noteTitle),title)) return noteHeading(title);
        if (!state.notes?.bullets) return formatNote('bullets','Activer la liste à puces','Cliquez sur le bouton « Liste à puces », dans la barre de mise en forme.');
        const text=value(noteBody).replace(/^\s*[•·*-]\s*/gm,''),lines=text.split('\n');
        for(let n=0;n<items.length;n++){
          if(n>=lines.length){const field=q(noteBody);if(field.selectionStart!==field.value.length||field.selectionEnd!==field.value.length)return coach('Placer le curseur à la fin','Cliquez après le dernier mot de la liste.',noteBody);return coach('Ajouter une ligne','Appuyez sur Entrée pour ajouter la puce suivante.',noteBody);}
          if(lines[n].trim()!==items[n])return coach('Écrire le '+(n+1)+'e élément','Sur la ligne '+(n+1)+', écrivez « '+items[n]+' ». ',noteBody);
        }
        return coach('Vérifier la liste','Gardez '+items.length+' lignes : '+items.join(', ')+'.',noteBody);
      }
      if (index === 3) return value(noteBody).trim().length < (config.minTextLength||10) ? coach('Rédiger une courte lettre','Écrivez une phrase d’au moins '+(config.minTextLength||10)+' caractères dans la grande zone blanche.',noteBody,'Par exemple : « Bonjour, je vous écris pour mon inscription à votre atelier. »') : saveNote(config.saveName||'Lettre.txt');
      if (!exact(value(noteTitle),'Invitation')) return noteHeading('Invitation');
      if (!state.notes?.bold) return formatNote('bold','Mettre le titre en gras','Cliquez sur le bouton B dans la barre de mise en forme.');
      if (value(noteBody).trim().length < 10) return coach('Rédiger l’invitation','Écrivez une courte phrase pour inviter quelqu’un.',noteBody,'Par exemple : « Venez à notre atelier mardi à 14 h. »');
      return saveNote('Invitation.txt');
    }

    if (lesson === 'excel') {
      if (index === 0) return sheetValues() || coach('Vérifier les deux nombres','Les cases B2 et B3 contiennent les nombres demandés.',[inApp('sheet','[data-cell="B2"]'),inApp('sheet','[data-cell="B3"]')]);
      if (index === 4 && step >= 3) return saveSheet();
      return formula();
    }
    if (lesson === 'flow') return flow();

    // Non-PC activities are handled by their own renderer. This is only a safe guard.
    return {title:scenario.steps?.[step]?.label || scenario.title,text:scenario.info || 'Suivez la consigne de cette activité.',spoken:scenario.info || 'Relisez l’objectif de cette activité.',targets:[]};
  }

  global.PC_COACH_CONTENT = {get};
})(window);
