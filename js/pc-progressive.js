/* Commands grow with a learning theme, never with the answer to a step.
 * No command is filtered in an assessment, placement test or free desktop.
 */
(() => {
  'use strict';
  const full = new Set(['word','excel','flow','scam','free']);
  function level(options = {}, scenario = {}) {
    if (options.assessment || options.placement || options.free || options.progressive === false || Number(scenario.index) === 4) return 'complete';
    const lesson = scenario.lessonId || String(scenario.id || '').split(':')[0];
    const index = Number(scenario.index) || 0;
    if (full.has(lesson)) return 'complete';
    if (lesson === 'computer' || lesson === 'keyboard' || (lesson === 'mouse' && index < 2) || (lesson === 'internet' && index === 0)) return 'essential';
    return 'everyday';
  }
  window.PC_PROGRESSIVE = Object.freeze({
    level,
    attach(desk) {
      const current = level(desk.options, desk.scenario);
      desk.surface.dataset.commandLevel = current;
      desk.surface.dataset.commandLabel = {essential:'Commandes essentielles',everyday:'Commandes du quotidien',complete:'Toutes les commandes'}[current];
      return {level:current,destroy(){delete desk.surface.dataset.commandLevel;delete desk.surface.dataset.commandLabel;}};
    }
  });
})();
