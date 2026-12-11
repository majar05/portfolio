/* ==========================================================
   main.js
   1. Mobile nav toggle
   2. Smooth scroll to sections
   3. Auto-updating footer year
   4. Contact form placeholder handler
   ========================================================== */

(function () {
  'use strict';

  // JS is running: remove the no-JS fallback class (see layout.css)
  document.documentElement.classList.remove('no-js');

  /* ---------- 1. Mobile nav toggle ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');

  function setNavOpen(isOpen) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', isOpen);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setNavOpen(!isOpen);
    });

    // Close the menu with Escape and return focus to the button
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setNavOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- 2. Smooth scroll to sections ---------- */
  // CSS (scroll-behavior: smooth) does the animation. This handler also
  // closes the mobile menu and moves keyboard focus to the target section.
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var id = link.getAttribute('href').slice(1);
      if (!id) return; // plain "#" placeholder links
      var target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      setNavOpen(false);

      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });

      // Move focus for keyboard and screen reader users
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: true });

      // Update the URL hash without jumping
      if (history.pushState) {
        history.pushState(null, '', '#' + id);
      }
    });
  });

  /* ---------- 3. Auto-updating footer year ---------- */
  document.querySelectorAll('.js-year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- 4. Contact form ---------- */
  // There is no backend. When you connect a form service (see the comment
  // above the <form> in index.html), delete this block so the form submits.
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var status = form.querySelector('.contact-form__status');
      if (status) {
        status.textContent = 'Thanks! (Demo only: this form is not connected yet.)';
      }
      form.reset();
    });
  }
})();
