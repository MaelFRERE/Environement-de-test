/* La Ressource IT — one local, animated mascot. No sound or action is triggered here. */
(() => {
  'use strict';
  let activeInstance = null, instanceNumber = 0;
  const states = new Set(['idle', 'speaking', 'happy', 'attention']);
  const body = 'assets/guide/mascot-body.webp';
  const fallback = 'assets/guide/guide-ressource.webp';

  function markup() {
    const id='mascot-layers-'+(++instanceNumber);
    const left='M216 784 Q251 756 302 742 L326 786 L356 824 Q412 829 416 883 Q423 929 383 952 Q341 964 315 935 L296 893 Q222 871 214 831Z';
    const right='M846 753 L866 744 L916 725 L945 703 L943 656 L973 621 L1006 586 L1041 583 L1056 607 L1041 650 L1092 636 L1146 643 L1170 666 L1146 712 L1092 741 L1022 758 L968 738 L913 779 L839 800Z';
    return `<div class="pc-mascot" data-mascot-state="idle" aria-hidden="true">
      <div class="pc-mascot-reaction"><div class="pc-mascot-sprite">
        <img class="pc-mascot-body pc-mascot-fallback-source" src="${body}" alt="" width="1254" height="1254" decoding="async" draggable="false">
        <svg class="pc-mascot-layers" viewBox="0 0 1254 1254" focusable="false" aria-hidden="true">
          <defs>
            <mask id="${id}-body" maskUnits="userSpaceOnUse"><rect width="1254" height="1254" fill="white"/><path d="${left}" fill="black"/><path d="${right}" fill="black"/></mask>
            <clipPath id="${id}-left"><path d="${left}"/></clipPath>
            <clipPath id="${id}-right"><path d="${right}"/></clipPath>
            <linearGradient id="${id}-repair" x1="0" x2="1"><stop stop-color="#eea04d"/><stop offset="1" stop-color="#e79645"/></linearGradient>
          </defs>
          <image href="${body}" width="1254" height="1254" mask="url(#${id}-body)"/>
          <path d="M323 794 Q345 845 414 900 L427 920 Q380 907 349 867Z" fill="url(#${id}-repair)"/>
          <g class="pc-mascot-arm pc-mascot-arm-left"><image href="${body}" width="1254" height="1254" clip-path="url(#${id}-left)"/></g>
          <g class="pc-mascot-arm pc-mascot-arm-right"><image href="${body}" width="1254" height="1254" clip-path="url(#${id}-right)"/></g>
        </svg>
        <svg class="pc-mascot-face" viewBox="0 0 1254 1254" focusable="false" aria-hidden="true">
          <g class="pc-mascot-brows" fill="#382a20">
            <path class="pc-mascot-brow-left" d="M351 617 C356 587 384 561 410 557 C421 555 427 563 421 569 C391 575 366 594 351 617Z"/>
            <path class="pc-mascot-brow-right" d="M489 550 C493 529 511 520 528 526 C543 530 554 542 559 558 C537 541 514 535 489 550Z"/>
          </g>
          <g class="pc-mascot-eyes-open">
            <g class="pc-mascot-eye pc-mascot-eye-left">
              <path d="M390 648 C392 628 403 616 416 621" fill="none" stroke="#382a20" stroke-width="5" stroke-linecap="round"/>
              <ellipse cx="424" cy="655" rx="20" ry="34" transform="rotate(-12 424 655)" fill="#35291f" stroke="#2c231d" stroke-width="2"/>
              <ellipse cx="427" cy="639" rx="6" ry="7" transform="rotate(-12 427 639)" fill="#fff9ee"/>
            </g>
            <g class="pc-mascot-eye pc-mascot-eye-right">
              <path d="M515 612 C521 598 530 594 540 599" fill="none" stroke="#382a20" stroke-width="5" stroke-linecap="round"/>
              <ellipse cx="543" cy="630" rx="19" ry="32" transform="rotate(-13 543 630)" fill="#35291f" stroke="#2c231d" stroke-width="2"/>
              <ellipse cx="545" cy="613" rx="6" ry="7" transform="rotate(-13 545 613)" fill="#fff9ee"/>
            </g>
          </g>
          <g class="pc-mascot-eyes-closed" fill="none" stroke="#382a20" stroke-width="7" stroke-linecap="round">
            <path d="M402 657 Q421 646 442 653"/>
            <path d="M524 630 Q543 619 562 625"/>
          </g>
          <g class="pc-mascot-cheeks" fill="none" stroke="#a86732" stroke-width="3.6" stroke-linecap="round" opacity=".65">
            <path d="M350 704 Q371 692 388 698 M358 712 Q375 702 391 703"/>
            <path d="M575 667 Q586 659 598 663 M578 673 Q590 667 600 669"/>
          </g>
          <g class="pc-mascot-mouth-rest">
            <path d="M448 732 Q513 755 570 701 Q558 740 516 749 Q479 756 448 739Z" fill="#37291f"/>
            <path d="M455 729 Q448 727 447 741 M564 699 Q573 697 577 705" fill="none" stroke="#37291f" stroke-width="5" stroke-linecap="round"/>
          </g>
          <g class="pc-mascot-mouth-talk">
            <path d="M451 730 Q516 752 568 706 Q569 745 532 766 Q490 783 451 730Z" fill="#4a2721" stroke="#35251d" stroke-width="5" stroke-linejoin="round"/>
            <path d="M459 736 Q517 753 563 717 L557 728 Q513 757 468 746Z" fill="#fff1d9"/>
            <path d="M497 761 Q517 746 541 756 Q520 770 505 765Z" fill="#c57557"/>
          </g>
          <g class="pc-mascot-mouth-happy">
            <path d="M447 730 Q514 759 573 697 Q574 745 530 769 Q486 785 447 730Z" fill="#4a2721" stroke="#35251d" stroke-width="5" stroke-linejoin="round"/>
            <path d="M455 737 Q518 758 566 711 L559 727 Q513 760 467 748Z" fill="#fff4df"/>
            <path d="M494 763 Q518 750 542 757 Q517 775 501 768Z" fill="#cb7c5b"/>
          </g>
        </svg>
      </div></div>
    </div>`;
  }

  class Mascot {
    constructor(host) {
      this.host = host; this.destroyed = false; this.state = 'idle'; this.intersecting = true;
      this.blinkTimer = null; this.unblinkTimer = null; this.reactionTimer = null;
      host.innerHTML = markup();
      this.element = host.querySelector('.pc-mascot');
      this.media = matchMedia('(prefers-reduced-motion: reduce)');
      this.onPreference = () => this.syncMotion();
      this.onVisibility = () => this.syncMotion();
      this.media.addEventListener?.('change', this.onPreference);
      document.addEventListener('visibilitychange', this.onVisibility);
      this.classObserver = new MutationObserver(this.onPreference);
      this.classObserver.observe(document.body, {attributes:true, attributeFilter:['class']});
      if ('IntersectionObserver' in window) {
        this.observer = new IntersectionObserver(entries => {
          this.intersecting = entries[0]?.isIntersecting !== false; this.syncMotion();
        });
        this.observer.observe(this.element);
      }
      const image = host.querySelector('.pc-mascot-body');
      image.onerror = () => {
        if (this.destroyed || this.element.classList.contains('has-static-fallback')) return;
        this.element.classList.add('has-static-fallback'); image.src = fallback;
        this.syncMotion();
      };
      this.syncMotion(); this.react('greeting', 1100);
    }
    get reduced() { return this.media.matches || document.body.classList.contains('no-motion'); }
    get moving() { return !this.destroyed && !this.reduced && this.intersecting && !document.hidden && !this.element.classList.contains('has-static-fallback'); }
    syncMotion() {
      if (this.destroyed) return;
      this.element.classList.toggle('is-still', this.reduced);
      this.element.classList.toggle('is-offscreen', !this.intersecting || document.hidden);
      if (!this.moving) { this.clearBlink(); this.clearReaction(); return; }
      if (this.blinkTimer === null && this.unblinkTimer === null) this.planBlink();
    }
    planBlink(delay) {
      if (!this.moving) return;
      this.blinkTimer = setTimeout(() => {
        this.blinkTimer = null;
        if (!this.element.isConnected) { this.destroy(); return; }
        if (!this.moving) return;
        this.element.classList.add('is-blinking');
        this.unblinkTimer = setTimeout(() => {
          this.unblinkTimer = null;
          if (this.destroyed) return;
          this.element.classList.remove('is-blinking');
          this.planBlink(Math.random() < .13 ? 280 : undefined);
        }, 145);
      }, delay ?? 3300 + Math.random() * 2900);
    }
    clearBlink() {
      clearTimeout(this.blinkTimer); clearTimeout(this.unblinkTimer);
      this.blinkTimer = this.unblinkTimer = null;
      this.element?.classList.remove('is-blinking');
    }
    react(name, duration) {
      this.clearReaction();
      if (!this.moving) return;
      this.element.dataset.reaction = name;
      this.reactionTimer = setTimeout(() => { this.reactionTimer = null; if (!this.destroyed) delete this.element.dataset.reaction; }, duration);
    }
    clearReaction() {
      clearTimeout(this.reactionTimer); this.reactionTimer = null;
      if (this.element) delete this.element.dataset.reaction;
    }
    setState(state) {
      if (this.destroyed || !states.has(state)) return;
      const changed = state !== this.state;
      this.state = state; this.element.dataset.mascotState = state;
      if (changed && state === 'happy') this.react('happy', 1050);
      if (changed && state === 'attention') this.react('attention', 850);
      this.syncMotion();
    }
    destroy() {
      if (this.destroyed) return;
      this.destroyed = true; this.clearBlink(); this.clearReaction();
      this.observer?.disconnect(); this.classObserver.disconnect();
      this.media.removeEventListener?.('change', this.onPreference);
      document.removeEventListener('visibilitychange', this.onVisibility);
      this.element.querySelector('img').onerror = null;
      this.element.remove();
      if (activeInstance === this) activeInstance = null;
    }
  }
  window.PC_MASCOT = {
    create(host) {
      if (!(host instanceof Element)) throw new TypeError('PC_MASCOT.create attend un élément hôte.');
      activeInstance?.destroy();
      activeInstance = new Mascot(host);
      return activeInstance;
    },
    body
  };
})();
