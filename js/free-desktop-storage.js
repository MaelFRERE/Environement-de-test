/* The free desktop has its own file cabinet. Exercise files never enter it. */
(() => {
  'use strict';
  const KEY = 'lritAcademieFreeDesktopV1';
  const kinds = new Set(['text', 'pdf', 'image', 'folder']);
  const roots = new Set(['desktop', 'documents', 'downloads', 'pictures', 'music', 'videos', 'trash']);
  const text = (value, limit) => typeof value === 'string' && value.length <= limit;
  function cleanFiles(files) {
    if (!Array.isArray(files) || files.length > 1500) throw new Error('invalid-files');
    const ids = new Set();
    const clean = files.map(file => {
      if (!file || !text(file.id, 160) || !file.id || ids.has(file.id) || roots.has(file.id) || !text(file.name, 160) || !file.name || !kinds.has(file.kind) || !text(file.parent, 160)) throw new Error('invalid-file');
      ids.add(file.id);
      const result = {id:file.id, name:file.name, kind:file.kind, parent:file.parent};
      for (const key of ['content', 'title']) {
        if (file[key] == null) continue;
        if (!text(file[key], key === 'content' ? 500000 : 5000)) throw new Error('file-too-large');
        result[key] = file[key];
      }
      if (text(file.previousParent, 160)) result.previousParent = file.previousParent;
      if (typeof file.bold === 'boolean') result.bold = file.bold;
      if (typeof file.bullets === 'boolean') result.bullets = file.bullets;
      if (['left', 'center', 'right'].includes(file.align)) result.align = file.align;
      return result;
    });
    // Keep the cabinet navigable even after a manually damaged local save.
    const folders = new Map(clean.filter(file => file.kind === 'folder').map(file => [file.id, file]));
    for (const file of clean) {
      if (!roots.has(file.parent) && !folders.has(file.parent)) throw new Error('missing-folder');
      const seen = new Set([file.id]);
      let parent = file.parent;
      while (!roots.has(parent)) {
        if (seen.has(parent) || !folders.has(parent)) throw new Error('cyclic-folder');
        seen.add(parent); parent = folders.get(parent).parent;
      }
    }
    return clean;
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return {files:null, savedAt:null, error:null};
      if (raw.length > 4000000) throw new Error('save-too-large');
      const data = JSON.parse(raw);
      if (data.version !== 1) throw new Error('unsupported-version');
      return {files:cleanFiles(data.files), savedAt:data.savedAt || null, error:null};
    } catch (_) {
      return {files:null, savedAt:null, error:'Les fichiers conservés ne sont pas accessibles. Le bureau initial est affiché ; leur sauvegarde précédente reste intacte.'};
    }
  }
  function save(desk) {
    if (!desk?.options?.free) return {ok:false, error:'Cet espace n’est pas le bureau libre.'};
    try {
      const savedAt = new Date().toISOString();
      const payload = JSON.stringify({version:1, savedAt, files:cleanFiles(desk.files)});
      if (payload.length > 4000000) throw new Error('save-too-large');
      localStorage.setItem(KEY, payload);
      return {ok:true, savedAt};
    } catch (_) {
      return {ok:false, error:'La conservation automatique est indisponible ou l’espace de stockage est plein. Gardez ce bureau ouvert pour conserver vos fichiers pendant cette visite.'};
    }
  }
  window.PC_FREE_STORAGE = Object.freeze({load, save, cleanFiles, key:KEY});
})();
