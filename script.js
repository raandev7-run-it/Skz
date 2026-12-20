var DARK = {
  bg: 'radial-gradient(ellipse at 12% 0%, #30111f 0%, #170d18 46%, #100d17 100%)',
  cardBg: 'rgba(24,17,28,0.82)',
  navBg: 'rgba(15,11,18,0.84)',
  accent: '#ff3d64'
};
var LIGHT = {
  bg: 'radial-gradient(ellipse at 12% 0%, #592035 0%, #261522 48%, #15111b 100%)',
  cardBg: 'rgba(255,255,255,0.08)',
  navBg: 'rgba(24,16,26,0.87)',
  accent: '#ff7086'
};

function applyTheme(isLight) {
  var t = isLight ? LIGHT : DARK;
  var b = document.body;
  b.style.background = t.bg;
  b.style.setProperty('--card-bg', t.cardBg);
  b.style.setProperty('--navbar-bg', t.navBg);
  b.style.setProperty('--accent', t.accent);
  b.style.setProperty('--card-border', isLight ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.09)');
  b.style.setProperty('--text-subtle', isLight ? '#e2c2cc' : '#a697a5');
  b.style.setProperty('--glass-body-bg', isLight ? 'rgba(24,16,26,0.72)' : 'rgba(22,16,25,0.92)');
  b.style.setProperty('--glass-body-border', isLight ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.09)');
  b.style.setProperty('--accent-glow', isLight ? 'rgba(255,112,134,0.25)' : 'rgba(255,61,100,0.28)');
  b.style.setProperty('--cool-accent', isLight ? '#bdc0ff' : '#8b90ff');
  document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
  var btn = document.getElementById('theme-btn');
  if (btn) btn.textContent = isLight ? '🌙' : '☀️';
}

function toggleTheme() {
  var isLight = document.documentElement.getAttribute('data-theme') !== 'light';
  applyTheme(isLight);
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
}

function toggleMenu() {
  var overlay = document.getElementById('overlay');
  overlay.classList.toggle('active');
}

// Duplicate the album cards at runtime so the long marquee loops smoothly
// without making the homepage HTML twice as large.
var albumSets = document.querySelectorAll('.album-set');
if (albumSets.length > 1 && albumSets[1].children.length === 0) {
  albumSets[1].innerHTML = albumSets[0].innerHTML;
}

function initCarousel(id) {
  var viewport = document.getElementById(id);
  if (!viewport) return;

  var track = viewport.querySelector('.marquee-track, .album-marquee-track');
  if (!track) return;

  var pausedUntil = 0;
  var isPointerDown = false;
  var pointerStartX = 0;
  var scrollStart = 0;
  var lastTime = 0;
  var speed = id === 'albums-carousel' ? 0.22 : 0.16;

  function pauseBriefly() {
    pausedUntil = performance.now() + 4200;
  }

  viewport.addEventListener('pointerdown', function (event) {
    isPointerDown = true;
    pointerStartX = event.clientX;
    scrollStart = viewport.scrollLeft;
    pauseBriefly();
    viewport.setPointerCapture(event.pointerId);
  });

  viewport.addEventListener('pointermove', function (event) {
    if (!isPointerDown) return;
    viewport.scrollLeft = scrollStart - (event.clientX - pointerStartX);
  });

  viewport.addEventListener('pointerup', function () {
    isPointerDown = false;
  });

  viewport.addEventListener('pointercancel', function () {
    isPointerDown = false;
  });

  viewport.addEventListener('wheel', pauseBriefly, { passive: true });
  viewport.addEventListener('touchstart', pauseBriefly, { passive: true });

  function loop(time) {
    if (!lastTime) lastTime = time;
    var elapsed = Math.min(time - lastTime, 50);
    lastTime = time;

    if (!isPointerDown && time > pausedUntil && viewport.scrollWidth > viewport.clientWidth) {
      viewport.scrollLeft += elapsed * speed;
      var halfway = (viewport.scrollWidth - viewport.clientWidth) / 2;
      if (halfway > 0 && viewport.scrollLeft >= halfway) viewport.scrollLeft = 0;
    }
    window.requestAnimationFrame(loop);
  }

  window.requestAnimationFrame(loop);
}

document.querySelectorAll('.carousel-btn').forEach(function (button) {
  button.addEventListener('click', function () {
    var viewport = document.getElementById(button.dataset.carousel);
    if (!viewport) return;
    viewport.scrollBy({
      left: Number(button.dataset.direction) * Math.min(viewport.clientWidth * 0.72, 520),
      behavior: 'smooth'
    });
    viewport.focus({ preventScroll: true });
  });
});

initCarousel('members-carousel');
initCarousel('albums-carousel');

function startStayMemoryGame() {
  var grid = document.getElementById('stay-game-grid');
  if (!grid) return;

  var members = [
    { name: 'Bang Chan', image: './attached_assets/bang-chan-blond-tattoo.png' },
    { name: 'Lee Know', image: './attached_assets/lee-know-phone-booth.png' },
    { name: 'Changbin', image: './attached_assets/side-looking-closeup.png' },
    { name: 'Hyunjin', image: './attached_assets/hyunjin-flowers.png' },
    { name: 'Han', image: './attached_assets/turquoise-leaning-portrait.png' },
    { name: 'Felix', image: './attached_assets/felix-blond-bandana.png' },
    { name: 'Seungmin', image: './attached_assets/face-stickers-portrait.png' },
    { name: 'I.N', image: './attached_assets/white-jersey-portrait.png' }
  ];
  var firstCard = null;
  var secondCard = null;
  var locked = false;
  var moves = 0;
  var pairs = 0;
  var moveCounter = document.getElementById('game-moves');
  var pairCounter = document.getElementById('game-pairs');
  var gameMessage = document.getElementById('game-message');
  var resetButton = document.getElementById('game-reset');
  var resolveTimer = 0;
  var revealTimer = 0;

  function createCards() {
    window.clearTimeout(resolveTimer);
    window.clearTimeout(revealTimer);
    firstCard = null;
    secondCard = null;
    locked = false;
    moves = 0;
    pairs = 0;
    moveCounter.textContent = '0';
    pairCounter.textContent = '0 / 8';
    gameMessage.textContent = 'Your next favorite is one flip away.';

    var cards = members.concat(members).map(function (member, index) {
      return { name: member.name, image: member.image, key: member.name + '-' + index };
    });
    for (var i = cards.length - 1; i > 0; i--) {
      var randomIndex = Math.floor(Math.random() * (i + 1));
      var card = cards[i];
      cards[i] = cards[randomIndex];
      cards[randomIndex] = card;
    }

    grid.innerHTML = cards.map(function (card, index) {
      return '<button class="memory-card" type="button" data-member="' + card.name + '" data-card-key="' + card.key + '" aria-label="Face-down photo card ' + (index + 1) + ' of 16">' +
        '<span class="memory-card-inner">' +
          '<span class="memory-card-face memory-card-back" aria-hidden="true"><span class="card-back-logo">SKZ</span><span class="card-back-star">✳</span><span class="card-back-caption">STAY<br>GOLD</span></span>' +
          '<span class="memory-card-face memory-card-front" aria-hidden="true"><img src="' + card.image + '" alt=""><span class="memory-card-name">' + card.name + '</span></span>' +
        '</span>' +
      '</button>';
    }).join('');
  }

  function selectCard(card) {
    if (locked || card.classList.contains('is-flipped') || card.classList.contains('is-matched')) return;

    card.classList.add('is-flipped');
    card.setAttribute('aria-label', card.dataset.member + ' photo card');

    if (!firstCard) {
      firstCard = card;
      gameMessage.textContent = card.dataset.member + ' — find their matching card.';
      return;
    }

    secondCard = card;
    moves += 1;
    moveCounter.textContent = String(moves);
    locked = true;

    if (firstCard.dataset.member === secondCard.dataset.member) {
      firstCard.classList.add('is-matched');
      secondCard.classList.add('is-matched');
      firstCard.setAttribute('aria-label', 'Matched photo card: ' + firstCard.dataset.member);
      secondCard.setAttribute('aria-label', 'Matched photo card: ' + secondCard.dataset.member);
      pairs += 1;
      pairCounter.textContent = pairs + ' / 8';

      revealTimer = window.setTimeout(function () {
        firstCard = null;
        secondCard = null;
        locked = false;
        if (pairs === members.length) {
          gameMessage.textContent = 'All 8 members matched in ' + moves + (moves === 1 ? ' move' : ' moves') + '. SKZ, STAY together.';
        } else {
          gameMessage.textContent = 'A perfect match. Find your next pair.';
        }
      }, 360);
      return;
    }

    gameMessage.textContent = 'Not a match this time. Flip again.';
    resolveTimer = window.setTimeout(function () {
      firstCard.classList.remove('is-flipped');
      secondCard.classList.remove('is-flipped');
      firstCard.setAttribute('aria-label', 'Face-down photo card');
      secondCard.setAttribute('aria-label', 'Face-down photo card');
      firstCard = null;
      secondCard = null;
      locked = false;
    }, 850);
  }

  grid.addEventListener('click', function (event) {
    var card = event.target.closest('.memory-card');
    if (card) selectCard(card);
  });

  resetButton.addEventListener('click', createCards);
  createCards();
}

startStayMemoryGame();

// Run immediately — script is at bottom of body so DOM is ready
applyTheme(localStorage.getItem('theme') === 'light');
