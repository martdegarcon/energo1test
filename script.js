const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

toggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Закрыть' : 'Меню';
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
    if (toggle) toggle.textContent = 'Меню';
  });
});

document.querySelector('#contact-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const body = [
    `Имя: ${data.get('name') || ''}`,
    `Компания: ${data.get('company') || ''}`,
    `Почта: ${data.get('email') || ''}`,
    `Телефон: ${data.get('phone') || ''}`,
    '',
    'Задача:',
    data.get('details') || ''
  ].join('\n');
  window.location.href = `mailto:info@energo-1.ru?subject=${encodeURIComponent('Запрос ТКП с сайта')}&body=${encodeURIComponent(body)}`;
});

const slider = document.querySelector('.hero-slider');
const sliderImages = slider ? [...slider.querySelectorAll('.slider-image')] : [];
const sliderVoltage = slider?.querySelector('[data-slider-voltage]');
const sliderModel = slider?.querySelector('[data-slider-model]');
const sliderType = slider?.querySelector('[data-slider-type]');
const sliderCount = slider?.querySelector('[data-slider-count]');
const sliderProgress = slider?.querySelector('.slider-status i');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let sliderIndex = 0;
let sliderTimer;

function scheduleSlider() {
  window.clearTimeout(sliderTimer);
  sliderProgress?.classList.remove('running');
  void sliderProgress?.offsetWidth;
  sliderProgress?.classList.add('running');
  sliderTimer = window.setTimeout(() => changeSlide((sliderIndex + 1) % sliderImages.length), 5000);
}

function changeSlide(nextIndex) {
  if (!sliderImages.length) return;
  const previous = sliderImages[sliderIndex];
  const next = sliderImages[nextIndex];
  sliderIndex = nextIndex;
  const textNodes = [sliderVoltage, sliderModel, sliderType, sliderCount].filter(Boolean);

  sliderVoltage.textContent = next.dataset.voltage;
  sliderModel.textContent = next.dataset.model;
  sliderType.textContent = next.dataset.type;
  sliderCount.textContent = `${String(nextIndex + 1).padStart(2, '0')} / ${String(sliderImages.length).padStart(2, '0')}`;
  slider.href = next.dataset.href;
  sliderImages.forEach((image, index) => image.classList.toggle('active', index === nextIndex));

  if (window.gsap && !reduceMotion && previous !== next) {
    window.gsap.killTweensOf([...sliderImages, ...textNodes]);
    window.gsap.to(previous, { opacity: 0, scale: 1.07, duration: .7, ease: 'power2.inOut' });
    window.gsap.fromTo(next, { opacity: 0, scale: 1.035 }, { opacity: 1, scale: 1, duration: .9, ease: 'power2.out' });
    window.gsap.fromTo(textNodes, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .45, stagger: .045, ease: 'power2.out' });
  }
  scheduleSlider();
}

if (sliderImages.length) {
  changeSlide(0);
  slider.addEventListener('mouseenter', () => {
    window.clearTimeout(sliderTimer);
    sliderProgress?.classList.remove('running');
  });
  slider.addEventListener('mouseleave', scheduleSlider);
}

if (window.gsap && window.ScrollTrigger && !reduceMotion) {
  window.gsap.registerPlugin(window.ScrollTrigger);
  const gsap = window.gsap;

  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.site-header', { y: -22, opacity: 0, duration: .7 })
    .from('.machin-hero-copy > *', { y: 42, opacity: 0, duration: .75, stagger: .1 }, '-=.25')
    .from('.machin-feature', { x: 55, opacity: 0, duration: .85 }, '-=.65')
    .from('.hero-side-note > *', { y: 15, opacity: 0, duration: .45, stagger: .06 }, '-=.4');

  document.querySelectorAll('main > section:not(.machin-hero)').forEach((section) => {
    const headings = section.querySelectorAll('.section-label, h2, .machin-section-head > a');
    if (headings.length) {
      gsap.from(headings, {
        y: 55,
        opacity: 0,
        duration: .85,
        stagger: .09,
        ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 82%', once: true }
      });
    }

    const items = section.querySelectorAll('.equipment-card, .service-list article, .why-grid article, .insight-grid a, .contact-form label, .about-fact');
    if (items.length) {
      gsap.from(items, {
        y: 45,
        opacity: 0,
        duration: .7,
        stagger: .08,
        ease: 'power2.out',
        scrollTrigger: { trigger: items[0], start: 'top 88%', once: true }
      });
    }
  });

  document.querySelectorAll('.about-collage figure, .statement-media, .services-layout > figure, .why-photo').forEach((media) => {
    gsap.from(media, {
      clipPath: 'inset(0 0 100% 0)',
      duration: 1.05,
      ease: 'power3.inOut',
      scrollTrigger: { trigger: media, start: 'top 86%', once: true }
    });
  });

  gsap.to('.statement-media img', {
    yPercent: 8,
    ease: 'none',
    scrollTrigger: { trigger: '.machin-statement', start: 'top bottom', end: 'bottom top', scrub: 1 }
  });
  gsap.to('.why-photo img', {
    yPercent: 7,
    ease: 'none',
    scrollTrigger: { trigger: '.machin-why', start: 'top bottom', end: 'bottom top', scrub: 1 }
  });

  const progress = document.createElement('div');
  progress.className = 'page-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  document.body.append(progress);
  gsap.to(progress.firstElementChild, {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: .25 }
  });

  const cinematicSections = document.querySelectorAll('.machin-statement, .machin-services, .machin-why, .machin-insights, .machin-contact');
  cinematicSections.forEach((section, index) => {
    section.classList.add('cinematic-section');
    const edge = document.createElement('span');
    edge.className = 'section-edge';
    section.append(edge);

    gsap.fromTo(section,
      {
        scale: index % 2 ? .87 : .84,
        clipPath: 'inset(6% 7% 6% 7% round 30px)',
        borderRadius: '30px'
      },
      {
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0% round 0px)',
        borderRadius: '0px',
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 96%',
          end: 'top 36%',
          scrub: 1.15,
          invalidateOnRefresh: true
        }
      }
    );

    gsap.fromTo(edge, { opacity: .9 }, {
      opacity: 0,
      scrollTrigger: {
        trigger: section,
        start: 'top 92%',
        end: 'top 46%',
        scrub: true
      }
    });
  });

  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.btn, .header-cta').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * .16;
        const y = (event.clientY - rect.top - rect.height / 2) * .22;
        gsap.to(button, { x, y, duration: .28, ease: 'power2.out', overwrite: true });
      });
      button.addEventListener('pointerleave', () => {
        gsap.to(button, { x: 0, y: 0, duration: .55, ease: 'elastic.out(1, .42)', overwrite: true });
      });
    });
  }
}
