/* ==========================================================
   main.js: motion & interaction (uses GSAP when it loaded)
   1. Setup               6. Scroll animations
   2. Page curtain        7. Ribbon (marquee)
   3. Star cursor         8. Hover extras
   5. Photo strip         9. Copy email
                         10. Footer year
                         11. Project sheets (pop-ups)
                         12. Slideshow
   ========================================================== */

(function () {
  'use strict';

  /* ---------- 1. Setup ---------- */
  var html = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var gsap = window.gsap;
  var hasGsap = !!gsap;
  var GLYPHS = '✦✧*+·:/\\~^';

  if (hasGsap) {
    html.classList.add('gsap');
    gsap.registerPlugin.apply(gsap, [window.ScrollTrigger, window.SplitText, window.ScrambleTextPlugin].filter(Boolean));
  }

  var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();

  function store(key, value) {
    try { sessionStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }


  /* ---------- 2. Page curtain between pages ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a || reduceMotion) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download') || a.protocol === 'mailto:') return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) return; // same page: let the anchor scroll
    e.preventDefault();
    store('curtain', '1');
    html.classList.remove('is-arriving');
    html.classList.add('is-leaving');
    setTimeout(function () { location.href = url.href; }, 780);
  });

  // Coming back with the browser's Back button: open the curtain again
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) html.classList.remove('is-leaving', 'is-arriving');
  });


  /* ---------- 3. Star cursor + glitter trail ---------- */
  if (finePointer) {
    var cursor = document.createElement('div');
    cursor.className = 'cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 0C12.9 7.6 16.4 11.1 24 12C16.4 12.9 12.9 16.4 12 24C11.1 16.4 7.6 12.9 0 12C7.6 11.1 11.1 7.6 12 0Z"/></svg>';
    document.body.appendChild(cursor);
    html.classList.add('has-cursor');

    var target = { x: innerWidth / 2, y: innerHeight / 2 };
    var pos = { x: target.x, y: target.y };
    var lastSpark = { x: 0, y: 0 };
    var sparks = [];
    var sparkIndex = 0;
    var sparkColors = ['var(--color-pink-deep)', 'var(--color-red)', 'var(--ascii-grey)', 'var(--color-pink-deep)'];

    if (!reduceMotion) {
      for (var s = 0; s < 22; s++) {
        var el = document.createElement('span');
        el.className = 'sparkle';
        el.setAttribute('aria-hidden', 'true');
        el.style.opacity = '0';
        document.body.appendChild(el);
        sparks.push(el);
      }
    }

    function sparkle(x, y) {
      var el = sparks[sparkIndex++ % sparks.length];
      el.textContent = '✦✧·+*·'.charAt((Math.random() * 6) | 0);
      el.style.color = sparkColors[(Math.random() * sparkColors.length) | 0];
      var drift = (Math.random() - 0.5) * 40;
      el.animate([
        { transform: 'translate(' + x + 'px,' + y + 'px) scale(1) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + (x + drift) + 'px,' + (y + 38 + Math.random() * 30) + 'px) scale(.3) rotate(' + (drift * 6) + 'deg)', opacity: 0 }
      ], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
    }

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      cursor.classList.remove('is-hidden');
      var dx = e.clientX - lastSpark.x, dy = e.clientY - lastSpark.y;
      if (sparks.length && dx * dx + dy * dy > 500) {
        sparkle(e.clientX, e.clientY);
        lastSpark.x = e.clientX; lastSpark.y = e.clientY;
      }
    }, { passive: true });

    document.addEventListener('pointerover', function (e) {
      cursor.classList.toggle('is-hover', !!e.target.closest('a, button, .booth, [data-cursor]'));
    });
    document.addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });
    document.documentElement.addEventListener('mouseleave', function () { cursor.classList.add('is-hidden'); });

    // follow the mouse with a soft lag
    (function follow() {
      var ease = reduceMotion ? 1 : 0.2;
      pos.x += (target.x - pos.x) * ease;
      pos.y += (target.y - pos.y) * ease;
      cursor.style.transform = 'translate(' + pos.x.toFixed(1) + 'px,' + pos.y.toFixed(1) + 'px)';
      requestAnimationFrame(follow);
    })();
  }


  /* ---------- 5. Photo strip ---------- */
  var booth = document.querySelector('.booth');

  function setupBooth() {
    if (!booth || !hasGsap || reduceMotion) return;
    var tilt = booth.querySelector('.booth__tilt');
    var sway = booth.querySelector('.booth__sway');
    gsap.set(tilt, { rotation: 0 });
    tilt.style.transition = 'none';

    // a slow, floaty sway, like paper hanging on a ribbon
    gsap.fromTo(sway, { rotation: -3 }, { rotation: 2, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

    // a slow, soft swing: it speeds up gently and slows down gently,
    // with no bounce, and goes back exactly the same way
    function swing(on) {
      gsap.to(tilt, {
        rotation: on ? 40 : 0,
        duration: 1.6,
        ease: 'sine.inOut',
        overwrite: true
      });
    }
    booth.addEventListener('mouseenter', function () { swing(true); });
    booth.addEventListener('mouseleave', function () { swing(false); });
    // touch screens: tap to swing
    var tilted = false;
    booth.addEventListener('click', function (e) {
      if (e.pointerType === 'mouse' || finePointer) return;
      tilted = !tilted;
      swing(tilted);
    });
  }

  function heroEntrance(delay) {
    if (!booth || !hasGsap || reduceMotion) return;
    var tl = gsap.timeline({ delay: delay || 0 });
    // the strip "prints" down from the top of the screen
    tl.from('.booth__sway', { yPercent: -160, duration: 1.4, ease: 'elastic.out(1, 0.6)' }, 0);
    tl.from('.booth__bow', { scale: 0, rotation: -30, duration: 1, ease: 'back.out(3)' }, 0.8);
    document.querySelectorAll('[data-hero-word]').forEach(function (word, i) {
      if (window.ScrambleTextPlugin) {
        tl.from(word, { opacity: 0, duration: 0.2 }, 0.15 + i * 0.25);
        tl.to(word, { duration: 1.3, scrambleText: { text: word.textContent, chars: GLYPHS, speed: 0.6, revealDelay: 0.2 } }, 0.15 + i * 0.25);
      } else {
        tl.from(word, { yPercent: 60, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.15 + i * 0.25);
      }
    });
    tl.from('.hero__meta, .hero__intro, .hero__scroll', { y: 24, opacity: 0, rotation: 2, stagger: 0.1, duration: 0.8, ease: 'power3.out' }, 0.9);
  }

  /* ---------- 6. Scroll animations ---------- */
  function scrollAnimations() {
    if (!hasGsap || reduceMotion || !window.ScrollTrigger) return;
    var ST = window.ScrollTrigger;
    var Split = window.SplitText;

    // big headings: letters stretch, drop and rotate into place
    document.querySelectorAll('[data-split="chars"]').forEach(function (el) {
      if (!Split) return;
      var split = new Split(el, { type: 'words,chars', wordsClass: 'split-word' });
      gsap.from(split.chars, {
        yPercent: 120,
        scaleY: 2.2,
        rotation: function () { return gsap.utils.random(-35, 35); },
        opacity: 0,
        transformOrigin: '50% 100%',
        duration: 1.1,
        ease: 'back.out(1.8)',
        stagger: { each: 0.035, from: 'random' },
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    // paragraphs: lines slide up out of a mask with a slight tilt
    document.querySelectorAll('[data-split="lines"]').forEach(function (el) {
      if (!Split) return;
      var split = new Split(el.querySelectorAll('p').length ? el.querySelectorAll('p') : el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
      gsap.from(split.lines, {
        yPercent: 105,
        rotation: 2.5,
        duration: 1,
        ease: 'power4.out',
        stagger: 0.07,
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    // labels and small text: scramble in like ASCII
    if (window.ScrambleTextPlugin) {
      document.querySelectorAll('[data-scramble]').forEach(function (el) {
        var text = el.textContent;
        gsap.from(el, {
          duration: 1.2,
          scrambleText: { text: '', chars: GLYPHS, speed: 0.5 },
          scrollTrigger: { trigger: el, start: 'top 90%' }
        });
        el.setAttribute('aria-label', text);
      });
    }

    // things that pop in like stickers
    document.querySelectorAll('[data-pop]').forEach(function (group) {
      gsap.from(group.children, {
        scale: 0,
        rotation: function () { return gsap.utils.random(-40, 40); },
        duration: 0.9,
        ease: 'elastic.out(1, 0.55)',
        stagger: 0.08,
        scrollTrigger: { trigger: group, start: 'top 88%' }
      });
    });

    // film frames: develop from a blur and swing in
    document.querySelectorAll('.frame').forEach(function (frame, i) {
      gsap.from(frame, {
        y: 120,
        rotation: i % 2 ? 12 : -12,
        opacity: 0,
        filter: 'blur(10px)',
        duration: 1.3,
        ease: 'power3.out',
        scrollTrigger: { trigger: frame, start: 'top 92%' }
      });
    });

    // the receipt prints out line by line
    var receipt = document.querySelector('.receipt');
    if (receipt) {
      gsap.from(receipt, { clipPath: 'inset(0 0 100% 0)', duration: 2.2, ease: 'steps(18)', delay: 0.5 });
      gsap.from('.receipt-paper', { y: -40, duration: 2.2, ease: 'steps(18)', delay: 0.5 });
      gsap.to('.receipt-paper', { rotation: 1.2, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.8 });
    }

    // gentle fabric sway on decorated things
    document.querySelectorAll('[data-float]').forEach(function (el, i) {
      gsap.to(el, {
        y: '+=10',
        rotation: i % 2 ? 2 : -2,
        duration: gsap.utils.random(2.6, 4),
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1
      });
    });

    // big ASCII ornaments drift a little slower than the page
    document.querySelectorAll('.ascii[data-parallax]').forEach(function (el) {
      gsap.to(el, {
        yPercent: parseFloat(el.getAttribute('data-parallax')),
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    fontsReady.then(function () { ST.refresh(); });
  }


  /* ---------- 7. Ribbon (marquee): speed up while scrolling ---------- */
  function ribbons() {
    if (!hasGsap || reduceMotion) return;
    var tweens = [];
    document.querySelectorAll('.ribbon__track').forEach(function (track, i) {
      var tw = gsap.fromTo(track, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: i % 2 ? 46 : 34, ease: 'none', repeat: -1 });
      tweens.push(tw);
    });
    if (!tweens.length || !window.ScrollTrigger) return;

    window.ScrollTrigger.create({
      onUpdate: function (self) {
        var boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 6);
        tweens.forEach(function (tw) {
          gsap.to(tw, { timeScale: boost, duration: 0.2, overwrite: true });
          gsap.to(tw, { timeScale: 1, duration: 1.2, delay: 0.2, ease: 'power2.out' });
        });
      }
    });

    // the ribbon flutters gently, like fabric
    gsap.to('.ribbon--line', { rotation: 4.2, y: -5, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }


  /* ---------- 8. Hover extras ---------- */
  function hovers() {
    if (!hasGsap || reduceMotion) return;

    // nav links scramble their letters on hover
    if (window.ScrambleTextPlugin) {
      document.querySelectorAll('[data-hover-scramble]').forEach(function (el) {
        var text = el.textContent;
        el.addEventListener('mouseenter', function () {
          gsap.to(el, { duration: 0.5, scrambleText: { text: text, chars: GLYPHS, speed: 1 }, overwrite: true });
        });
      });
    }

    // the email letters do a little wave
    var email = document.querySelector('[data-wave]');
    if (email && window.SplitText) {
      var split = new window.SplitText(email, { type: 'chars', charsClass: 'char' });
      email.setAttribute('aria-label', email.textContent);
      email.addEventListener('mouseenter', function () {
        gsap.fromTo(split.chars, { y: 0 }, { y: -14, rotation: function () { return gsap.utils.random(-12, 12); }, duration: 0.25, ease: 'sine.out', stagger: 0.025, yoyo: true, repeat: 1, overwrite: true });
      });
    }
  }


  /* ---------- 9. Copy email ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var stamp = btn.parentElement.querySelector('.stamp');
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () {
        if (!stamp) return;
        stamp.textContent = 'copied ✦';
        stamp.classList.add('is-on');
        setTimeout(function () { stamp.classList.remove('is-on'); }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { location.href = 'mailto:' + text; });
      else location.href = 'mailto:' + text;
    });
  });


  /* ---------- 11. Project sheets (pop-ups on projects.html) ----------
     Each project card has a button with data-open="some-id".
     Clicking it opens <dialog id="some-id">. The <dialog> element
     is built into the browser: it sits on top of the page, keeps
     keyboard focus inside, and closes with the Escape key. */
  var sheetCursor = document.querySelector('.cursor');

  function openSheet(dialog) {
    if (!dialog || dialog.open) return;
    dialog.showModal();
    if (window.Ascii) window.Ascii.refresh(dialog); // draw the ASCII art now that it has a size
    // the star cursor must live inside the dialog, or it would hide behind it
    if (sheetCursor) dialog.appendChild(sheetCursor);
    history.replaceState(null, '', '#' + dialog.id); // a link straight to this project
    // a video in the pop-up plays by itself (muted, on repeat) while it is open.
    // If the visitor prefers less motion, they get play controls instead.
    var video = dialog.querySelector('video');
    if (video) {
      if (reduceMotion) video.controls = true;
      else video.play().catch(function () { video.controls = true; });
    }
    if (hasGsap && !reduceMotion) {
      var paper = dialog.querySelector('.sheet__paper');
      gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.3 });
      // the paper drops in and unrolls from the top, like the photo strip printing
      gsap.fromTo(paper,
        { yPercent: -18, rotation: -7, clipPath: 'inset(0 0 100% 0)' },
        { yPercent: 0, rotation: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'expo.out' });
      gsap.from(dialog.querySelectorAll('.label, .sheet__title, .sheet__media, .slideshow, .sheet__credit, .sheet__text > *'),
        { y: 30, opacity: 0, rotation: 2, duration: 0.7, ease: 'power3.out', stagger: 0.06, delay: 0.15 });
    }
  }

  function closeSheet(dialog) {
    if (!dialog || !dialog.open || dialog.classList.contains('is-closing')) return;
    var finish = function () {
      dialog.classList.remove('is-closing');
      dialog.close();
      var video = dialog.querySelector('video');
      if (video) video.pause();
      if (sheetCursor) document.body.appendChild(sheetCursor);
      history.replaceState(null, '', location.pathname + location.search);
    };
    if (hasGsap && !reduceMotion) {
      dialog.classList.add('is-closing');
      gsap.to(dialog.querySelector('.sheet__paper'), { yPercent: 12, rotation: 5, opacity: 0, duration: 0.35, ease: 'power2.in' });
      gsap.to(dialog, { opacity: 0, duration: 0.35, onComplete: function () {
        gsap.set(dialog.querySelector('.sheet__paper'), { clearProps: 'all' });
        finish();
      } });
    } else {
      finish();
    }
  }

  document.querySelectorAll('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openSheet(document.getElementById(btn.getAttribute('data-open')));
    });
  });

  document.querySelectorAll('dialog.sheet').forEach(function (dialog) {
    dialog.querySelectorAll('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeSheet(dialog); });
    });
    // Escape key: animate out instead of vanishing instantly
    dialog.addEventListener('cancel', function (e) { e.preventDefault(); closeSheet(dialog); });
    // click on the pink area around the paper closes it too
    dialog.addEventListener('click', function (e) { if (e.target === dialog) closeSheet(dialog); });
  });

  // opening projects.html#lumaset shows that project straight away
  if (location.hash) {
    var fromLink = document.getElementById(location.hash.slice(1));
    if (fromLink && fromLink.matches('dialog.sheet')) setTimeout(function () { openSheet(fromLink); }, 600);
  }


  /* ---------- 12. Slideshow (Burning Man pop-up) ----------
     The slides sit in one row that scrolls sideways. A swipe on a
     phone simply scrolls it. The arrows scroll it by one slide width,
     and the counter works out which slide is showing. */
  document.querySelectorAll('[data-slideshow]').forEach(function (show) {
    var track = show.querySelector('.slideshow__track');
    var prev = show.querySelector('[data-prev]');
    var next = show.querySelector('[data-next]');
    var current = show.querySelector('[data-current]');
    var total = track.children.length;

    // which slide is showing: how far it has scrolled ÷ the width of one slide
    // (while the pop-up is closed the width is 0, so we say slide 1)
    function index() {
      if (!track.clientWidth) return 0;
      return Math.round(track.scrollLeft / track.clientWidth);
    }

    function go(step) {
      var to = Math.min(Math.max(index() + step, 0), total - 1);
      track.scrollTo({ left: to * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    // load a slide's picture: copy data-src into src
    function load(n) {
      var img = track.children[n];
      if (img && img.dataset.src) {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      }
    }

    function update() {
      var i = index();
      current.textContent = i + 1;
      // the slide you see, plus the ones before and after it
      load(i - 1); load(i); load(i + 1);
      prev.disabled = i === 0;
      next.disabled = i === total - 1;
    }

    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', update, { passive: true });
    update();
  });


  /* ---------- 10. Footer year (sections 10 to 12 run on every page) ---------- */
  document.querySelectorAll('.js-year').forEach(function (el) { el.textContent = new Date().getFullYear(); });


  /* ---------- Start ---------- */
  fontsReady.then(function () {
    setupBooth();
    heroEntrance(html.classList.contains('is-arriving') ? 0.5 : 0.1);
    scrollAnimations();
    ribbons();
    hovers();
  });
})();
