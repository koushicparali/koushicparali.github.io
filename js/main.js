document.addEventListener('DOMContentLoaded', () => {
  initGridCursorGlow();
  initTypingEffect();
  initMobileNav();
  initScrollSpy();
  initSkillFilter();
  initContactForm();
});

/**
 * Make the background grid pop around the cursor.
 */
function initGridCursorGlow() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const root = document.documentElement;
  let rafId = null;
  let nextX = -1000;
  let nextY = -1000;

  function updateVars() {
    root.style.setProperty('--mouse-x', `${nextX}px`);
    root.style.setProperty('--mouse-y', `${nextY}px`);
    rafId = null;
  }

  document.addEventListener('pointermove', (event) => {
    nextX = event.clientX;
    nextY = event.clientY;
    if (!rafId) {
      rafId = requestAnimationFrame(updateVars);
    }
  });

  document.addEventListener('mouseleave', () => {
    nextX = -1000;
    nextY = -1000;
    if (!rafId) {
      rafId = requestAnimationFrame(updateVars);
    }
  });
}

/**
 * Subtle terminal typing effect for the hero subtitle.
 */
function initTypingEffect() {
  const target = document.getElementById('typing-text');
  if (!target) return;

  const fullText = target.dataset.text || target.textContent.trim();
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    target.textContent = fullText;
    return;
  }

  target.textContent = '';
  let index = 0;

  function typeNextChar() {
    if (index < fullText.length) {
      target.textContent += fullText.charAt(index);
      index += 1;
      setTimeout(typeNextChar, 32);
    }
  }

  setTimeout(typeNextChar, 250);
}

/**
 * Mobile hamburger menu toggle and auto-close on navigation.
 */
function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!hamburger || !navMenu) return;

  function closeMenu() {
    hamburger.classList.remove('is-active');
    navMenu.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('is-open');
    hamburger.classList.toggle('is-active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
      closeMenu();
      hamburger.focus();
    }
  });
}

/**
 * Highlight active navigation link based on scroll position.
 */
function initScrollSpy() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const activeId = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${activeId}`;
            link.classList.toggle('active', matches);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );

  sections.forEach((section) => observer.observe(section));
}

/**
 * Interactive skill category filtering.
 */
function initSkillFilter() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');
  if (!filterButtons.length || !skillCards.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });

      skillCards.forEach((card) => {
        const matches = selected === 'all' || card.dataset.category === selected;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });
}

/**
 * Contact form with instant validation feedback and confirmation toast.
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  if (!form) return;

  const fields = {
    name: {
      el: document.getElementById('name'),
      errorEl: document.getElementById('name-error'),
      validate: (val) => (val.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).'),
    },
    email: {
      el: document.getElementById('email'),
      errorEl: document.getElementById('email-error'),
      validate: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? '' : 'Please enter a valid email address.',
    },
    subject: {
      el: document.getElementById('subject'),
      errorEl: document.getElementById('subject-error'),
      validate: (val) => (val.trim().length >= 3 ? '' : 'Please enter a subject (at least 3 characters).'),
    },
    message: {
      el: document.getElementById('message'),
      errorEl: document.getElementById('message-error'),
      validate: (val) => (val.trim().length >= 10 ? '' : 'Please enter a message (at least 10 characters).'),
    },
  };

  function validateField(field) {
    const error = field.validate(field.el.value);
    field.errorEl.textContent = error;
    field.el.classList.toggle('invalid', Boolean(error));
    return !error;
  }

  Object.values(fields).forEach((field) => {
    field.el.addEventListener('input', () => {
      if (field.el.classList.contains('invalid') || field.el.value.trim().length > 0) {
        validateField(field);
      }
    });
    field.el.addEventListener('blur', () => validateField(field));
  });

  const submitBtn = form.querySelector('button[type="submit"]');
  const submitBtnText = submitBtn ? submitBtn.querySelector('span') : null;
  const toastIcon = toast ? toast.querySelector('.toast-icon') : null;

  let toastTimer = null;
  function showToast(message, isError = false) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.toggle('toast--error', isError);
    if (toastIcon) {
      toastIcon.textContent = isError ? '!' : '✓';
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 5000);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const results = Object.values(fields).map((field) => validateField(field));
    const allValid = results.every(Boolean);
    if (!allValid) {
      const firstInvalid = Object.values(fields).find((f) => f.el.classList.contains('invalid'));
      if (firstInvalid) firstInvalid.el.focus();
      return;
    }

    const senderName = fields.name.el.value.trim();
    const senderEmail = fields.email.el.value.trim();
    const subjectText = fields.subject.el.value.trim();
    const messageText = fields.message.el.value.trim();

    const formData = new FormData();
    formData.append('name', senderName);
    formData.append('email', senderEmail);
    formData.append('subject', subjectText);
    formData.append('message', messageText);
    formData.append('_subject', `Portfolio Enquiry: ${subjectText}`);
    formData.append('_template', 'table');

    if (submitBtn) submitBtn.disabled = true;
    if (submitBtnText) submitBtnText.textContent = 'Sending...';

    try {
      const response = await fetch('https://formsubmit.co/ajax/koushicparali07@gmail.com', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === 'false') {
        throw new Error(data.message || 'Failed to send message.');
      }

      form.reset();
      Object.values(fields).forEach((field) => {
        field.el.classList.remove('invalid');
        field.errorEl.textContent = '';
      });

      showToast(`Thanks, ${senderName}! Your message has been sent.`);
    } catch (error) {
      const mailtoSubject = encodeURIComponent(`Portfolio Enquiry: ${subjectText}`);
      const mailtoBody = encodeURIComponent(
        `Name: ${senderName}\nEmail: ${senderEmail}\n\n${messageText}`
      );
      window.location.href = `mailto:koushicparali07@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;
      showToast('Opening your email app to send the message...');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitBtnText) submitBtnText.textContent = 'Send Message';
    }
  });
}
