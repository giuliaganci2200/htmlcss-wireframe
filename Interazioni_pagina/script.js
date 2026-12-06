document.addEventListener('DOMContentLoaded', () => {
  initHeroGallery();
  initChecklist();
  initContactModal();
  initRoomMap();
});

/* Galleria Hero con tasti laterali e sfumatura sui bordi tagliati */
function initHeroGallery() {
  const gallery = document.getElementById('heroGallery');
  const prevBtn = document.querySelector('.hero-prev');
  const nextBtn = document.querySelector('.hero-next');
  if (!gallery || !prevBtn || !nextBtn) return;

  function getStep() {
    const firstImg = gallery.querySelector('img');
    return firstImg ? firstImg.offsetWidth + 20 : gallery.clientWidth * 0.6;
  }

  function updateFade() {
    const maxScroll = gallery.scrollWidth - gallery.clientWidth;
    gallery.classList.toggle('fade-left', gallery.scrollLeft > 12);
    gallery.classList.toggle('fade-right', gallery.scrollLeft < maxScroll - 12);
  }

  prevBtn.addEventListener('click', () => {
    if (gallery.scrollLeft <= 10) {
      gallery.scrollTo({ left: gallery.scrollWidth, behavior: 'smooth' });
    } else {
      gallery.scrollBy({ left: -getStep(), behavior: 'smooth' });
    }
  });

  nextBtn.addEventListener('click', () => {
    if (gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 10) {
      gallery.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      gallery.scrollBy({ left: getStep(), behavior: 'smooth' });
    }
  });

  gallery.addEventListener('scroll', updateFade, { passive: true });
  window.addEventListener('resize', updateFade);
  updateFade();
}

/* Checklist interattiva: aggiorna stato Completato / Da fare */
function initChecklist() {
  const items = document.querySelectorAll('.checklist li');
  if (!items.length) return;

  const STORAGE_KEY = 'devfest2026_interazioni_checklist';

  function applyState(li, isDone) {
    li.classList.toggle('check-done', isDone);
    li.classList.toggle('check-todo', !isDone);
    li.setAttribute('aria-pressed', String(isDone));

    const pill = li.querySelector('.status-pill');
    if (pill) {
      pill.textContent = isDone ? '✓ Completato' : '✗ Da fare';
    }
  }

  function saveStates() {
    try {
      const states = Array.from(items).map((li) => li.classList.contains('check-done'));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(states));
    } catch (_) {
      // Ignora errori di storage
    }
  }

  // Ripristina eventuali stati salvati
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === items.length) {
        items.forEach((li, index) => applyState(li, Boolean(parsed[index])));
      }
    }
  } catch (_) {
    // Ignora errori di storage
  }

  items.forEach((li) => {
    function toggleItem() {
      const nextDone = !li.classList.contains('check-done');
      applyState(li, nextDone);
      saveStates();
    }

    li.addEventListener('click', toggleItem);
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleItem();
      }
    });
  });
}

/* Bottone e Modale Contattaci */
function initContactModal() {
  const openBtn = document.getElementById('contactOpenBtn');
  const modal = document.getElementById('contactModal');
  const closeBtn = document.getElementById('contactCloseBtn');
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('contactFeedback');
  const nameInput = document.getElementById('contactFullName');
  if (!openBtn || !modal || !closeBtn || !form || !feedback) return;

  function openModal() {
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    feedback.hidden = true;
    form.hidden = false;
    if (nameInput) nameInput.focus();
  }

  function closeModal() {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
  }

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = nameInput ? nameInput.value.trim() : '';
    feedback.textContent = `Grazie ${fullName || 'per averci scritto'}! Il tuo messaggio è stato inviato.`;
    form.reset();
    form.hidden = true;
    feedback.hidden = false;
  });
}

/* Piantina geometrica delle sale (Pop-up SVG) */
function initRoomMap() {
  const roomBtns = document.querySelectorAll('.room-btn');
  const modal = document.getElementById('mapModal');
  const closeBtn = document.getElementById('mapCloseBtn');
  const titleEl = document.getElementById('mapModalTitle');
  const directionsEl = document.getElementById('mapDirections');
  const mapRooms = document.querySelectorAll('.svg-room');
  const mapRoutes = document.querySelectorAll('.svg-route');
  if (!roomBtns.length || !modal || !closeBtn || !titleEl || !directionsEl) return;

  const roomInfo = {
    'Main Stage': 'Piano Terra · Area Centrale — Segui il percorso dall’ingresso fino al palco principale.',
    'Sala A': 'Piano Terra · Ala Est — Percorri il corridoio verso destra fino alla prima porta.',
    'Sala B': 'Piano Terra · Ala Ovest — Prosegui lungo il corridoio verso destra e svolta sul lato sud.'
  };

  function selectRoom(roomName) {
    titleEl.textContent = `Piantina della venue — ${roomName}`;
    directionsEl.textContent = roomInfo[roomName] || '';
    mapRooms.forEach((el) => {
      el.classList.toggle('active', el.dataset.room === roomName);
    });
    mapRoutes.forEach((route) => {
      route.classList.toggle('active', route.dataset.route === roomName);
    });
  }

  function openMap(roomName) {
    selectRoom(roomName);
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
  }

  function closeMap() {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
  }

  roomBtns.forEach((btn) => {
    btn.addEventListener('click', () => openMap(btn.dataset.room));
  });

  mapRooms.forEach((roomEl) => {
    roomEl.addEventListener('click', () => selectRoom(roomEl.dataset.room));
    roomEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectRoom(roomEl.dataset.room);
      }
    });
  });

  closeBtn.addEventListener('click', closeMap);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeMap();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeMap();
  });
}
