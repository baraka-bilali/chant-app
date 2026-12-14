/* Recueil CMP — site de téléchargement (v2.1.0) */
(function () {
  'use strict';

  // ---- Settings you may need to change ------------------------------------
  var CONFIG = {
    // Address of the web app (PWA) deployed on Vercel.
    pwaUrl: 'https://chant-app.vercel.app',
    // APK file served by this site (see site/downloads/).
    apkPath: '/downloads/recueil-cmp.apk',
    version: '2.1.0',
    apkSize: '25 Mo',
    whatsapp: '243980139630',
    email: 'techcmk11@gmail.com',
  };
  // --------------------------------------------------------------------------

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Links and texts from CONFIG ---------- */
  $$('[data-pwa]').forEach(function (a) { a.href = CONFIG.pwaUrl; });
  $$('[data-apk]').forEach(function (a) { a.href = CONFIG.apkPath; });
  $$('[data-apk-size]').forEach(function (el) { el.textContent = CONFIG.apkSize; });
  $$('[data-version]').forEach(function (el) { el.textContent = CONFIG.version; });
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  var subject = 'Recueil CMP — signaler un problème';
  $$('[data-whatsapp]').forEach(function (a) {
    a.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(subject);
  });
  $$('[data-email]').forEach(function (a) {
    a.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(subject);
  });
  try {
    var host = new URL(CONFIG.pwaUrl).host;
    var hostEl = $('#pwa-host');
    if (hostEl) hostEl.textContent = host + ' · aucune installation requise';
  } catch (e) {}

  /* ---------- Theme (light / dark / system) ---------- */
  var root = document.documentElement;
  var themeButtons = $$('[data-theme-choice]');
  function currentChoice() {
    var t = root.getAttribute('data-theme');
    return t === 'light' || t === 'dark' ? t : 'system';
  }
  function paintThemeButtons() {
    var c = currentChoice();
    themeButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-choice') === c)); });
  }
  themeButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-theme-choice');
      if (c === 'system') root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', c);
      try { localStorage.setItem('site_theme', c); } catch (e) {}
      paintThemeButtons();
    });
  });
  paintThemeButtons();

  /* ---------- Header ---------- */
  var header = $('.header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = $('#burger');
  var nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- QR codes ---------- */
  function qrSvg(text) {
    var qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    var n = qr.getModuleCount();
    var d = '';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges"><path fill="#0b1530" d="' + d + '"/></svg>';
  }
  function renderQr(id, text) {
    var el = document.getElementById(id);
    if (!el) return;
    try { el.innerHTML = qrSvg(text); } catch (e) { el.textContent = 'QR indisponible'; }
  }
  var apkAbsolute = new URL(CONFIG.apkPath, window.location.origin).href;
  renderQr('qr-apk', apkAbsolute);
  renderQr('qr-web', CONFIG.pwaUrl);

  /* ---------- "How to install" tabs ---------- */
  var howTabs = $$('[data-how]');
  howTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var key = tab.getAttribute('data-how');
      howTabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
      $$('[data-how-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-how-panel') !== key; });
    });
  });
  (function () {
    var ua = navigator.userAgent;
    var key = /iPhone|iPad|iPod/.test(ua) ? 'ios' : /Android/.test(ua) ? 'android' : /Mobi/.test(ua) ? 'ios' : 'desktop';
    var tab = $('[data-how="' + key + '"]');
    if (tab) tab.click();
  })();

  /* ==========================================================================
     Projection demo — same slide logic as the app (src/lib/slides.ts):
     title, then each verse followed by the chorus; verse by verse without chorus.
     ========================================================================== */
  var SONGS = {
    refrain: {
      number: 1,
      name: 'Seigneur donne-moi des ailes',
      collection: 'Chants d’ensemble',
      lyrics: [
        '1. Seigneur, donnes-moi des ailes', 'Pour m’élever par la foi', 'Jusqu’aux rives éternelles,', 'Où je vivrai près de toi.',
        'Refrain : C’est là-haut qu’est ma patrie', 'Là-haut, là-haut, je trouve mon Sauveur.', 'Ensemble aux sources de la vie', 'Abreuvons tous notre coeur.',
        '2. Loin du monde et de ses charmes,', 'Du péché, de la douleur,', 'Loin des pleurs et des alarmes,', 'Je veux m’élever, Seigneur.',
        '3. Fais-moi des ailes de flamme', 'Pour porter en ces bas lieux', 'Ton salut aux pauvres âmes', 'Qui périssent loin des cieux.',
      ].join('\n'),
      hint: 'Dans le recueil, le refrain n’est écrit qu’une fois. À la projection, il revient après chaque couplet.',
    },
    plain: {
      number: 13,
      name: 'Debout Sainte cohorte',
      collection: 'Chants d’ensemble',
      lyrics: [
        '1. Debout, Sainte cohorte', 'Soldat du Roi des rois!', 'Tenez d’une main forte', 'L’étendard de la croix',
        '2. La trompette résonne', 'Debout vaillants soldats !', 'L’immortelle couronne', 'Est le prix des combats.',
        '3. Debout pour la bataille,', 'Partez n’hésitez plus.', 'Pour que nul ne défaille,', 'Regardez à Jésus.',
      ].join('\n'),
      hint: 'Ce chant n’a pas de refrain : on passe simplement de couplet en couplet.',
    },
  };

  function parseLyrics(lyrics) {
    var blocks = [];
    lyrics.split('\n').forEach(function (line) {
      var v = /^(\d{1,2})\.\s?(.*)$/.exec(line);
      var c = /^Refrain : ?(.*)$/.exec(line);
      if (v) blocks.push({ kind: 'verse', number: Number(v[1]), lines: [v[2]] });
      else if (c) blocks.push({ kind: 'chorus', lines: [c[1]] });
      else {
        if (!blocks.length) blocks.push({ kind: 'text', lines: [] });
        blocks[blocks.length - 1].lines.push(line);
      }
    });
    return blocks.map(function (b) { return { kind: b.kind, number: b.number, text: b.lines.join('\n').trim() }; });
  }

  function buildSlides(lyrics) {
    var blocks = parseLyrics(lyrics);
    var first = blocks.filter(function (b) { return b.kind === 'chorus'; })[0];
    var current = first ? first.text : null;
    var slides = [{ kind: 'title' }];
    blocks.forEach(function (b, i) {
      if (b.kind === 'text') { if (b.text) slides.push({ kind: 'text', text: b.text }); return; }
      if (b.kind === 'chorus') return;
      slides.push({ kind: 'verse', number: b.number, text: b.text });
      var next = blocks[i + 1];
      if (next && next.kind === 'chorus') current = next.text;
      if (current) slides.push({ kind: 'chorus', text: current });
    });
    return slides;
  }

  var ICON = {
    prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };

  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  /** Text size in container-width units so that the slide fits (same idea as the app). */
  function fitSize(text) {
    var lines = text.split('\n');
    var longest = lines.reduce(function (m, l) { return Math.max(m, l.length); }, 1);
    var byHeight = (36 / (lines.length * 1.28)) * 0.94;
    var byWidth = 86 / (0.55 * longest);
    return Math.max(2.4, Math.min(6.2, byHeight, byWidth));
  }

  function createDemo(deviceEl, opts) {
    var screen = $('.screen', deviceEl);
    var state = { song: 'refrain', index: 0, scale: 1, mode: 'dark' };
    var slides = [];
    var timer = null;
    var onChange = opts.onChange || function () {};

    screen.innerHTML =
      '<span class="s-label" aria-hidden="true"></span>' +
      '<div class="slide" aria-live="polite"></div>' +
      '<button type="button" class="tap tap-prev" aria-label="Diapositive précédente"></button>' +
      '<button type="button" class="tap tap-next" aria-label="Diapositive suivante"></button>' +
      '<div class="pbar">' +
      '<span class="p-info"></span>' +
      '<div class="p-mid">' +
      '<button type="button" data-a="prev" aria-label="Précédent">' + ICON.prev + '</button>' +
      '<span class="p-count"></span>' +
      '<button type="button" data-a="next" aria-label="Suivant">' + ICON.next + '</button>' +
      '</div>' +
      '<div class="p-right">' +
      '<button type="button" data-a="smaller" aria-label="Réduire le texte">A−</button>' +
      '<button type="button" data-a="bigger" aria-label="Agrandir le texte">A+</button>' +
      '<button type="button" data-a="theme" aria-label="Changer le thème"></button>' +
      '<button type="button" data-a="close" aria-label="Revenir au titre">' + ICON.close + '</button>' +
      '</div></div>';

    var labelEl = $('.s-label', screen);
    var slideEl = $('.slide', screen);
    var infoEl = $('.p-info', screen);
    var countEl = $('.p-count', screen);
    var themeBtn = $('[data-a="theme"]', screen);
    var prevBtn = $('[data-a="prev"]', screen);
    var nextBtn = $('[data-a="next"]', screen);

    function render(animate) {
      var song = SONGS[state.song];
      var s = slides[state.index];
      screen.setAttribute('data-mode', state.mode);
      screen.style.setProperty('--scale', String(state.scale));
      themeBtn.innerHTML = state.mode === 'dark' ? ICON.sun : ICON.moon;

      slideEl.className = 'slide' + (s.kind === 'chorus' ? ' is-chorus' : '');
      if (s.kind === 'title') {
        slideEl.innerHTML =
          '<div class="s-num">' + song.number + '</div>' +
          '<div class="s-title" style="font-size:' + (Math.max(3.2, Math.min(5.6, 86 / (0.55 * song.name.length))) * state.scale).toFixed(2) + 'cqw">' + escapeHtml(song.name) + '</div>' +
          '<div class="s-sub">' + escapeHtml(song.collection) + '</div>';
        labelEl.textContent = '';
        labelEl.className = 's-label';
      } else {
        slideEl.innerHTML = '<div class="s-text" style="--fs:' + fitSize(s.text).toFixed(2) + '">' + escapeHtml(s.text) + '</div>';
        labelEl.textContent = s.kind === 'verse' ? String(s.number) : s.kind === 'chorus' ? 'Refrain' : '';
        labelEl.className = 's-label' + (s.kind === 'chorus' ? ' is-chorus' : '');
      }
      if (animate && !reduceMotion) { void slideEl.offsetWidth; slideEl.classList.add('swap'); }

      infoEl.textContent = song.number + ' · ' + song.name;
      countEl.textContent = (state.index + 1) + ' / ' + slides.length;
      prevBtn.disabled = state.index === 0;
      nextBtn.disabled = state.index === slides.length - 1;
      onChange(state, slides);
    }

    function setSong(key) {
      state.song = key;
      state.index = 0;
      slides = buildSlides(SONGS[key].lyrics);
      render(true);
    }
    function go(i, byUser) {
      if (byUser) stop();
      state.index = Math.max(0, Math.min(slides.length - 1, i));
      render(true);
    }
    function step() {
      // Autoplay: loop back to the title at the end.
      state.index = state.index >= slides.length - 1 ? 0 : state.index + 1;
      render(true);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function play() {
      if (reduceMotion || timer) return;
      timer = setInterval(step, opts.interval || 3200);
    }

    screen.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      if (t.classList.contains('tap-prev')) return go(state.index - 1, true);
      if (t.classList.contains('tap-next')) return go(state.index + 1, true);
      var a = t.getAttribute('data-a');
      if (!a) return;
      stop();
      if (a === 'prev') go(state.index - 1, true);
      else if (a === 'next') go(state.index + 1, true);
      else if (a === 'close') go(0, true);
      else if (a === 'smaller') { state.scale = Math.max(0.6, Math.round((state.scale - 0.1) * 10) / 10); render(false); }
      else if (a === 'bigger') { state.scale = Math.min(1.5, Math.round((state.scale + 0.1) * 10) / 10); render(false); }
      else if (a === 'theme') { state.mode = state.mode === 'dark' ? 'light' : 'dark'; render(false); }
    });

    setSong('refrain');
    return { setSong: setSong, go: go, play: play, stop: stop, state: state, getSlides: function () { return slides; } };
  }

  /* Hero: small automatic demo */
  var heroEl = $('[data-demo="hero"]');
  var hero = heroEl ? createDemo(heroEl, { interval: 2800 }) : null;
  if (hero) {
    hero.go(1, false);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) hero.play(); else hero.stop(); });
      }, { threshold: 0.3 }).observe(heroEl);
    } else { hero.play(); }
  }

  /* Projection section: interactive demo with the order of slides */
  var mainEl = $('[data-demo="main"]');
  if (mainEl) {
    var orderList = $('#order-list');
    var orderHint = $('#order-hint');
    var segButtons = $$('[data-song]');
    var built = '';
    var main = createDemo(mainEl, {
      interval: 3400,
      onChange: function (state, slides) {
        var key = state.song + ':' + slides.length;
        if (built !== key) {
          built = key;
          orderList.innerHTML = '';
          slides.forEach(function (s, i) {
            var li = document.createElement('li');
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = s.kind === 'title' ? 'Titre' : s.kind === 'verse' ? 'Couplet ' + s.number : 'Refrain';
            if (s.kind === 'chorus') b.className = 'is-chorus';
            b.addEventListener('click', function () { mainApi().go(i, true); });
            li.appendChild(b);
            orderList.appendChild(li);
          });
          orderHint.textContent = SONGS[state.song].hint;
        }
        $$('button', orderList).forEach(function (b, i) {
          if (i === state.index) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
      },
    });
    var mainApi = function () { return main; };
    segButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        segButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        main.stop();
        main.setSong(btn.getAttribute('data-song'));
        main.play();
      });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) main.play(); else main.stop(); });
      }, { threshold: 0.4 }).observe(mainEl);
    }
  }

  /* ---------- Feature explorer ---------- */
  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    book: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13C17 4 14 4.5 12 6z"/><path d="M12 6v13"/>',
    text: '<path d="M4 19l5-14 5 14M6 14h6M17 9v8M13.5 12.5h7"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',
    wifi: '<path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01M3 3l18 18"/>',
    hash: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
    bookmark: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
    menu: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
    size: '<path d="M3 19l4.5-12L12 19M4.7 14.5h5.6M15 19l3-8 3 8M16 16.5h4"/>',
  };
  var FEATURES = [
    { icon: 'book', label: 'Vos recueils', img: 'collections-dark.png',
      title: 'Choisissez votre recueil',
      desc: 'Dès l’ouverture, vos recueils sont présentés comme de vrais livres : Chants d’ensemble (747 chants), Recueil CMP English (240 chants), et bientôt le Recueil Chorale.',
      points: ['747 chants d’ensemble et 240 chants anglais déjà disponibles', 'Recueil Chorale Tome 1 : bientôt', 'D’autres recueils pourront s’ajouter'] },
    { icon: 'search', label: 'Recherche intelligente', img: 'search.png',
      title: 'Le titre d’abord, puis les paroles',
      desc: 'Tapez quelques mots : les chants dont le titre correspond s’affichent en premier. Un bouton vous propose ensuite de chercher aussi dans les paroles.',
      points: ['Les titres passent avant les paroles', 'Sans tenir compte des accents ni des majuscules', 'Un bouton ✕ pour tout effacer d’un geste'] },
    { icon: 'hash', label: 'Page des numéros', img: 'numbers-dark.png',
      title: 'Allez droit au numéro',
      desc: 'Le bouton 123, à côté de la recherche, ouvre la grille de tous les numéros : 001, 002, 003… Touchez-en un et le chant s’ouvre.',
      points: ['Comme dans le recueil papier', 'Un seul toucher pour ouvrir le chant', 'Idéal pour suivre l’assemblée'] },
    { icon: 'text', label: 'Lecture confortable', img: 'song-dark.png',
      title: 'Des paroles claires, faites pour chanter',
      desc: 'Le numéro en en-tête, les couplets numérotés et le refrain mis en valeur, écrit une seule fois pour garder la page courte. Le bouton Projeter le remet après chaque couplet.',
      points: ['Couplets numérotés', 'Refrain encadré, sans répétitions inutiles', 'Bouton Projeter juste au-dessus des paroles'] },
    { icon: 'size', label: 'Taille du texte', img: 'song-big.png',
      title: 'Agrandissez le texte selon vos yeux',
      desc: 'Deux boutons, A- et A+, pour lire confortablement, de près comme à distance.',
      points: ['De petit à très grand', 'Le numéro de couplet suit la taille', 'Votre choix est mémorisé'] },
    { icon: 'list', label: 'Playlists', img: 'picker.png',
      title: 'Préparez vos cultes et vos veillées',
      desc: 'Touchez l’icône playlist en haut de la page d’un chant pour l’ajouter à une liste : culte du dimanche, veillée de prière, louange en famille…',
      points: ['Créez autant de listes que vous voulez', 'L’icône change quand le chant est déjà dans une liste', 'Enregistrées sur votre téléphone'] },
    { icon: 'bookmark', label: 'Favoris', img: 'favorites.png',
      title: 'Gardez vos chants préférés',
      desc: 'Touchez le marque-page sur un chant pour le garder. Retrouvez tous vos favoris d’un seul geste depuis la barre du haut.',
      points: ['Un marque-page sur chaque chant', 'Liste de favoris toujours à portée de main', 'Retirez un chant en un toucher'] },
    { icon: 'menu', label: 'Menu et langues', img: 'languages.png',
      title: 'Un menu simple, en trois langues',
      desc: 'Le menu ⋮ regroupe la langue, le thème, le partage, l’aide et le contact. L’application s’affiche en français, English ou Lingala.',
      points: ['Interface en français, anglais et lingala', 'Partager l’application en un geste', 'Astuces et contact intégrés'] },
    { icon: 'moon', label: 'Clair ou sombre', img: 'song-light.png',
      title: 'Lisible de jour comme de nuit',
      desc: 'Passez du thème clair au thème sombre d’un simple toucher, sans flash blanc, pour ne pas fatiguer les yeux.',
      points: ['Thème clair ou sombre', 'Idéal pour les veillées', 'Votre préférence est mémorisée'] },
    { icon: 'wifi', label: 'Sans internet', img: 'offline.png',
      title: 'Aucune connexion nécessaire',
      desc: 'Tous les chants sont déjà dans l’application. Lisez-les et projetez-les partout, sans forfait.',
      points: ['Fonctionne hors ligne', 'Rien à charger ni à attendre', 'Parfait à l’église ou en voyage'] },
  ];

  var tabsEl = $('#tabs');
  var stageA = $('#stage-a');
  var stageB = $('#stage-b');
  var stageText = $('#stage-text');
  var titleEl = $('#stage-title');
  var descEl = $('#stage-desc');
  var pointsEl = $('#stage-points');
  var current = 0;
  var timer = null;
  var userTookOver = false;
  var tabButtons = [];

  function svgIcon(name) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  FEATURES.forEach(function (f, i) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab';
    btn.setAttribute('role', 'tab');
    btn.id = 'tab-' + i;
    btn.innerHTML = '<span class="ico">' + svgIcon(f.icon) + '</span><span>' + f.label + '</span><span class="bar"></span>';
    btn.addEventListener('click', function () { userTookOver = true; stopTimer(); show(i); });
    tabsEl.appendChild(btn);
    tabButtons.push(btn);
    var pre = new Image();
    pre.src = '/images/shots/' + f.img;
  });

  var showingA = true;
  function show(i) {
    current = i;
    var f = FEATURES[i];
    tabButtons.forEach(function (b, k) {
      var on = k === i;
      b.setAttribute('aria-selected', String(on));
      b.setAttribute('tabindex', on ? '0' : '-1');
      b.classList.remove('run');
      if (on && !userTookOver && !reduceMotion) { void b.offsetWidth; b.classList.add('run'); }
    });
    var incoming = showingA ? stageB : stageA;
    var outgoing = showingA ? stageA : stageB;
    incoming.src = '/images/shots/' + f.img;
    incoming.classList.add('is-on');
    outgoing.classList.remove('is-on');
    showingA = !showingA;

    titleEl.textContent = f.title;
    descEl.textContent = f.desc;
    pointsEl.innerHTML = f.points.map(function (p) { return '<li>' + p + '</li>'; }).join('');
    stageText.classList.remove('swap');
    void stageText.offsetWidth;
    stageText.classList.add('swap');
  }

  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function startTimer() {
    if (reduceMotion || userTookOver || timer) return;
    timer = setInterval(function () { show((current + 1) % FEATURES.length); }, 6000);
  }

  tabsEl.setAttribute('role', 'tablist');
  tabsEl.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    userTookOver = true; stopTimer();
    var dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    var next = (current + dir + FEATURES.length) % FEATURES.length;
    show(next);
    tabButtons[next].focus();
  });

  stageA.classList.remove('is-on');
  stageB.classList.remove('is-on');
  showingA = false; // first call fills stage A
  show(0);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) startTimer(); else stopTimer(); });
    }, { threshold: 0.35 }).observe($('#explorer'));
  }

  /* ---------- Reveal on scroll + count up ---------- */
  var revealTargets = $$('.section h2, .section-lead, .stat, .card, .family-art, .family-copy, .offline-art, .offline-copy, .faq details, .contact-card, .explorer, .pfeature, .bigscreen, .release, .steps-big li');
  if ('IntersectionObserver' in window && !reduceMotion) {
    revealTargets.forEach(function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
        var num = $('[data-count]', en.target);
        if (num) countUp(num);
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var start = performance.now();
    var dur = 1100;
    function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
