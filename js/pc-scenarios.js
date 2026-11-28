/*
 * PC learning scenarios. Every desktop activity starts with all applications closed.
 * Milestones validate concrete application events in order; there are no answer menus.
 * Generic websites, addresses and files are fictional educational fixtures.
 */
(function (global) {
  'use strict';

  const normal = value => String(value == null ? '' : value).normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const exact = (a, b) => String(a == null ? '' : a).normalize('NFC').trim() === String(b).normalize('NFC');
  const equals = (a, b) => normal(a) === normal(b);
  const data = event => event && event.detail || {};
  const ev = (type, predicate) => ({ type, predicate: predicate || (() => true) });
  const open = app => ev('app:open', d => d.app === app || d.appId === app || d.id === app);
  const appEvent = (type, app) => ev(type, d => d.app === app || d.appId === app || d.id === app);
  const folder = id => ev('folder:open', d => d.folder === id || d.id === id);
  const file = name => ev('file:open', d => equals(d.name, name));
  const nav = page => ev('browser:navigate', d => d.page === page);
  const mailOpen = id => ev('mail:open', d => d.id === id);
  const mailInspect = id => ev('mail:inspect', d => d.id === id);
  const mailReport = id => ev('mail:report', d => d.id === id);
  const mailLinkInspect = id => ev('mail:linkInspect', d => d.id === id && !!d.url);
  const saved = (name, predicate) => ev('notes:save', d => equals(d.name, name) && (!predicate || predicate(d)));
  const typed = text => ev('notes:input', d => exact(d.text, text));

  // Each prefix must occur in chronological order. One event cannot count twice.
  function ordered(events, specifications) {
    let cursor = -1;
    for (const spec of specifications) {
      let next = -1;
      for (let i = cursor + 1; i < events.length; i++) {
        if (events[i].type === spec.type && spec.predicate(data(events[i]), events[i])) {
          next = i;
          break;
        }
      }
      if (next < 0) return false;
      cursor = next;
    }
    return true;
  }

  const catalogue = Object.create(null);
  function scenario(lesson, index, definition, milestones) {
    const prefix = [];
    const steps = milestones.map((entry, n) => {
      const [label, specification] = entry;
      prefix.push(...(Array.isArray(specification) ? specification : [specification]));
      const chain = prefix.slice();
      return { id: lesson + '-' + index + '-step-' + (n + 1), label,
        test: (events, state, files) => ordered(Array.isArray(events) ? events : [], chain) };
    });
    const value = {
      id: lesson + ':' + index,
      lessonId: lesson,
      index,
      title: definition.title,
      info: definition.info,
      goal: definition.goal || definition.info,
      hints: definition.hints || ['Ouvrez l’application depuis le bureau ou la barre des tâches.', 'Prenez votre temps : tous les éléments de cet ordinateur sont simulés.'],
      config: definition.config || {},
      steps,
      finalMessage: definition.finalMessage || 'Mission réussie. Vous avez réalisé les manipulations dans le bureau simulé.'
    };
    if (!catalogue[lesson]) catalogue[lesson] = [];
    catalogue[lesson][index] = value;
    return value;
  }

  /* SECTION 1 — fondamentaux */
  scenario('computer', 0, {
    title: 'Ouvrir le bloc-notes',
    info: 'Depuis le bureau, ouvrez Bloc-notes. Agrandissez sa fenêtre pour disposer de plus de place.',
    hints: ['Double-cliquez sur Bloc-notes, ou sélectionnez son icône puis appuyez sur Entrée.', 'Le bouton carré, en haut à droite de la fenêtre, permet de l’agrandir.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Agrandir la fenêtre', appEvent('app:maximize', 'notes')]]);

  scenario('computer', 1, {
    title: 'Réduire et retrouver une fenêtre',
    info: 'Ouvrez l’Explorateur, consultez Documents, réduisez sa fenêtre, puis retrouvez-la à l’aide de la barre des tâches.',
    hints: ['Le dossier jaune ouvre l’Explorateur.', 'Réduire masque seulement la fenêtre. Cliquez ensuite sur son icône dans la barre des tâches.']
  }, [['Ouvrir Documents', [open('files'), folder('documents')]], ['Réduire la fenêtre', appEvent('app:minimize', 'files')], ['Retrouver l’Explorateur', open('files')]]);

  scenario('computer', 2, {
    title: 'Retrouver un téléchargement',
    info: 'Ouvrez l’Explorateur. Dans Téléchargements, retrouvez puis ouvrez Guide.pdf.',
    hints: ['Téléchargements se trouve dans la colonne de gauche de l’Explorateur.', 'Double-cliquez sur Guide.pdf pour le consulter.']
  }, [['Ouvrir l’Explorateur', open('files')], ['Consulter Téléchargements', folder('downloads')], ['Ouvrir Guide.pdf', file('Guide.pdf')]]);

  scenario('computer', 3, {
    title: 'Arrêter l’ordinateur',
    info: 'Utilisez le menu Démarrer puis le menu d’alimentation pour arrêter cet ordinateur d’entraînement.',
    hints: ['Ouvrez Démarrer dans la barre des tâches.', 'Choisissez Arrêter dans le menu d’alimentation. Votre véritable ordinateur reste allumé.']
  }, [['Arrêter le PC simulé', ev('system:shutdown')]]);

  scenario('computer', 4, {
    title: 'Consulter et fermer un document',
    info: 'Depuis le bureau, ouvrez Documents dans l’Explorateur, puis Bienvenue.txt. Après sa lecture, fermez la fenêtre Bloc-notes.',
    hints: ['Les fichiers texte s’ouvrent dans Bloc-notes.', 'Fermez la fenêtre avec la croix en haut à droite.']
  }, [['Ouvrir Documents', [open('files'), folder('documents')]], ['Lire Bienvenue.txt', file('Bienvenue.txt')], ['Fermer Bloc-notes', appEvent('app:close', 'notes')]]);

  scenario('mouse', 0, {
    title: 'Sélectionner des éléments du bureau',
    info: 'Cliquez une fois sur Navigateur, puis sur l’Explorateur, puis sur Bloc-notes. Observez la sélection qui se déplace entre les icônes.',
    hints: ['Un clic sélectionne ; un double-clic ouvre.', 'Suivez l’ordre Navigateur, Explorateur, Bloc-notes.']
  }, [['Sélectionner Navigateur', ev('desktop:select', d => (d.id || d.app) === 'browser')], ['Sélectionner l’Explorateur', ev('desktop:select', d => (d.id || d.app) === 'files')], ['Sélectionner Bloc-notes', ev('desktop:select', d => (d.id || d.app) === 'notes')]]);

  scenario('mouse', 1, {
    title: 'Ouvrir et déplacer une fenêtre',
    info: 'Ouvrez l’Explorateur depuis le bureau, puis déplacez sa fenêtre en faisant glisser la barre du titre. Consultez ensuite le dossier Images.',
    hints: ['Double-cliquez sur l’icône du dossier jaune.', 'Maintenez le bouton de la souris sur le titre de la fenêtre et déplacez-la, puis ouvrez Images.']
  }, [['Ouvrir l’Explorateur', open('files')], ['Déplacer sa fenêtre', appEvent('window:move', 'files')], ['Consulter Images', folder('pictures')]]);

  scenario('mouse', 2, {
    title: 'Renommer avec le menu contextuel',
    info: 'Dans l’Explorateur, ouvrez Bureau. Faites un clic droit sur Notes.txt, choisissez Renommer puis saisissez Pense-bete.txt.',
    config: { renameTarget: 'Pense-bete.txt' },
    hints: ['Le menu contextuel s’ouvre avec le clic droit. Sur un écran tactile, le menu ⋯ propose les mêmes commandes.', 'Le nouveau nom attendu est Pense-bete.txt.']
  }, [['Ouvrir le dossier Bureau', [open('files'), folder('desktop')]], ['Renommer Notes.txt', ev('file:rename', d => equals(d.oldName, 'Notes.txt') && equals(d.name, 'Pense-bete.txt'))]]);

  scenario('mouse', 3, {
    title: 'Faire défiler une page',
    info: 'Ouvrez le Navigateur et saisissez mediatheque.exemple.fr/ateliers dans la barre d’adresse. Faites défiler la page jusqu’aux inscriptions, puis cliquez sur « J’ai trouvé les inscriptions ».',
    hints: ['Vous pouvez utiliser la molette, le pavé tactile ou la barre de défilement.', 'La page défile à l’intérieur du navigateur. Les commandes de la mission restent en place.']
  }, [['Ouvrir Navigateur', open('browser')], ['Consulter les ateliers', ev('browser:navigate', d => /mediatheque\.exemple\.fr\/ateliers/.test(d.url || ''))], ['Trouver les inscriptions', ev('browser:scroll', d => d.bottom === true)]]);

  scenario('mouse', 4, {
    title: 'Déplacer des documents',
    info: 'Dans Documents, rangez Contrat.pdf, Identité.pdf et Attestation.pdf dans le dossier Administratif. Faites-les glisser, ou utilisez la commande Déplacer.',
    config: { moveTargets: ['Contrat.pdf', 'Identité.pdf', 'Attestation.pdf'], moveFolder: 'Administratif' },
    hints: ['Le dossier Administratif existe déjà dans Documents.', 'Déplacez chaque fichier dans ce dossier. Le glisser-déposer et la commande Déplacer sont tous deux acceptés.']
  }, [['Ouvrir Documents', [open('files'), folder('documents')]], ['Ranger les trois documents', ev('file:move', () => true)]]);
  // Here the three files can be moved in any order; enforce the resulting filesystem.
  const mouseFinal = catalogue.mouse[4];
  mouseFinal.steps[1].test = (events, state, files) => {
    const folderRecord = (files || []).find(f => f.kind === 'folder' && f.parent === 'documents' && equals(f.name, 'Administratif'));
    return !!folderRecord && ordered(events, [open('files'), folder('documents')]) &&
      ['Contrat.pdf', 'Identité.pdf', 'Attestation.pdf'].every(name => (files || []).some(f => equals(f.name, name) && f.parent === folderRecord.id)) &&
      ['Contrat.pdf', 'Identité.pdf', 'Attestation.pdf'].every(name => ordered(events, [open('files'), folder('documents'), ev('file:move', d => equals(d.name, name) && d.to === folderRecord.id)]));
  };

  const keyboardTargets = [
    ['Les lettres et les espaces', 'bonjour tout le monde', ''],
    ['Les majuscules', 'Paris et Rouen', ''],
    ['Les chiffres et la ponctuation', '27/11/2026 - 14:30', ''],
    ['Corriger un texte', 'Bonjour, je suis prêt.', 'Bonjor, je suis pré.'],
    ['Écrire et enregistrer un message', 'Bonjour, je découvre le numérique !', '']
  ];
  keyboardTargets.forEach(([title, targetText, initialText], i) => {
    const last = i === 4;
    scenario('keyboard', i, {
      title,
      info: 'Ouvrez Bloc-notes et ' + (initialText ? 'corrigez le texte pour obtenir exactement' : 'saisissez exactement') + ' : « ' + targetText + ' ».' + (last ? ' Enregistrez-le sous Message.txt.' : ''),
      config: { initialText, targetText, saveName: last ? 'Message.txt' : undefined },
      hints: ['Utilisez les vraies touches de votre clavier dans Bloc-notes.', 'Vérifiez les espaces, les accents et la ponctuation.' + (last ? ' Ctrl+S ouvre Enregistrer sous.' : '')]
    }, [['Ouvrir Bloc-notes', open('notes')], ['Saisir le texte', typed(targetText)]].concat(last ? [['Enregistrer Message.txt', saved('Message.txt', d => exact(d.text, targetText))]] : []));
  });

  const sourceText = 'Le numérique à mon rythme.';
  scenario('shortcuts', 0, {
    title: 'Sélectionner tout un texte',
    info: 'Ouvrez Bloc-notes. Sélectionnez tout le texte avec Ctrl+A, ou Cmd+A sur Mac.',
    config: { initialText: sourceText, targetText: sourceText },
    hints: ['Cliquez d’abord dans la zone du texte.', 'Maintenez Ctrl, appuyez sur A, puis relâchez les touches.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Tout sélectionner', ev('text:selectall', d => exact(d.text, sourceText))]]);

  scenario('shortcuts', 1, {
    title: 'Copier une phrase',
    info: 'Dans Bloc-notes, sélectionnez toute la phrase puis copiez-la avec Ctrl+C, Cmd+C ou le menu Édition.',
    config: { initialText: sourceText, targetText: sourceText },
    hints: ['Ctrl+A sélectionne toute la phrase.', 'Copier place le texte dans le presse-papiers d’entraînement.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Copier la phrase', ev('clipboard:copy', d => exact(d.text, sourceText))]]);

  scenario('shortcuts', 2, {
    title: 'Dupliquer une phrase',
    info: 'Ouvrez Bloc-notes, copiez toute la phrase « ' + sourceText + ' », placez le curseur à sa fin, créez une nouvelle ligne puis collez la phrase.',
    config: { initialText: sourceText, targetText: sourceText },
    hints: ['Sélectionnez le texte puis utilisez Ctrl+C.', 'Cliquez à la fin, appuyez sur Entrée puis Ctrl+V.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Copier', ev('clipboard:copy', d => exact(d.text, sourceText))], ['Coller', ev('clipboard:paste', d => exact(d.text, sourceText))]]);

  scenario('shortcuts', 3, {
    title: 'Annuler une modification',
    info: 'Ouvrez Bloc-notes. Ajoutez quelques caractères au texte existant, puis annulez votre modification avec Ctrl+Z ou le bouton Annuler.',
    config: { initialText: sourceText, targetText: sourceText },
    hints: ['Vous devez d’abord modifier le texte.', 'Annuler restaure son état précédent.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Modifier le texte', ev('notes:input', d => !exact(d.text, sourceText))], ['Annuler', ev('notes:undo', d => exact(d.text, sourceText))]]);

  scenario('shortcuts', 4, {
    title: 'Copier, coller et enregistrer',
    info: 'Ouvrez Bloc-notes. Copiez « Rendez-vous mardi à 14 h. », collez-la une seconde fois sur une nouvelle ligne, puis enregistrez le résultat sous Rendez-vous.txt.',
    config: { initialText: 'Rendez-vous mardi à 14 h.', targetText: 'Rendez-vous mardi à 14 h.', saveName: 'Rendez-vous.txt' },
    hints: ['Ctrl+A puis Ctrl+C copient la phrase.', 'Placez le curseur à la fin, appuyez sur Entrée puis Ctrl+V. Enregistrez avec Ctrl+S.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Copier la phrase', ev('clipboard:copy', d => exact(d.text, 'Rendez-vous mardi à 14 h.'))], ['Coller la phrase', ev('clipboard:paste', d => exact(d.text, 'Rendez-vous mardi à 14 h.'))], ['Enregistrer le résultat', saved('Rendez-vous.txt', d => (String(d.text).match(/Rendez-vous mardi à 14 h\./g) || []).length >= 2)]]);

  scenario('internet', 0, {
    title: 'Ouvrir un site depuis le bureau',
    info: 'Ouvrez Navigateur depuis le bureau. Dans sa barre d’adresse, saisissez mairie.exemple.fr puis appuyez sur Entrée.',
    hints: ['Double-cliquez sur l’icône Navigateur ou cliquez sur son icône dans la barre des tâches.', 'La barre d’adresse est en haut de la fenêtre du navigateur.']
  }, [['Ouvrir Navigateur', open('browser')], ['Ouvrir le site de la mairie', nav('town')]]);

  scenario('internet', 1, {
    title: 'Utiliser deux onglets',
    info: 'Ouvrez Navigateur, créez un nouvel onglet avec le bouton +, puis revenez au premier onglet.',
    hints: ['Le bouton + se trouve à droite des onglets.', 'Les onglets restent en haut de la fenêtre. Cliquez sur celui de gauche pour y revenir.']
  }, [['Ouvrir Navigateur', open('browser')], ['Créer un onglet', ev('browser:newtab')], ['Revenir au premier onglet', ev('browser:switchtab', d => d.index === 0)]]);

  scenario('internet', 2, {
    title: 'Naviguer puis revenir en arrière',
    info: 'Ouvrez mairie.exemple.fr dans Navigateur. Consultez la page Horaires, puis revenez à l’accueil avec la flèche Précédent.',
    hints: ['Saisissez l’adresse dans la barre en haut du navigateur.', 'La flèche vers la gauche utilise l’historique de cet onglet.']
  }, [['Ouvrir la mairie', [open('browser'), nav('town')]], ['Consulter Horaires', nav('town-hours')], ['Revenir à l’accueil', ev('browser:back')]]);

  scenario('internet', 3, {
    title: 'Retrouver un site grâce aux favoris',
    info: 'Ouvrez Navigateur, recherchez « bibliothèque municipale », ouvrez le résultat de la Médiathèque municipale puis ajoutez ce site aux favoris.',
    hints: ['La recherche peut être saisie dans la page d’accueil ou directement dans la barre d’adresse.', 'L’étoile dans la barre d’adresse permet d’ajouter la page aux favoris.']
  }, [['Rechercher la bibliothèque', [open('browser'), ev('browser:query', d => /bibliotheque|mediatheque/.test(normal(d.query)))]], ['Ouvrir la Médiathèque', nav('library')], ['Ajouter un favori', ev('browser:bookmark', d => /mediatheque\.exemple\.fr/.test(d.url || ''))]]);

  scenario('internet', 4, {
    title: 'Chercher une information sur Internet',
    info: 'Depuis le bureau, ouvrez Navigateur. Recherchez les horaires de la médiathèque et consultez son site officiel. Ouvrez ensuite Bloc-notes, notez les horaires du samedi et enregistrez votre note sous Horaires.txt.',
    config: { initialText: '', noteTitle: 'Horaires', targetText: 'Samedi : 9 h à 12 h', saveName: 'Horaires.txt' },
    hints: ['Vous pouvez rechercher « horaires médiathèque ».', 'Ouvrez le résultat Médiathèque municipale, puis Horaires.', 'Ouvrez Bloc-notes depuis la barre des tâches. Notez « Samedi : 9 h à 12 h » et enregistrez sous Horaires.txt.'],
    finalMessage: 'Vous avez trouvé une information dans le navigateur, puis créé une note enregistrée sur le PC simulé.'
  }, [['Ouvrir Navigateur', open('browser')], ['Effectuer la recherche', ev('browser:query', d => /mediatheque|bibliotheque/.test(normal(d.query)))], ['Consulter le site officiel', nav('library')], ['Ouvrir les horaires', nav('library-hours')], ['Ouvrir Bloc-notes', open('notes')], ['Enregistrer les horaires', saved('Horaires.txt', d => /samedi/i.test(d.text || '') && /(?:^|[^\d])0?9\s*(?:h(?:eures?)?(?:\s*00)?|:00)(?!\s*\d)/i.test(d.text || '') && /(?:^|[^\d])12\s*(?:h(?:eures?)?(?:\s*00)?|:00)(?!\s*\d)/i.test(d.text || ''))]]);

  scenario('security', 0, {
    title: 'Verrouiller sa session',
    info: 'Vous quittez votre bureau. Utilisez Démarrer puis le menu du compte pour verrouiller le PC simulé.',
    hints: ['Ouvrez Démarrer.', 'Le menu du compte propose Verrouiller.']
  }, [['Verrouiller la session', ev('system:lock')]]);

  scenario('security', 1, {
    title: 'Installer une mise à jour',
    info: 'Ouvrez Paramètres depuis le bureau ou Démarrer. Dans Mises à jour, recherchez les mises à jour puis installez celle proposée.',
    hints: ['La section Mises à jour se trouve dans Paramètres.', 'Lancez la recherche avant de cliquer sur Installer.']
  }, [['Ouvrir Paramètres', open('settings')], ['Rechercher une mise à jour', ev('settings:update', d => d.checked === true)], ['Installer la mise à jour', ev('settings:update', d => d.installed === true)]]);

  scenario('security', 2, {
    title: 'Ajouter une seconde protection',
    info: 'Dans Paramètres, ouvrez Sécurité et activez la vérification en deux étapes du compte d’entraînement.',
    hints: ['Ouvrez Paramètres puis Sécurité.', 'Activez le commutateur Vérification en deux étapes.']
  }, [['Ouvrir Paramètres', open('settings')], ['Activer la vérification', ev('settings:change', d => d.key === 'twoFactor' && d.value === true)]]);

  scenario('security', 3, {
    title: 'Limiter une permission',
    info: 'Ouvrez Paramètres puis Confidentialité. Refusez l’accès à la localisation pour l’application Calcul.',
    hints: ['Les autorisations sont regroupées dans Confidentialité.', 'Désactivez la localisation pour l’application de calcul.']
  }, [['Ouvrir Paramètres', open('settings')], ['Refuser la localisation', ev('settings:change', d => d.key === 'location' && d.value === false)]]);

  scenario('security', 4, {
    title: 'Sécuriser un compte fictif',
    info: 'Dans Paramètres > Sécurité, créez un mot de passe fictif d’au moins 14 caractères contenant une lettre et un chiffre, puis activez la vérification en deux étapes. N’utilisez aucun de vos véritables mots de passe.',
    hints: ['Choisissez une phrase longue inventée pour cet exercice.', 'Enregistrez le mot de passe, puis activez la vérification en deux étapes.']
  }, [['Ouvrir Paramètres', open('settings')], ['Enregistrer un mot de passe', ev('settings:change', d => d.key === 'password' && String(d.value).length >= 14 && /[A-Za-zÀ-ÿ]/.test(d.value) && /[0-9]/.test(d.value))], ['Activer la seconde protection', ev('settings:change', d => d.key === 'twoFactor' && d.value === true)]]);

  /* SECTION 2 — situations complètes */
  scenario('email', 0, {
    title: 'Rédiger un premier e-mail',
    info: 'Depuis le bureau, ouvrez Messagerie et créez un nouveau message. Écrivez à contact@exemple.fr, objet Bonjour, avec le texte « Bonjour, je vous remercie. », puis envoyez-le.',
    config: { mailTo: 'contact@exemple.fr', mailSubject: 'Bonjour', mailBody: 'Bonjour, je vous remercie.' },
    hints: ['Cliquez sur Nouveau message dans Messagerie.', 'Complétez le destinataire, l’objet et le message avant Envoyer.']
  }, [['Ouvrir Messagerie', open('mail')], ['Créer un message', ev('mail:compose')], ['Envoyer le message', ev('mail:send', d => equals(d.to, 'contact@exemple.fr') && equals(d.subject, 'Bonjour') && exact(d.body, 'Bonjour, je vous remercie.'))]]);

  scenario('email', 1, {
    title: 'Répondre à un e-mail',
    info: 'Dans Messagerie, ouvrez le message Rendez-vous. Répondez « Bonjour, je confirme ma présence. » et envoyez votre réponse.',
    config: { mailTo: 'atelier@exemple.fr', mailSubject: 'Re: Rendez-vous', mailBody: 'Bonjour, je confirme ma présence.' },
    hints: ['Ouvrez le message Rendez-vous dans la boîte de réception.', 'Le bouton Répondre conserve le destinataire et le sujet.']
  }, [['Ouvrir le rendez-vous', [open('mail'), mailOpen('appointment')]], ['Choisir Répondre', ev('mail:reply', d => d.id === 'appointment')], ['Envoyer la réponse', ev('mail:send', d => equals(d.to, 'atelier@exemple.fr') && exact(d.body, 'Bonjour, je confirme ma présence.') && equals(d.subject, 'Re: Rendez-vous'))]]);

  scenario('email', 2, {
    title: 'Joindre un justificatif',
    info: 'Ouvrez Messagerie et créez un message pour contact@exemple.fr, objet Justificatif. Joignez Justificatif.pdf depuis Documents, ajoutez un court message puis envoyez.',
    config: { mailTo: 'contact@exemple.fr', mailSubject: 'Justificatif', mailAttachment: 'Justificatif.pdf' },
    hints: ['Le trombone ouvre le sélecteur de fichiers.', 'Choisissez Documents puis Justificatif.pdf.']
  }, [['Créer un message', [open('mail'), ev('mail:compose')]], ['Joindre le PDF', ev('mail:attach', d => equals(d.name, 'Justificatif.pdf'))], ['Envoyer le dossier', ev('mail:send', d => equals(d.to, 'contact@exemple.fr') && equals(d.subject, 'Justificatif') && equals(d.attachment, 'Justificatif.pdf') && String(d.body || '').trim().length > 0)]]);

  scenario('email', 3, {
    title: 'Archiver un message',
    info: 'Ouvrez Messagerie, consultez l’e-mail Confirmation puis archivez-le. Retrouvez-le ensuite dans Archives.',
    hints: ['Archiver retire un message de la boîte de réception sans le supprimer.', 'Le dossier Archives se trouve dans la colonne de gauche.']
  }, [['Lire Confirmation', [open('mail'), mailOpen('confirmation')]], ['Archiver le message', ev('mail:archive', d => d.id === 'confirmation')], ['Retrouver le message', mailOpen('confirmation')]]);

  scenario('email', 4, {
    title: 'Envoyer un dossier complet',
    info: 'Depuis le bureau, retrouvez Inscription.pdf dans Documents. Ouvrez ensuite Messagerie et envoyez ce fichier à accueil@exemple.fr avec l’objet Inscription et un court message poli.',
    config: { mailTo: 'accueil@exemple.fr', mailSubject: 'Inscription', mailAttachment: 'Inscription.pdf' },
    hints: ['Ouvrez d’abord l’Explorateur pour consulter Documents.', 'Créez un nouveau message puis utilisez Joindre un fichier.', 'Vérifiez le destinataire, l’objet et la pièce jointe avant Envoyer.']
  }, [['Retrouver le dossier', [open('files'), folder('documents')]], ['Créer un e-mail', [open('mail'), ev('mail:compose')]], ['Joindre Inscription.pdf', ev('mail:attach', d => equals(d.name, 'Inscription.pdf'))], ['Envoyer le message complet', ev('mail:send', d => equals(d.to, 'accueil@exemple.fr') && equals(d.subject, 'Inscription') && equals(d.attachment, 'Inscription.pdf') && String(d.body || '').trim().length > 0)]]);

  scenario('files', 0, {
    title: 'Créer un dossier',
    info: 'Ouvrez l’Explorateur, allez dans Documents et créez un dossier nommé Documents 2026.',
    config: { createFolder: 'Documents 2026' },
    hints: ['Le bouton Nouveau propose de créer un dossier.', 'Saisissez Documents 2026 comme nom.']
  }, [['Ouvrir Documents', [open('files'), folder('documents')]], ['Créer Documents 2026', ev('folder:create', d => equals(d.name, 'Documents 2026') && d.parent === 'documents')]]);

  scenario('files', 1, {
    title: 'Renommer un document',
    info: 'Dans Documents, sélectionnez scan.pdf puis renommez-le Assurance.pdf. Conservez l’extension .pdf.',
    config: { renameTarget: 'Assurance.pdf' },
    hints: ['Sélectionnez le fichier, puis Renommer dans la barre d’outils ou le menu contextuel.', 'Renommer change le nom, pas le contenu du fichier.']
  }, [['Ouvrir Documents', [open('files'), folder('documents')]], ['Renommer scan.pdf', ev('file:rename', d => equals(d.oldName, 'scan.pdf') && equals(d.name, 'Assurance.pdf'))]]);

  scenario('files', 2, {
    title: 'Ranger ses documents',
    info: 'Rangez Contrat.pdf, Identité.pdf et Attestation.pdf dans Administratif, à l’intérieur de Documents.',
    config: { moveTargets: ['Contrat.pdf', 'Identité.pdf', 'Attestation.pdf'], moveFolder: 'Administratif' },
    hints: ['Le glisser-déposer et le bouton Déplacer permettent de ranger les fichiers.', 'Les trois documents doivent se trouver dans le même dossier.']
  }, [['Ouvrir Documents', [open('files'), folder('documents')]], ['Ranger les trois documents', ev('file:move')]]);
  catalogue.files[2].steps[1].test = mouseFinal.steps[1].test;

  scenario('files', 3, {
    title: 'Récupérer un fichier supprimé',
    info: 'Ouvrez la Corbeille. Retrouvez Notes.txt puis restaurez-le dans son dossier d’origine.',
    hints: ['L’icône Corbeille est sur le bureau.', 'La commande Restaurer est disponible après sélection du fichier.']
  }, [['Ouvrir la Corbeille', [open('files'), folder('trash')]], ['Restaurer Notes.txt', ev('file:restore', d => equals(d.name, 'Notes.txt') && d.to === 'documents')]]);

  scenario('files', 4, {
    title: 'Classer une nouvelle facture',
    info: 'Dans Documents, renommez scan001.pdf en Facture.pdf, créez le dossier Factures puis déplacez-y ce fichier.',
    config: { renameTarget: 'Facture.pdf', createFolder: 'Factures', moveFolder: 'Factures' },
    hints: ['Commencez par sélectionner scan001.pdf et utiliser Renommer.', 'Créez ensuite le dossier Factures dans Documents.', 'Déplacez le document dans ce dossier.']
  }, [['Ouvrir Documents', [open('files'), folder('documents')]], ['Renommer la facture', ev('file:rename', d => equals(d.oldName, 'scan001.pdf') && equals(d.name, 'Facture.pdf'))], ['Créer Factures', ev('folder:create', d => equals(d.name, 'Factures') && d.parent === 'documents')], ['Ranger la facture', ev('file:move', d => equals(d.name, 'Facture.pdf'))]]);
  const invoiceStep = catalogue.files[4].steps[3];
  const invoiceOrdered = invoiceStep.test;
  invoiceStep.test = (events, state, files) => {
    const destination = (files || []).find(f => f.kind === 'folder' && f.parent === 'documents' && equals(f.name, 'Factures'));
    return invoiceOrdered(events, state, files) && !!destination && (files || []).some(f => equals(f.name, 'Facture.pdf') && f.parent === destination.id);
  };

  function reportScenario(index, id, title, info, inspectLink = false) {
    const milestones = [['Ouvrir le message', [open('mail'), mailOpen(id)]], ['Vérifier l’expéditeur', mailInspect(id)]];
    if (inspectLink) milestones.push(['Examiner la destination du lien', mailLinkInspect(id)]);
    milestones.push(['Signaler le message', mailReport(id)]);
    return scenario('scam', index, {
      title, info,
      config: { suspiciousMessage: id, inspectLink },
      hints: ['Consultez l’adresse complète de l’expéditeur : son nom affiché ne suffit pas.', inspectLink ? 'Survolez le lien sans cliquer, ou utilisez la touche Tab, pour voir sa destination.' : 'Ne communiquez aucun identifiant ou code. Signalez le message suspect.'],
      finalMessage: inspectLink ? 'Vous avez examiné l’expéditeur et l’adresse du lien, puis écarté le message sans ouvrir son lien.' : 'Vous avez vérifié l’expéditeur et écarté une demande suspecte.'
    }, milestones);
  }
  reportScenario(0, 'parcel', 'Vérifier un avis de livraison', 'Vérifiez l’expéditeur et la destination du lien de l’avis « Colis urgent », puis écartez ce message sans payer.', true);
  scenario('scam', 1, {
    title: 'Vérifier par un autre chemin',
    info: 'Ouvrez le message Votre compte bancaire sera bloqué, vérifiez son expéditeur puis ouvrez vous-même banque.exemple.fr dans le Navigateur. N’utilisez pas le lien de l’e-mail.',
    config: { suspiciousMessage: 'bank' },
    hints: ['Une adresse affichée dans un e-mail n’est pas forcément celle du vrai site.', 'Ouvrez Navigateur depuis la barre des tâches et saisissez banque.exemple.fr.']
  }, [['Vérifier le message', [open('mail'), mailOpen('bank'), mailInspect('bank')]], ['Ouvrir Navigateur', open('browser')], ['Consulter l’adresse connue', nav('bank')]]);
  const smsTraining=scenario('scam', 2, {
    title: 'Déjouer un SMS de livraison',
    info: 'Dans Messages, examinez le SMS « Votre colis attend ». Vérifiez l’expéditeur et l’adresse du lien, puis signalez cette demande de paiement sans ouvrir le lien.',
    config: { suspiciousSMS:'sms-parcel' },
    hints: ['Ouvrez Messages sur le bureau, puis le SMS du Service livraison.', 'Consultez Détails et Voir l’adresse sans ouvrir, puis utilisez Signaler.'],
    finalMessage: 'Vous avez examiné un SMS de livraison et signalé une demande suspecte sans utiliser son lien.'
  }, [['Ouvrir le SMS', [open('sms'),ev('sms:open',d=>d.id==='sms-parcel')]], ['Examiner l’expéditeur', ev('sms:inspect',d=>d.id==='sms-parcel')], ['Examiner l’adresse du lien', ev('sms:linkInspect',d=>d.id==='sms-parcel'&&!!d.url)], ['Signaler le SMS',ev('sms:report',d=>d.id==='sms-parcel')]]);
  // Either inspection may come first; both must precede the report.
  smsTraining.steps[2].test=events=>ordered(events,[open('sms'),ev('sms:open',d=>d.id==='sms-parcel'),ev('sms:linkInspect',d=>d.id==='sms-parcel'&&!!d.url)]);
  smsTraining.steps[3].test=(events,state)=>{
    const at=events.findIndex(e=>e.type==='sms:report'&&data(e).id==='sms-parcel'),before=at<0?[]:events.slice(0,at);
    return ordered(before,[open('sms'),ev('sms:open',d=>d.id==='sms-parcel'),ev('sms:inspect',d=>d.id==='sms-parcel')])&&ordered(before,[ev('sms:open',d=>d.id==='sms-parcel'),ev('sms:linkInspect',d=>d.id==='sms-parcel')])&&state?.sms?.messages?.some(m=>m.id==='sms-parcel'&&m.folder==='reported');
  };
  reportScenario(3, 'invoice', 'Examiner une facture inattendue', 'Examinez le message « Facture à régler aujourd’hui » et son lien, puis signalez-le sans ouvrir sa pièce jointe.', true);
  scenario('scam', 4, {
    title: 'Trier une demande de remboursement',
    info: 'Examinez la demande « Votre remboursement est disponible » et écartez-la sans utiliser son lien ; conservez la confirmation d’inscription dans Archives.',
    config: { suspiciousMessage:'refund', legitimateMessage:'confirmation', inspectLink:true },
    hints: [],
    finalMessage: 'Vous avez vérifié une demande de remboursement, écarté le message suspect et conservé une confirmation utile.'
  }, [['Examiner la demande', [open('mail'), mailOpen('refund'), mailInspect('refund')]], ['Examiner la destination', mailLinkInspect('refund')], ['Écarter le message suspect', mailReport('refund')], ['Conserver la confirmation', [mailOpen('confirmation'), ev('mail:archive', d => d.id === 'confirmation')]]]);
  // A final checks the result, not a single memorised click order. Either
  // message may be treated first, and sender/link inspection may be reversed.
  const fraudFinal=catalogue.scam[4];
  fraudFinal.steps[1].test=events=>ordered(events,[open('mail'),mailOpen('refund'),mailLinkInspect('refund')]);
  fraudFinal.steps[2].test=(events,state)=>{
    const reportAt=events.findIndex(event=>event.type==='mail:report'&&data(event).id==='refund');
    const before=reportAt<0?[]:events.slice(0,reportAt);
    return ordered(before,[open('mail'),mailOpen('refund'),mailInspect('refund')])&&ordered(before,[mailOpen('refund'),mailLinkInspect('refund')])&&state?.mail?.inbox?.some(message=>message.id==='refund'&&message.folder==='spam');
  };
  fraudFinal.steps[3].test=(events,state)=>ordered(events,[open('mail'),mailOpen('confirmation'),ev('mail:archive',d=>d.id==='confirmation')])&&state?.mail?.inbox?.some(message=>message.id==='confirmation'&&message.folder==='archive');

  scenario('word', 0, {
    title: 'Créer une lettre',
    info: 'Ouvrez Bloc-notes. Donnez à votre document le titre Lettre puis saisissez « Madame, Monsieur, » dans le corps du texte.',
    config: { noteTitle: 'Lettre', targetText: 'Madame, Monsieur,' },
    hints: ['Le titre et le corps du document sont deux champs distincts.', 'Saisissez les virgules après Madame et Monsieur.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Créer la lettre', ev('notes:input', d => exact(d.title, 'Lettre') && exact(d.text, 'Madame, Monsieur,'))]]);

  scenario('word', 1, {
    title: 'Mettre un titre en forme',
    info: 'Dans Bloc-notes, saisissez le titre Mon premier document. Mettez-le en gras puis centrez-le à l’aide de la barre de mise en forme.',
    config: { noteTitle: 'Mon premier document', initialText: 'Bienvenue dans cet atelier.' },
    hints: ['Saisissez d’abord le titre du document.', 'Le bouton B applique le gras ; le bouton Centrer change l’alignement.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Saisir le titre', ev('notes:input', d => exact(d.title, 'Mon premier document'))], ['Appliquer la mise en forme', ev('notes:format', d => d.bold === true && d.align === 'center')]]);

  scenario('word', 2, {
    title: 'Rédiger une liste',
    info: 'Ouvrez Bloc-notes. Saisissez Courses comme titre, activez les puces puis écrivez Pain et Lait sur deux lignes.',
    config: { noteTitle: 'Courses', targetText: 'Pain\nLait' },
    hints: ['Le bouton Liste à puces active le format de liste.', 'Utilisez Entrée entre Pain et Lait.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Activer les puces', ev('notes:format', d => d.bullets === true)], ['Saisir la liste', ev('notes:input', d => exact(d.title, 'Courses') && /^Pain\s*\n\s*Lait$/.test(String(d.text || '').replace(/^\s*[•·*-]\s*/gm, '').trim()))]]);

  scenario('word', 3, {
    title: 'Enregistrer un document',
    info: 'Ouvrez Bloc-notes, rédigez une courte lettre d’au moins dix caractères puis enregistrez-la sous Lettre.txt dans Documents.',
    config: { noteTitle: 'Lettre', saveName: 'Lettre.txt' },
    hints: ['Le bouton Enregistrer ou Ctrl+S ouvre la fenêtre d’enregistrement.', 'Saisissez Lettre.txt puis validez.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Rédiger le texte', ev('notes:input', d => String(d.text).trim().length >= 10)], ['Enregistrer Lettre.txt', saved('Lettre.txt', d => String(d.text).trim().length >= 10)]]);

  scenario('word', 4, {
    title: 'Préparer une invitation',
    info: 'Ouvrez Bloc-notes. Saisissez le titre Invitation, mettez-le en gras, rédigez un court message puis enregistrez le document sous Invitation.txt.',
    config: { noteTitle: 'Invitation', saveName: 'Invitation.txt' },
    hints: ['Le titre attendu est Invitation.', 'Le fichier doit contenir un message d’au moins dix caractères.', 'Enregistrez le document une fois le titre mis en gras.']
  }, [['Ouvrir Bloc-notes', open('notes')], ['Saisir le titre', ev('notes:input', d => exact(d.title, 'Invitation'))], ['Mettre le titre en gras', ev('notes:format', d => d.bold === true)], ['Enregistrer le document', saved('Invitation.txt', d => exact(d.title, 'Invitation') && d.bold === true && String(d.text).trim().length >= 10)]]);

  const calcSpecs = [
    { title: 'Remplir un tableau', a: '12', b: '8', formula: null, result: null },
    { title: 'Additionner deux montants', a: '12', b: '8', formula: '=B2+B3', result: 20 },
    { title: 'Calculer une différence', a: '100', b: '25', formula: '=B2-B3', result: 75 },
    { title: 'Calculer une moyenne', a: '10', b: '20', formula: '=MOYENNE(B2:B3)', result: 15 },
    { title: 'Construire un budget', a: '25', b: '15', formula: '=SOMME(B2:B3)', result: 40 }
  ];
  calcSpecs.forEach((spec, i) => {
    const last = i === 4;
    let info = 'Depuis le bureau, ouvrez Tableur. ';
    info += i === 0 || last ? `Saisissez ${spec.a} en B2 et ${spec.b} en B3. ` : `Le tableau contient ${spec.a} en B2 et ${spec.b} en B3. `;
    if (spec.formula) info += `Dans B4, saisissez ${spec.formula} puis validez avec Entrée. `;
    if (last) info += 'Enregistrez le tableau sous Budget.csv.';
    const milestones = [['Ouvrir Tableur', open('sheet')]];
    if (i === 0 || last) milestones.push(['Renseigner les montants', ev('sheet:edit')]);
    if (spec.formula) milestones.push(['Calculer le résultat', ev('sheet:calculate', d => {
      const accepted = last ? ['=SOMME(B2:B3)', '=B2+B3'] : [spec.formula];
      return accepted.includes(String(d.formula).toUpperCase().replace(/\s/g, '')) && Number(d.result) === spec.result &&
        Number(d.values && d.values.B2) === Number(spec.a) && Number(d.values && d.values.B3) === Number(spec.b);
    })]);
    if (last) milestones.push(['Enregistrer Budget.csv', ev('sheet:save', d => equals(d.name, 'Budget.csv'))]);
    const s = scenario('excel', i, {
      title: spec.title, info,
      config: { values: { B2: spec.a, B3: spec.b }, formula: spec.formula || '', prefill: i !== 0 && !last, saveName: last ? 'Budget.csv' : undefined },
      hints: ['Cliquez dans une cellule pour saisir sa valeur.', spec.formula ? 'Une formule commence par =. Validez avec Entrée.' : 'B est la colonne, 2 et 3 sont les numéros de ligne.']
    }, milestones);
    if (i === 0 || last) {
      s.steps[1].test = events => ['B2', 'B3'].every(cell => ordered(events, [open('sheet'), ev('sheet:edit', d => d.cell === cell && Number(d.value) === Number(cell === 'B2' ? spec.a : spec.b))]));
    }
  });

  const flowSpecs = [
    { title: 'Transmettre une requête', nodes: ['Ordinateur', 'Serveur', 'Imprimante'], order: [0, 1], description: 'Reliez Ordinateur à Serveur.' },
    { title: 'Enregistrer une information', nodes: ['Serveur', 'Base de données', 'Clavier'], order: [0, 1], description: 'Reliez Serveur à Base de données.' },
    { title: 'Recevoir une réponse', nodes: ['Écran', 'Serveur', 'Base de données', 'Imprimante'], order: [2, 1, 0], description: 'Reliez Base de données à Serveur, puis Serveur à Écran.' },
    { title: 'Relier plusieurs services', nodes: ['Tableau de bord', 'Base de données', 'Smartphone', 'Serveur'], order: [2, 3, 1, 0], description: 'Reliez Smartphone à Serveur, Serveur à Base de données, puis Base de données à Tableau de bord.' },
    { title: 'Construire le trajet d’un formulaire', nodes: ['Ordinateur', 'Serveur', 'Base de données', 'Réseau public'], order: [0, 1, 2], description: 'Reliez Ordinateur à Serveur, puis Serveur à Base de données. Le réseau public n’intervient pas dans ce schéma simplifié.' }
  ];
  flowSpecs.forEach((spec, i) => scenario('flow', i, {
    title: spec.title,
    info: 'Ouvrez l’application Flux de données. ' + spec.description + ' Lancez ensuite la simulation.',
    config: { nodes: spec.nodes, order: spec.order },
    hints: ['Sélectionnez d’abord la source, puis la destination pour créer une liaison.', 'Effacez une liaison inutile avant de lancer la simulation.'],
    finalMessage: 'Vous avez construit et testé le trajet des données dans ce schéma d’entraînement.'
  }, [['Ouvrir Flux de données', open('flow')], ['Construire et tester les liaisons', ev('flow:run', d => d.valid === true)]]));

  global.PC_SCENARIOS = {
    get: (lessonId, index) => catalogue[lessonId] && catalogue[lessonId][index] || null,
    list: () => Object.keys(catalogue).flatMap(key => catalogue[key]),
    normalize: normal
  };
})(window);
