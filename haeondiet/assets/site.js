(() => {
  'use strict';
  const menu = document.querySelector('.mobile-menu');
  if (menu) {
    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => { menu.open = false; });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', event => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', event => {
      if (event.matches) menu.open = false;
    });
  }

  const journeyControls = document.querySelector('.journey-controls');
  const journeyPanels = [...document.querySelectorAll('.journey-panel')];
  if (journeyControls && journeyPanels.length) {
    const buttons = [...journeyControls.querySelectorAll('button')];
    function selectJourney(index) {
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      journeyPanels.forEach((panel, i) => {
        panel.hidden = i !== index;
        panel.classList.toggle('journey-active', i === index);
      });
    }
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => selectJourney(index));
      button.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
        if (event.key === 'ArrowLeft') next = (index + buttons.length - 1) % buttons.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = buttons.length - 1;
        if (next !== undefined) {
          event.preventDefault();
          selectJourney(next);
          buttons[next].focus();
        }
      });
    });
    selectJourney(0);
    journeyControls.hidden = false;
  }

  const filters = document.querySelector('.faq-filters');
  const questions = [...document.querySelectorAll('.faq-list details[data-category]')];
  if (filters && questions.length) {
    filters.querySelectorAll('button').forEach(button => {
      button.addEventListener('click', () => {
        filters.querySelectorAll('button').forEach(item => {
          item.setAttribute('aria-pressed', String(item === button));
        });
        let visibleCount = 0;
        questions.forEach(question => {
          const show = button.dataset.filter === 'all' || question.dataset.category === button.dataset.filter;
          question.hidden = !show;
          if (!show) question.open = false;
          if (show) visibleCount += 1;
        });
        document.querySelector('#faq-status').textContent = `${button.textContent} 질문 ${visibleCount}개`;
      });
    });
    filters.hidden = false;
  }

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // All content stays visible without JavaScript; motion is decorative and runs once.
  const blocks = document.querySelectorAll('.motion-block, .brand-story-copy, .audience-grid article, .core-program, .taking-grid article');
  let observer;
  function finishMotion() {
    observer?.disconnect();
    blocks.forEach(block => block.classList.add('is-visible'));
  }
  if ('IntersectionObserver' in window && !motion.matches) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    blocks.forEach(block => {
      if (!block.classList.contains('motion-block')) block.classList.add('reveal');
      observer.observe(block);
    });
  } else {
    finishMotion();
  }
  motion.addEventListener('change', event => {
    if (event.matches) finishMotion();
  });
})();
