/* Local network editor for the training desktop. No network requests are made. */
(function () {
  'use strict';
  let instanceNumber = 0;
  const clean = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const edgeKey = edge => Number(edge.from) + ':' + Number(edge.to);
  const cloneLinks = links => links.map(({from, to}) => ({from, to}));

  // Drawing order is irrelevant; direction, missing links and extra links matter.
  function validateGraph(nodes, order, links) {
    const expected = order.slice(0, -1).map((from, i) => ({from, to: order[i + 1]}));
    const expectedKeys = new Set(expected.map(edgeKey));
    const actualKeys = new Set(links.map(edgeKey));
    const invalid = links.find(edge => !expectedKeys.has(edgeKey(edge)));
    const missing = expected.find(edge => !actualKeys.has(edgeKey(edge)));
    if (!links.length) return {valid:false, message:'Aucune liaison ne transmet les données. Reliez une sortie à une entrée, puis relancez le test.'};
    if (invalid) return {valid:false, message:'La liaison ' + nodes[invalid.from] + ' → ' + nodes[invalid.to] + ' ne correspond pas au trajet demandé. Supprimez-la ou changez son sens.'};
    if (missing) return {valid:false, message:'Le trajet est incomplet : il manque la liaison ' + nodes[missing.from] + ' → ' + nodes[missing.to] + '.'};
    if (actualKeys.size !== links.length || links.length !== expected.length) return {valid:false, message:'Une liaison est répétée. Conservez uniquement les connexions utiles au trajet.'};
    return {valid:true, message:'Transmission réussie. Les données suivent le trajet demandé, de ' + nodes[order[0]] + ' à ' + nodes[order[order.length - 1]] + '.'};
  }

  PC.register('flow', {
    title: 'Flux de données', icon: 'node-tree', validateGraph,
    mount(ctx) {
      const config = ctx.desk.scenario.config || {};
      const assessment = ctx.desk.assessment === true;
      const nodes = Array.isArray(config.nodes) && config.nodes.length >= 2 ? config.nodes.map(String) : ['Ordinateur', 'Serveur', 'Base de données'];
      const order = Array.isArray(config.order) && config.order.length >= 2 ? config.order.slice() : [0, 1, 2].filter(i => i < nodes.length);
      const signature = JSON.stringify([nodes, order]);
      const store = ctx.desk.state.flow || (ctx.desk.state.flow = {});
      const E = ctx.escape, I = ctx.icon;
      const prefix = 'pc-flow-' + (++instanceNumber);
      let selectedSource = null, selectedLink = null, disposed = false, dragCleanup = null;
      if (store.signature !== signature) Object.assign(store, {signature, links:[], positions:[], log:[], lastRun:null});
      store.links = Array.isArray(store.links) ? store.links : [];
      store.log = Array.isArray(store.log) ? store.log : [];

      function initialPositions() {
        if (nodes.length === 2) return [{x:.07,y:.38},{x:.93,y:.38}];
        if (nodes.length === 3) return [{x:.04,y:.14},{x:.96,y:.14},{x:.5,y:.89}];
        return nodes.map((_, i) => ({x:i % 2 ? .96 : .04, y:.08 + Math.floor(i / 2) * .81 / Math.max(1, Math.ceil(nodes.length / 2) - 1)}));
      }
      if (!Array.isArray(store.positions) || store.positions.length !== nodes.length) store.positions = initialPositions();

      function appearance(name) {
        const value = clean(name);
        if (/base/.test(value)) return ['inbox-line', 'Stockage', 'sage'];
        if (/serveur/.test(value)) return ['hard-drive-3-line', 'Service', 'blue'];
        if (/imprimante/.test(value)) return ['printer-line', 'Périphérique', 'gray'];
        if (/clavier/.test(value)) return ['keyboard-line', 'Périphérique', 'gray'];
        if (/reseau/.test(value)) return ['global-line', 'Réseau', 'gray'];
        if (/tableau/.test(value)) return ['table-line', 'Application', 'purple'];
        return ['computer-line', /smartphone/.test(value) ? 'Appareil mobile' : 'Appareil', 'purple'];
      }

      ctx.root.innerHTML = `<section class="pc-flow-app">
        <div class="pc-flow-menubar"><strong>${I('node-tree')}Schéma de réseau</strong><span>atelier-reseau.flow</span><small>Local</small></div>
        <div class="pc-flow-toolbar" role="toolbar" aria-label="Commandes du schéma">
          <button type="button" data-flow-run class="pc-flow-primary">${I('send-plane-2-line')}<span>Exécuter</span></button>
          <button type="button" data-flow-clear>${I('delete-bin-line')}<span>Effacer</span></button>
          <span class="pc-flow-toolbar-space"></span>
          <button type="button" data-flow-arrange title="Réorganiser les éléments">${I('drag-move-line')}<span>Réorganiser</span></button>
          <button type="button" data-flow-panel class="pc-flow-panel-toggle" aria-expanded="false" aria-controls="${prefix}-inspector" title="Afficher les liaisons">${I('node-tree')}<span>Liaisons</span></button>
        </div>
        <div class="pc-flow-workbench">
          <section class="pc-flow-stage" aria-label="Éditeur du réseau">
            <div class="pc-flow-canvas-header"><span>Plan de travail</span><span data-flow-count></span></div>
            <div class="pc-flow-viewport">
              <div class="pc-flow-board" tabindex="0" role="group" aria-label="Schéma de flux" aria-describedby="${prefix}-help">
                <svg class="pc-flow-lines" aria-hidden="true"></svg>
                ${nodes.map((name, index) => {
                  const [icon, caption, tone] = appearance(name);
                  return `<div class="pc-flow-node tone-${tone}" data-flow-node="${index}">
                    <button type="button" class="pc-flow-node-handle" data-flow-handle="${index}" aria-label="Déplacer ${E(name)}" title="${assessment?'Déplacer '+E(name):'Déplacer avec la souris ou les flèches du clavier'}">
                      <span class="pc-flow-node-icon">${I(icon)}</span><span><strong>${E(name)}</strong><small>${caption}</small></span><span class="pc-flow-grip">${I('drag-move-line')}</span>
                    </button>
                    <div class="pc-flow-node-labels"><span>Entrée</span><span>Sortie</span></div>
                    <button type="button" class="pc-flow-port pc-flow-port-in" data-flow-input="${index}" aria-label="Entrée de ${E(name)}" title="Entrée de ${E(name)}"><span></span></button>
                    <button type="button" class="pc-flow-port pc-flow-port-out" data-flow-output="${index}" aria-label="Sortie de ${E(name)}" title="Sortie de ${E(name)}" aria-pressed="false"><span></span></button>
                  </div>`;
                }).join('')}
              </div>
            </div>
            <p class="pc-flow-canvas-help" id="${prefix}-help" aria-live="polite"></p>
          </section>
          <aside class="pc-flow-inspector" id="${prefix}-inspector" aria-label="Liaisons et journal">
            <div class="pc-flow-inspector-head"><h2>Liaisons</h2><span data-flow-link-count>0</span></div>
            <div class="pc-flow-link-list" role="list"></div>
            <section class="pc-flow-log-panel" aria-label="Journal d’exécution"><h2>Journal</h2><ol class="pc-flow-log" role="log" aria-live="polite"></ol></section>
          </aside>
        </div>
        <footer class="pc-flow-status"><span class="pc-flow-status-message" role="status"></span><span>Simulation locale</span></footer>
      </section>`;

      const q = selector => ctx.root.querySelector(selector);
      const qa = selector => Array.from(ctx.root.querySelectorAll(selector));
      const app = q('.pc-flow-app'), board = q('.pc-flow-board');
      const nodeElements = qa('[data-flow-node]');
      const arrow = (name, color) => `<marker id="${prefix}-${name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9 z" fill="${color}"/></marker>`;
      const clamp = (value, max = 1) => Math.max(0, Math.min(max, value));

      function log(message, kind = 'info') {
        store.log.push({message, kind});
        if (store.log.length > 6) store.log.shift();
      }
      function invalidate() { store.lastRun = null; }
      function metrics(element) {
        return {width:Math.max(1, board.clientWidth - element.offsetWidth - 48),height:Math.max(1, board.clientHeight - element.offsetHeight - 40)};
      }
      function positionNodes() {
        nodeElements.forEach((element, index) => {
          const size = metrics(element), position = store.positions[index];
          element.style.left = 24 + clamp(position.x) * size.width + 'px';
          element.style.top = 20 + clamp(position.y) * size.height + 'px';
        });
        drawLinks();
      }
      function roundedPath(points) {
        let path = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length - 1; i++) {
          const previous = points[i - 1], corner = points[i], next = points[i + 1];
          const incoming = Math.hypot(corner.x - previous.x, corner.y - previous.y);
          const outgoing = Math.hypot(next.x - corner.x, next.y - corner.y);
          const radius = Math.min(10, incoming / 2, outgoing / 2);
          if (!incoming || !outgoing) continue;
          const before = {x:corner.x - (corner.x - previous.x) * radius / incoming,y:corner.y - (corner.y - previous.y) * radius / incoming};
          const after = {x:corner.x + (next.x - corner.x) * radius / outgoing,y:corner.y + (next.y - corner.y) * radius / outgoing};
          path += ` L ${before.x} ${before.y} Q ${corner.x} ${corner.y} ${after.x} ${after.y}`;
        }
        const last = points[points.length - 1];
        return path + ` L ${last.x} ${last.y}`;
      }
      function drawLinks() {
        if (disposed) return;
        const svg = q('.pc-flow-lines'), bounds = board.getBoundingClientRect();
        svg.setAttribute('viewBox', `0 0 ${board.clientWidth} ${board.clientHeight}`);
        svg.innerHTML = '<defs>' + arrow('arrow', '#7b8fa7') + arrow('selected', '#356fc3') + arrow('valid', '#458777') + '</defs>' + store.links.map(edge => {
          const from = q(`[data-flow-output="${edge.from}"]`).getBoundingClientRect();
          const to = q(`[data-flow-input="${edge.to}"]`).getBoundingClientRect();
          const sx = from.left + from.width / 2 - bounds.left, sy = from.top + from.height / 2 - bounds.top;
          const tx = to.left + to.width / 2 - bounds.left, ty = to.top + to.height / 2 - bounds.top;
          let path;
          if (tx > sx + 30) {
            const bend = Math.max(35, (tx - sx) * .45);
            path = `M ${sx} ${sy} C ${sx + bend} ${sy}, ${tx - bend} ${ty}, ${tx} ${ty}`;
          } else {
            // Return paths leave the output on the right, then go around the cards.
            const right = Math.min(board.clientWidth - 8, sx + 28), left = Math.max(8, tx - 28);
            const middle = Math.abs(ty - sy) > 90 ? (sy + ty) / 2 : Math.max(sy, ty) + 83 < board.clientHeight - 8 ? Math.max(sy, ty) + 83 : Math.min(sy, ty) - 83;
            path = roundedPath([{x:sx,y:sy},{x:right,y:sy},{x:right,y:middle},{x:left,y:middle},{x:left,y:ty},{x:tx,y:ty}]);
          }
          const key = edgeKey(edge), selected = key === selectedLink, valid = store.lastRun?.valid === true;
          return `<path class="pc-flow-line ${selected ? 'is-selected' : ''} ${valid ? 'is-valid' : ''}" d="${path}" marker-end="url(#${prefix}-${selected ? 'selected' : valid ? 'valid' : 'arrow'})"/><path class="pc-flow-line-hit" data-flow-link="${key}" d="${path}"/>`;
        }).join('');
        qa('[data-flow-link]').forEach(path => path.addEventListener('click', () => {selectedLink = path.dataset.flowLink;selectedSource = null;render();board.focus({preventScroll:true});}));
      }
      function render() {
        if (disposed) return;
        const connected = store.links.length;
        q('[data-flow-count]').textContent = nodes.length + ' éléments · ' + connected + ' liaison' + (connected > 1 ? 's' : '');
        q('[data-flow-link-count]').textContent = connected;
        q('[data-flow-clear]').disabled = !connected;
        q('.pc-flow-canvas-help').textContent = assessment ? (selectedSource !== null ? 'Sortie de ' + nodes[selectedSource] + ' sélectionnée.' : selectedLink ? 'Liaison sélectionnée.' : 'Schéma de réseau') : selectedSource !== null ? 'Sortie de ' + nodes[selectedSource] + ' sélectionnée. Cliquez sur l’entrée de la destination.' : selectedLink ? 'Liaison sélectionnée. Utilisez Suppr ou son bouton de suppression.' : 'Reliez une sortie à une entrée. Déplacez les éléments pour organiser votre schéma.';
        qa('[data-flow-output]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.flowOutput) === selectedSource)));
        nodeElements.forEach((element, index) => element.classList.toggle('is-source', index === selectedSource));
        app.classList.toggle('has-source', selectedSource !== null);
        q('.pc-flow-link-list').innerHTML = connected ? store.links.map(edge => {
          const key = edgeKey(edge), description = nodes[edge.from] + ' vers ' + nodes[edge.to];
          return `<div class="pc-flow-link-row ${key === selectedLink ? 'is-selected' : ''}" role="listitem"><button type="button" class="pc-flow-link-name" data-select-link="${key}" aria-label="Sélectionner la liaison ${E(description)}"><span>${E(nodes[edge.from])}</span><small>${I('arrow-right-line')}${E(nodes[edge.to])}</small></button><button type="button" class="pc-flow-delete-link" data-delete-link="${key}" aria-label="Supprimer la liaison ${E(description)}" title="Supprimer cette liaison">${I('close-line')}</button></div>`;
        }).join('') : `<div class="pc-flow-no-links">${I('node-tree')}<p>Aucune liaison</p><span>Les connexions de votre schéma apparaîtront ici.</span></div>`;
        qa('[data-select-link]').forEach(button => button.addEventListener('click', () => {selectedLink = button.dataset.selectLink;selectedSource = null;render();board.focus({preventScroll:true});}));
        qa('[data-delete-link]').forEach(button => button.addEventListener('click', () => {removeLink(button.dataset.deleteLink);q('[data-flow-run]').focus({preventScroll:true});}));
        q('.pc-flow-log').innerHTML = store.log.length ? store.log.map(entry => `<li class="is-${entry.kind}"><i aria-hidden="true"></i><span>${E(entry.message)}</span></li>`).join('') : '<li class="is-neutral"><i aria-hidden="true"></i><span>Prêt à tester votre schéma.</span></li>';
        const status = q('.pc-flow-status-message');
        status.className = 'pc-flow-status-message' + (store.lastRun ? store.lastRun.valid ? ' is-valid' : ' is-error' : '');
        status.textContent = store.lastRun ? store.lastRun.valid ? 'Transmission réussie' : 'Trajet à corriger' : connected ? 'Modifications à tester' : 'Prêt';
        drawLinks();
      }
      function connect(to) {
        if (selectedSource === null) return ctx.toast(assessment?'Aucune sortie sélectionnée.':'Choisissez d’abord la sortie de l’élément qui envoie les données.');
        const from = selectedSource;
        if (from === to) return ctx.toast(assessment?'Une liaison doit relier deux éléments différents.':'Une liaison relie deux éléments différents. Choisissez l’entrée d’un autre élément.', 'error');
        if (store.links.some(edge => edge.from === from && edge.to === to)) return ctx.toast(assessment?'Cette liaison existe déjà.':'Cette liaison existe déjà. Choisissez une autre destination ou appuyez sur Échap.');
        store.links.push({from, to});selectedSource = null;selectedLink = from + ':' + to;invalidate();
        log(nodes[from] + ' → ' + nodes[to]);render();
        ctx.emit('flow:connect', {from, to, source:nodes[from], destination:nodes[to], links:cloneLinks(store.links)});
      }
      function removeLink(key) {
        const edge = store.links.find(item => edgeKey(item) === key);
        if (!edge) return;
        store.links = store.links.filter(item => edgeKey(item) !== key);selectedLink = null;invalidate();
        log('Liaison supprimée : ' + nodes[edge.from] + ' → ' + nodes[edge.to]);render();
        ctx.emit('flow:remove', {from:edge.from, to:edge.to, links:cloneLinks(store.links)});
      }
      function run() {
        selectedSource = null;selectedLink = null;
        const validation = validateGraph(nodes, order, store.links);
        const result = assessment && !validation.valid ? {valid:false, message:'Le trajet ne correspond pas encore à la mission.'} : validation;
        store.lastRun = {...result};log(result.message, result.valid ? 'success' : 'error');render();
        ctx.toast(result.message, result.valid ? 'success' : 'error');
        ctx.emit('flow:run', {valid:result.valid, links:cloneLinks(store.links)});
      }
      function clear() {
        store.links = [];selectedSource = null;selectedLink = null;invalidate();log('Toutes les liaisons ont été effacées.');render();
        ctx.emit('flow:clear', {links:[]});
      }
      function moveNode(index, position) {
        store.positions[index] = {x:clamp(position.x),y:clamp(position.y)};positionNodes();
      }
      function startDrag(event, index) {
        if (event.button !== 0) return;
        event.preventDefault();
        const handle = event.currentTarget, origin = {...store.positions[index]}, size = metrics(nodeElements[index]);
        const x = event.clientX, y = event.clientY;
        handle.focus({preventScroll:true});handle.setPointerCapture(event.pointerId);nodeElements[index].classList.add('is-dragging');
        const onMove = next => moveNode(index, {x:origin.x + (next.clientX - x) / size.width, y:origin.y + (next.clientY - y) / size.height});
        const finish = () => {handle.removeEventListener('pointermove', onMove);handle.removeEventListener('pointerup', finish);handle.removeEventListener('pointercancel', finish);nodeElements[index].classList.remove('is-dragging');dragCleanup = null;};
        dragCleanup?.();dragCleanup = finish;
        handle.addEventListener('pointermove', onMove);handle.addEventListener('pointerup', finish);handle.addEventListener('pointercancel', finish);
      }

      qa('[data-flow-output]').forEach(button => button.addEventListener('click', () => {selectedSource = Number(button.dataset.flowOutput);selectedLink = null;render();}));
      qa('[data-flow-input]').forEach(button => button.addEventListener('click', () => connect(Number(button.dataset.flowInput))));
      qa('[data-flow-handle]').forEach(handle => {
        const index = Number(handle.dataset.flowHandle);
        handle.addEventListener('pointerdown', event => startDrag(event, index));
        handle.addEventListener('keydown', event => {
          if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
          event.preventDefault();const step = event.shiftKey ? .02 : .07, position = {...store.positions[index]};
          if (event.key === 'ArrowLeft') position.x -= step;if (event.key === 'ArrowRight') position.x += step;
          if (event.key === 'ArrowUp') position.y -= step;if (event.key === 'ArrowDown') position.y += step;
          moveNode(index, position);
        });
      });
      board.addEventListener('keydown', event => {if ((event.key === 'Delete' || event.key === 'Backspace') && selectedLink) {event.preventDefault();removeLink(selectedLink);}});
      app.addEventListener('keydown', event => {if (event.key === 'Escape') {selectedSource = null;selectedLink = null;app.classList.remove('is-panel-open');q('[data-flow-panel]').setAttribute('aria-expanded', 'false');render();}});
      q('[data-flow-run]').addEventListener('click', run);
      q('[data-flow-clear]').addEventListener('click', clear);
      q('[data-flow-arrange]').addEventListener('click', () => {store.positions = initialPositions();positionNodes();ctx.toast('Les éléments ont été réorganisés.');});
      q('[data-flow-panel]').addEventListener('click', () => {const visible = app.classList.toggle('is-panel-open');q('[data-flow-panel]').setAttribute('aria-expanded', String(visible));});
      const resizeObserver = new ResizeObserver(() => {app.classList.toggle('is-compact', ctx.root.clientWidth < 680);positionNodes();});
      resizeObserver.observe(ctx.root);resizeObserver.observe(board);
      render();positionNodes();
      return {update(){positionNodes();render();},destroy(){disposed = true;dragCleanup?.();resizeObserver.disconnect();}};
    }
  });
})();
