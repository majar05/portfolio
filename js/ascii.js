/* ==========================================================
   ascii.js: dotted ASCII art engine
   ----------------------------------------------------------
   Any element like
     <div class="ascii" data-art="bow" data-tone="pink"></div>
   gets a <canvas> filled with text-character art that fits
   the element's size.

   data-art   flourish | vine | flow | flower | bow | lace | stars | word
              (bow is used only on the photo strip)
   data-tone  grey (default) | soft | pink | red | ink
   data-seed  any number: changes the random shapes
   data-flip  x, y or xy: mirrors the drawing
   data-text  the word to draw (data-art="word" only)
   data-still if present, the rows don't sway

   How it works: each motif is drawn with normal canvas
   shapes onto a tiny hidden canvas. Every 2x4 block of pixels
   then becomes one Braille character (U+2800 to U+28FF), which
   gives the dotted, embroidered look. Near the mouse,
   characters scramble into ASCII symbols and settle back.
   ========================================================== */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var CELL_W = 7;   // css px per character, horizontally
  var CELL_H = 13;  // css px per character, vertically
  var FONT = (CELL_H) + 'px "DM Mono", "Apple Braille", "Segoe UI Symbol", "Noto Sans Symbols 2", monospace';
  var SCRAMBLE = '*+x~^/\\<>%&#@:;=?!✦✧·'.split('');
  var TWINKLE = ['', '·', '·', '+', '✦', '✧', '+', '·'];

  var pieces = [];
  var pointer = { x: -9999, y: -9999, moved: false };

  /* ---------- small helpers ---------- */

  // Seeded random numbers, so the same seed always draws the same shape
  function makeRandom(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function toneColor(tone) {
    switch (tone) {
      case 'pink': return cssVar('--ascii-pink', '#eeb3bd');
      case 'red':  return cssVar('--color-red', '#c8102e');
      case 'ink':  return cssVar('--color-ink', '#1d1a1a');
      case 'soft': return cssVar('--ascii-soft', '#e4dfdf');
      default:     return cssVar('--ascii-grey', '#cdc6c6');
    }
  }

  function dot(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(r, 0.6), 0, Math.PI * 2);
    ctx.fill();
  }

  /* ==========================================================
     MOTIFS
     Each one draws in black on a canvas of W x H "dots".
     Solid black becomes solid dots; half-transparent fills
     (globalAlpha ~0.45) become a sparse lace mesh.
     ========================================================== */

  // A curling stem: its curvature grows towards the end, so it
  // finishes in a spiral (like a baroque flourish). It branches
  // into smaller stems that curl the other way.
  function vineStroke(ctx, o) {
    var x = o.x, y = o.y, a = o.a;
    var step = 0.7;
    var n = Math.ceil(o.len / step);
    var prev = 0;
    var branchAt = [];
    if (o.depth > 0) {
      branchAt.push(0.18 + o.rand() * 0.12);
      branchAt.push(0.45 + o.rand() * 0.15);
      if (o.depth > 1) branchAt.push(0.7 + o.rand() * 0.06);
    }

    for (var i = 0; i <= n; i++) {
      var s = i / n;
      var ang = o.sign * (o.turn * s * s * s + o.bend * s);
      a += ang - prev;
      prev = ang;
      x += Math.cos(a) * step;
      y += Math.sin(a) * step;
      dot(ctx, x, y, o.w * (1 - 0.55 * s));

      for (var b = 0; b < branchAt.length; b++) {
        if (Math.abs(s - branchAt[b]) < 0.5 / n) {
          // a small leaf where the branch starts
          leaf(ctx, x, y, a + o.sign * 1.9, o.w * 5, o.w * 2);
          vineStroke(ctx, {
            x: x, y: y,
            a: a - o.sign * (0.6 + o.rand() * 0.6),
            len: o.len * (0.32 + o.rand() * 0.18),
            w: o.w * 0.75,
            turn: o.turn * (0.85 + o.rand() * 0.3),
            bend: o.bend * 0.4,
            sign: -o.sign,
            depth: o.depth - 1,
            rand: o.rand
          });
        }
      }
    }
    // a little filled bead at the centre of the spiral
    dot(ctx, x, y, o.w * 1.25);
  }

  function leaf(ctx, x, y, angle, length, width) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(length / 2, 0, length / 2, width, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.45;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  var motifs = {

    // Corner ornament: big stems growing out of one corner
    flourish: function (ctx, W, H, rand) {
      var m = Math.min(W, H);
      var w = Math.max(1, m / 60);
      vineStroke(ctx, { x: W * 0.04, y: H * 0.98, a: -1.35, len: m * 0.95, w: w,
        turn: 7.5, bend: 0.9, sign: 1, depth: 2, rand: rand });
      vineStroke(ctx, { x: W * 0.02, y: H * 0.7, a: -0.25, len: m * 0.75, w: w * 0.85,
        turn: 7, bend: -0.4, sign: -1, depth: 2, rand: rand });
      vineStroke(ctx, { x: W * 0.3, y: H * 0.02, a: 0.5, len: m * 0.55, w: w * 0.7,
        turn: 6.5, bend: 0.3, sign: 1, depth: 1, rand: rand });
    },

    // A tall vine with curls on both sides
    vine: function (ctx, W, H, rand) {
      var w = Math.max(1, W / 45);
      var x = W * 0.5, y = H * 0.02, a = Math.PI / 2;
      var n = Math.ceil(H / 0.8);
      ctx.save();
      for (var i = 0; i < n; i++) {
        var s = i / n;
        a = Math.PI / 2 + Math.sin(s * 9) * 0.35;
        x += Math.cos(a) * 0.8;
        y += Math.sin(a) * 0.8;
        dot(ctx, x, y, w * 0.8);
        if (i % Math.floor(n / 7) === 0 && i > 0 && s < 0.95) {
          var side = (i / Math.floor(n / 7)) % 2 ? 1 : -1;
          vineStroke(ctx, { x: x, y: y, a: side > 0 ? -0.3 : Math.PI + 0.3,
            len: W * (0.45 + rand() * 0.2), w: w * 0.8, turn: 7, bend: 0.2,
            sign: side, depth: 1, rand: rand });
        }
      }
      ctx.restore();
    },

    // Skin-like texture: wavy contour lines, like a fingerprint,
    // the folds of skin or a topographic map. Every dot is tested:
    // "is this spot on one of the lines?" The lines thin out at the
    // edges, so the piece fades softly instead of ending in a box.
    flow: function (ctx, W, H, rand) {
      var spacing = 6.5;                                 // dots between two lines
      var cx = W * (0.2 + rand() * 0.6), cy = H * (0.2 + rand() * 0.6);
      var p1 = rand() * 6.3, p2 = rand() * 6.3, p3 = rand() * 6.3;
      var f1 = 0.025 + rand() * 0.02, f2 = 0.02 + rand() * 0.02;
      function field(x, y) {
        // bend the space a little, so the rings become organic
        var wx = x + 9 * Math.sin(y * f1 + p1);
        var wy = y + 9 * Math.sin(x * f2 + p2);
        var dx = wx - cx, dy = (wy - cy) * 1.25;
        return Math.sqrt(dx * dx + dy * dy) / spacing + 0.8 * Math.sin(wx * 0.018 + wy * 0.011 + p3);
      }
      var img = ctx.createImageData(W, H);
      var fade = Math.min(W, H) * 0.28;
      for (var y = 0; y < H; y++) {
        for (var x = 0; x < W; x++) {
          var v = field(x, y);
          var gx = field(x + 1, y) - v, gy = field(x, y + 1) - v;
          var g = Math.sqrt(gx * gx + gy * gy) || 0.001;
          // distance (in dots) to the nearest line
          if (Math.abs(v - Math.round(v)) / g > 0.55) continue;
          var edge = Math.min(x, y, W - 1 - x, H - 1 - y) / fade;
          if (edge < 1 && rand() > edge * edge) continue;  // soft edges
          if (rand() < 0.12) continue;                      // a few gaps: raw, not perfect
          img.data[(y * W + x) * 4 + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    },

    // A loose, open flower (a bit like a lily) on a long stem.
    // Petals are a light mesh with an outline and a centre vein.
    flower: function (ctx, W, H, rand) {
      var m = Math.min(W, H);
      var cx = W * 0.56, cy = H * 0.34;
      var R = m * 0.4;
      var lw = Math.max(1.1, m / 120);
      ctx.lineWidth = lw;

      // stem, curving down to the bottom left, with one long leaf
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.bezierCurveTo(cx - W * 0.04, cy + H * 0.3, cx - W * 0.32, cy + H * 0.32, W * 0.16, H * 0.99);
      ctx.stroke();
      leaf(ctx, cx - W * 0.12, cy + H * 0.38, 2.3, m * 0.32, m * 0.06);

      // petals
      var n = 6, start = rand() * Math.PI * 2;
      for (var i = 0; i < n; i++) {
        var ang = start + i / n * Math.PI * 2 + (rand() - 0.5) * 0.4;
        var len = R * (0.72 + rand() * 0.38);
        var wid = len * (0.26 + rand() * 0.1);
        var curl = (rand() - 0.5) * 0.7;               // petals bend a little sideways
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(len * 0.3, -wid, len * 0.78, -wid * 0.8 + curl * len * 0.2, len, curl * len * 0.32);
        ctx.bezierCurveTo(len * 0.78, wid * 0.8 + curl * len * 0.2, len * 0.3, wid, 0, 0);
        ctx.globalAlpha = 0.3; ctx.fill();
        ctx.globalAlpha = 1; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(len * 0.15, 0);
        ctx.quadraticCurveTo(len * 0.55, curl * len * 0.1, len * 0.88, curl * len * 0.28);
        ctx.stroke();
        ctx.restore();
      }

      // stamens: thin lines with a dot at the end
      for (var k = 0; k < 6; k++) {
        var a = rand() * Math.PI * 2, l = R * (0.45 + rand() * 0.35);
        var ex = cx + Math.cos(a) * l, ey = cy + Math.sin(a) * l;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(cx + Math.cos(a + 0.4) * l * 0.5, cy + Math.sin(a + 0.4) * l * 0.5, ex, ey);
        ctx.stroke();
        dot(ctx, ex, ey, lw * 1.5);
      }
    },

    // A bow with two loops, a knot and ribbon tails with V-cut ends
    bow: function (ctx, W, H) {
      var k = Math.min(W / 200, H / 165);
      ctx.save();
      ctx.translate((W - 200 * k) / 2, (H - 165 * k) / 2);
      ctx.scale(k, k);
      ctx.lineWidth = Math.max(2.2, k * 1.2) / k; // about 2+ dots thick at any size

      function shape(draw) {
        ctx.beginPath(); draw(); ctx.closePath();
        ctx.globalAlpha = 0.42; ctx.fill();
        ctx.globalAlpha = 1; ctx.stroke();
      }
      // loops
      shape(function () {
        ctx.moveTo(93, 52);
        ctx.bezierCurveTo(62, 2, 4, 6, 10, 48);
        ctx.bezierCurveTo(15, 84, 62, 84, 92, 62);
      });
      shape(function () {
        ctx.moveTo(107, 52);
        ctx.bezierCurveTo(138, 2, 196, 6, 190, 48);
        ctx.bezierCurveTo(185, 84, 138, 84, 108, 62);
      });
      // tails
      shape(function () {
        ctx.moveTo(93, 66);
        ctx.bezierCurveTo(80, 98, 52, 118, 38, 160);
        ctx.lineTo(54, 150); ctx.lineTo(64, 162);
        ctx.bezierCurveTo(74, 126, 96, 100, 101, 70);
      });
      shape(function () {
        ctx.moveTo(107, 66);
        ctx.bezierCurveTo(120, 98, 148, 118, 162, 160);
        ctx.lineTo(146, 150); ctx.lineTo(136, 162);
        ctx.bezierCurveTo(126, 126, 104, 100, 99, 70);
      });
      // folds inside the loops
      ctx.beginPath();
      ctx.moveTo(88, 56); ctx.quadraticCurveTo(52, 36, 26, 44);
      ctx.moveTo(112, 56); ctx.quadraticCurveTo(148, 36, 174, 44);
      ctx.stroke();
      // knot
      ctx.beginPath();
      ctx.ellipse(100, 58, 13, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    // Lace trim: a straight edge, scallops, eyelets and picots
    lace: function (ctx, W, H) {
      var p = Math.max(16, H * 1.1);           // width of one scallop
      var top = H * 0.18;
      var r = p / 2;
      var count = Math.ceil(W / p) + 1;
      var off = (W - count * p) / 2;
      ctx.lineWidth = 1.3;

      // the straight header band with a row of holes
      ctx.fillRect(0, top - 1, W, 1.6);
      ctx.fillRect(0, top + 3, W, 1);
      for (var px = 2; px < W; px += 4) dot(ctx, px, top - 4, 0.7);

      for (var i = 0; i < count; i++) {
        var cx = off + i * p + r;
        // mesh inside the scallop
        ctx.beginPath();
        ctx.moveTo(cx - r, top + 4);
        ctx.arc(cx, top + 4, r - 0.5, Math.PI, 0, true);
        ctx.closePath();
        ctx.globalAlpha = 0.42; ctx.fill(); ctx.globalAlpha = 1;
        // scallop outline
        ctx.beginPath();
        ctx.arc(cx, top + 4, r - 0.5, 0, Math.PI);
        ctx.stroke();
        // eyelet: a clear hole with a ring around it
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        dot(ctx, cx, top + 4 + r * 0.42, r * 0.22);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(cx, top + 4 + r * 0.42, r * 0.22, 0, Math.PI * 2);
        ctx.stroke();
        // tiny flower petals between the scallops
        for (var k = 0; k < 5; k++) {
          var ang = k / 5 * Math.PI * 2;
          dot(ctx, cx - r + Math.cos(ang) * 2.2, top + 9 + Math.sin(ang) * 2.2, 0.9);
        }
        // picot loops along the bottom of each scallop
        for (var j = 1; j < 6; j++) {
          var t = j / 6 * Math.PI;
          dot(ctx, cx + Math.cos(t) * (r + 2), top + 4 + Math.sin(t) * (r + 2), 0.8);
        }
      }
    },

    // A word in the display font, outlined with a lace mesh inside
    word: function (ctx, W, H, rand, el) {
      var text = el.getAttribute('data-text') || 'maja';
      var size = H * 0.9;
      ctx.font = size + 'px "Bagel Fat One", serif';
      var tw = ctx.measureText(text).width;
      if (tw > W * 0.96) { size = size * W * 0.96 / tw; ctx.font = size + 'px "Bagel Fat One", serif'; tw = ctx.measureText(text).width; }
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = 0.42;
      ctx.fillText(text, (W - tw) / 2, H * 0.55);
      ctx.globalAlpha = 1;
      ctx.lineWidth = Math.max(1.2, size / 40);
      ctx.strokeText(text, (W - tw) / 2, H * 0.55);
    }
  };

  /* ==========================================================
     RASTERISE: turn the drawing into a grid of characters
     ========================================================== */

  var BITS = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];

  function rasterise(piece) {
    var cols = piece.cols, rows = piece.rows;
    var W = cols * 2, H = rows * 4;
    var grid = new Array(cols * rows);

    if (piece.art === 'stars') {
      var rand = makeRandom(piece.seed);
      piece.twinkle = new Float32Array(cols * rows);
      for (var i = 0; i < grid.length; i++) {
        grid[i] = '';
        if (rand() < 0.007) { grid[i] = '*'; piece.twinkle[i] = rand() * Math.PI * 2; }
      }
      return grid;
    }

    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = ctx.strokeStyle = '#000';
    ctx.lineCap = ctx.lineJoin = 'round';
    if (piece.flip.indexOf('x') > -1) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    if (piece.flip.indexOf('y') > -1) { ctx.translate(0, H); ctx.scale(1, -1); }

    var draw = motifs[piece.art] || motifs.flourish;
    draw(ctx, W, H, makeRandom(piece.seed), piece.el);

    var data = ctx.getImageData(0, 0, W, H).data;
    for (var r = 0; r < rows; r++) {
      for (var col = 0; col < cols; col++) {
        var v = 0;
        for (var dy = 0; dy < 4; dy++) {
          for (var dx = 0; dx < 2; dx++) {
            var x = col * 2 + dx, y = r * 4 + dy;
            var alpha = data[(y * W + x) * 4 + 3] / 255;
            // solid → every dot, half-transparent → every other dot (mesh)
            if (alpha > 0.62 || (alpha > 0.2 && x % 2 === 0 && y % 2 === 0)) v |= BITS[dy][dx];
          }
        }
        grid[r * cols + col] = v ? String.fromCharCode(0x2800 + v) : '';
      }
    }
    return grid;
  }

  /* ==========================================================
     PIECES: one per .ascii element
     ========================================================== */

  function build(piece) {
    // clientWidth/Height = the real box size, ignoring any rotation or scaling
    var w = piece.el.clientWidth, h = piece.el.clientHeight;
    if (w < CELL_W * 2 || h < CELL_H * 2) return;
    if (w === piece.w && h === piece.h && piece.grid) return;
    piece.w = w; piece.h = h;
    piece.cols = Math.floor(w / CELL_W);
    piece.rows = Math.floor(h / CELL_H);
    piece.dpr = Math.min(window.devicePixelRatio || 1, 2);
    piece.canvas.width = w * piece.dpr;
    piece.canvas.height = h * piece.dpr;
    piece.grid = rasterise(piece);
    piece.heat = new Float32Array(piece.cols * piece.rows);
    piece.glyph = new Array(piece.cols * piece.rows);
    piece.color = toneColor(piece.tone);
    draw(piece, performance.now(), true);
  }

  function draw(piece, t, force) {
    var ctx = piece.ctx, grid = piece.grid;
    if (!grid) return;
    var cols = piece.cols, rows = piece.rows;
    var heat = piece.heat;
    var sway = !reduceMotion && !piece.still;
    var anyHeat = false;

    ctx.setTransform(piece.dpr, 0, 0, piece.dpr, 0, 0);
    ctx.clearRect(0, 0, piece.w, piece.h);
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.fillStyle = piece.color;

    var hot = [];
    for (var r = 0; r < rows; r++) {
      // each row drifts sideways a little, like fabric in a breeze
      var off = sway ? Math.sin(t * 0.0007 + r * 0.16 + piece.phase) * 2.2 : 0;
      var y = r * CELL_H;
      for (var c = 0; c < cols; c++) {
        var i = r * cols + c;
        var ch = grid[i];
        if (heat[i] > 0.04) { hot.push(i); anyHeat = true; continue; }
        if (!ch) continue;
        if (piece.twinkle) {
          if (reduceMotion) { ch = '✦'; }
          else {
            var k = (Math.sin(t * 0.0012 + piece.twinkle[i]) + 1) / 2;
            ch = TWINKLE[Math.floor(k * (TWINKLE.length - 1))];
            if (!ch) continue;
          }
        }
        ctx.fillText(ch, c * CELL_W + off, y);
      }
    }

    // scrambled characters near the mouse, in pink and red
    for (var h = 0; h < hot.length; h++) {
      var j = hot[h];
      if (!piece.glyph[j] || Math.random() < 0.25) {
        piece.glyph[j] = SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
      }
      ctx.globalAlpha = Math.min(1, heat[j] * 1.4);
      ctx.fillStyle = heat[j] > 0.55 ? piece.hotColor : piece.warmColor;
      ctx.fillText(piece.glyph[j], (j % cols) * CELL_W, Math.floor(j / cols) * CELL_H);
      heat[j] *= reduceMotion ? 0 : 0.92;
    }
    ctx.globalAlpha = 1;
    piece.anyHeat = anyHeat;
  }

  function heatUp(piece) {
    var rect = piece.el.getBoundingClientRect();
    var lx = pointer.x - rect.left, ly = pointer.y - rect.top;
    var R = 70;
    if (lx < -R || ly < -R || lx > rect.width + R || ly > rect.height + R) return;
    var c0 = Math.max(0, Math.floor((lx - R) / CELL_W)), c1 = Math.min(piece.cols - 1, Math.ceil((lx + R) / CELL_W));
    var r0 = Math.max(0, Math.floor((ly - R) / CELL_H)), r1 = Math.min(piece.rows - 1, Math.ceil((ly + R) / CELL_H));
    for (var r = r0; r <= r1; r++) {
      for (var c = c0; c <= c1; c++) {
        var dx = c * CELL_W + CELL_W / 2 - lx, dy = r * CELL_H + CELL_H / 2 - ly;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d > R) continue;
        var i = r * piece.cols + c;
        var v = 1 - d / R;
        // empty cells only sparkle now and then, so the shape stays readable
        if (!piece.grid[i] && Math.random() > 0.08) continue;
        if (v > piece.heat[i]) piece.heat[i] = v;
      }
    }
  }

  /* ---------- the animation loop (about 30 frames a second) ---------- */
  var last = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (t - last < 33) return;
    last = t;
    var moved = pointer.moved;
    pointer.moved = false;
    for (var i = 0; i < pieces.length; i++) {
      var p = pieces[i];
      // pieces inside an open pop-up (<dialog>) always count as visible
      if (!p.grid || !(p.visible || (p.dialog && p.dialog.open))) continue;
      if (moved) heatUp(p);
      if (!reduceMotion || p.anyHeat || moved) draw(p, t);
    }
  }

  function add(el) {
    if (el.__ascii) return;
    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    el.appendChild(canvas);
    var piece = {
      el: el,
      canvas: canvas,
      ctx: canvas.getContext('2d'),
      art: el.getAttribute('data-art') || 'flourish',
      tone: el.getAttribute('data-tone') || 'grey',
      seed: parseInt(el.getAttribute('data-seed') || '3', 10),
      flip: el.getAttribute('data-flip') || '',
      still: el.hasAttribute('data-still'),
      phase: Math.random() * 10,
      visible: false
    };
    piece.dialog = el.closest('dialog');
    piece.hotColor = toneColor('red');
    piece.warmColor = toneColor('pink');
    el.__ascii = piece;
    pieces.push(piece);
    io.observe(el);
    ro.observe(el);
    build(piece);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.__ascii.visible = e.isIntersecting; });
  }, { rootMargin: '100px' });

  // When boxes change size (window resized, pop-up opened), redraw them.
  // Changes are collected for 120ms first, so we don't redraw on every pixel.
  var resizeTimer;
  var waiting = new Set();
  var ro = new ResizeObserver(function (entries) {
    entries.forEach(function (e) { waiting.add(e.target); });
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      waiting.forEach(function (el) { if (el.__ascii) build(el.__ascii); });
      waiting.clear();
    }, 120);
  });

  window.addEventListener('pointermove', function (e) {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = true;
  }, { passive: true });

  function init(root) {
    (root || document).querySelectorAll('.ascii').forEach(add);
  }

  // Wait for the fonts so letters and Braille dots measure correctly
  var ready = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  ready.then(function () {
    init();
    requestAnimationFrame(loop);
  });

  // Draw (or redraw) all art inside one element right now,
  // e.g. when a pop-up opens: Ascii.refresh(dialog)
  function refresh(root) {
    root.querySelectorAll('.ascii').forEach(function (el) {
      if (!el.__ascii) add(el);
      else build(el.__ascii);
    });
  }

  window.Ascii = { init: init, refresh: refresh };
})();
