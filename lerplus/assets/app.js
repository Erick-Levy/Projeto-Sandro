/* ─── Ler+ — app.js ─────────────────────────────────
   Lógica principal: navegação, cards, filtros,
   favoritos (em memória), modal e perfil IA.
──────────────────────────────────────────────────── */

/* ── Metadados dos perfis IA (do MC.py) ── */
const CAT_META = {
  "Arquitetura de Mundos": {
    icon: "🏰",
    desc: "Universos épicos onde a magia dita as regras. Dragões, heróis e jornadas fantásticas.",
    keywords: "fantasy magic epic wizard hero dragon witch spell mythology legend kingdom quest enchanted fairy"
  },
  "Heroína Visual": {
    icon: "🎨",
    desc: "Ação em cada traço. Humor e aventura ganham vida através de quadrinhos e ilustrações vibrantes.",
    keywords: "comic graphic novel illustrated cartoon superhero hero villain adventure funny humor panels visual manga"
  },
  "Guardiã dos Sonhos": {
    icon: "🌙",
    desc: "Narrativas suaves e acolhedoras para acalmar a mente. Conteúdo educativo e lúdico.",
    keywords: "bedtime sleep dream calm school workbook preschool flashcard learning activity tracing skills"
  },
  "Detetive das Sombras": {
    icon: "🔍",
    desc: "Pistas, segredos e suspense. Mistérios que prendem do início ao fim.",
    keywords: "mystery detective thriller suspense secret crime investigation clue whodunit evidence spy dark"
  }
};

/* ── Estado global ── */
let favs = [];          // IDs dos livros favoritos (memória)
let currentModal = null;
let currentCat   = '';

/* ══════════════════════════════════════════════════
   NAVEGAÇÃO
══════════════════════════════════════════════════ */
function goPage(p) {
  document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
  document.getElementById('page-' + p).classList.add('active');

  const navOrder = ['home', 'biblioteca', 'categorias', 'perfil', 'favoritos'];
  document.querySelectorAll('nav button').forEach((btn, i) => {
    btn.classList.toggle('active', navOrder[i] === p);
  });

  const renderers = {
    home:       renderHome,
    biblioteca: renderBib,
    categorias: renderCat,
    perfil:     renderPerfil,
    favoritos:  renderFavs
  };
  renderers[p]?.();
  window.scrollTo(0, 0);
}

/* ══════════════════════════════════════════════════
   FAVORITOS
══════════════════════════════════════════════════ */
function toggleFav(id, e) {
  if (e) e.stopPropagation();
  const idx = favs.indexOf(id);
  idx === -1 ? favs.push(id) : favs.splice(idx, 1);
  updateFavCount();
  // Atualiza todos os botões desse livro na página
  document.querySelectorAll(`[data-fav="${id}"]`).forEach(btn => {
    btn.classList.toggle('on', favs.includes(id));
  });
}

function updateFavCount() {
  const el = document.getElementById('favCount');
  el.textContent = favs.length;
  el.style.display = favs.length ? '' : 'none';
}

/* ══════════════════════════════════════════════════
   RENDERIZAÇÃO DE CARD
══════════════════════════════════════════════════ */
function makeCard(book, delay = 0) {
  const isFav = favs.includes(book.id);
  const catLabel = (CAT_META[book.category]?.icon || '') + ' ' + (book.category || '').split(' ')[0];

  return `
    <article class="card" style="animation-delay:${delay}ms" onclick="openModal(${book.id})">
      <div class="card-img">
        <img src="${book.img}" alt="${escHtml(book.name)}" loading="lazy"/>
        <button
          class="fav-btn ${isFav ? 'on' : ''}"
          data-fav="${book.id}"
          onclick="toggleFav(${book.id}, event)"
          title="${isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}"
          aria-label="${isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}"
        >
          <svg viewBox="0 0 24 24">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06
                     a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78
                     1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
        <span class="cat-badge">${catLabel}</span>
      </div>
      <div class="card-body">
        <div class="card-title">${escHtml(book.name)}</div>
        <div class="card-author">${escHtml(book.author)}</div>
        <div class="card-meta">
          <span class="rating">★ ${book.rating.toFixed(1)}</span>
          <span class="price">${book.price || 'Grátis'}</span>
        </div>
        <button class="btn-card" onclick="event.stopPropagation(); openModal(${book.id})">
          Ver detalhes
        </button>
      </div>
    </article>`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ══════════════════════════════════════════════════
   HOME
══════════════════════════════════════════════════ */
function renderHome() {
  // Top 8 por rating
  const top = [...BOOKS].sort((a, b) => b.rating - a.rating).slice(0, 8);
  document.getElementById('topRated').innerHTML =
    top.map((b, i) => makeCard(b, i * 40)).join('');

  // Cards de categorias
  document.getElementById('catCards').innerHTML =
    Object.entries(CAT_META).map(([name, meta]) => {
      const count = BOOKS.filter(b => b.category === name).length;
      return `
        <div class="cat-card" onclick="goPage('categorias'); setTimeout(() => filterCat('${name}'), 50)">
          <div class="cat-card-icon">${meta.icon}</div>
          <div class="cat-card-name">${name}</div>
          <div class="cat-card-count">${count} livros</div>
        </div>`;
    }).join('');
}

/* ─── Search dropdown (hero) ── */
function heroSearchFn() {
  const q = document.getElementById('heroSearch').value.trim().toLowerCase();
  const drop = document.getElementById('heroDrop');
  if (!q) { drop.classList.remove('open'); return; }

  const results = BOOKS
    .filter(b => b.name.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
    .slice(0, 5);

  if (!results.length) {
    drop.innerHTML = '<div class="s-item"><div><span>Nenhum resultado encontrado.</span></div></div>';
  } else {
    drop.innerHTML = results.map(b => `
      <div class="s-item" onclick="openModal(${b.id})">
        <img src="${b.img}" alt="${escHtml(b.name)}"/>
        <div>
          <strong>${escHtml(b.name)}</strong>
          <span>${escHtml(b.author)} · ${b.category}</span>
        </div>
      </div>`).join('');
  }
  drop.classList.add('open');
}

/* ══════════════════════════════════════════════════
   BIBLIOTECA
══════════════════════════════════════════════════ */
function renderBib() { filterBib(); }

function filterBib() {
  const q    = (document.getElementById('bibSearch')?.value || '').toLowerCase();
  const cat  = document.getElementById('bibCat')?.value  || '';
  const sort = document.getElementById('bibSort')?.value || '';

  let list = BOOKS.filter(b => {
    const matchQ = !q || b.name.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
    const matchC = !cat || b.category === cat;
    return matchQ && matchC;
  });

  if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  if (sort === 'name')   list = [...list].sort((a, b) => a.name.localeCompare(b.name));

  document.getElementById('bibGrid').innerHTML =
    list.map((b, i) => makeCard(b, i * 25)).join('');
  document.getElementById('bibEmpty').classList.toggle('hidden', list.length > 0);
}

/* ══════════════════════════════════════════════════
   CATEGORIAS
══════════════════════════════════════════════════ */
function renderCat() {
  // Monta pills somente na primeira vez
  const pillsEl = document.getElementById('catPills');
  if (!pillsEl.dataset.built) {
    const cats = ['', ...Object.keys(CAT_META)];
    pillsEl.innerHTML = cats.map(c => `
      <button class="cat-pill ${c === currentCat ? 'on' : ''}" onclick="filterCat('${c}')">
        ${c ? CAT_META[c].icon + ' ' + c : '🔀 Todos'}
      </button>`).join('');
    pillsEl.dataset.built = '1';
  }
  filterCat(currentCat);
}

function filterCat(cat) {
  currentCat = cat;
  document.querySelectorAll('.cat-pill').forEach(btn => {
    const label = btn.textContent.trim();
    const isAll = label.includes('Todos') && cat === '';
    const isCat = cat && label.includes(cat);
    btn.classList.toggle('on', isAll || isCat);
  });

  const list = cat ? BOOKS.filter(b => b.category === cat) : BOOKS;
  document.getElementById('catGrid').innerHTML =
    list.map((b, i) => makeCard(b, i * 25)).join('');
  document.getElementById('catTitle').textContent = cat || 'Todos os livros';
  document.getElementById('catEmpty').classList.toggle('hidden', list.length > 0);
}

/* ══════════════════════════════════════════════════
   PERFIL IA
══════════════════════════════════════════════════ */
function renderPerfil() {
  const grid = document.getElementById('perfilCards');
  if (grid.dataset.built) return;

  grid.innerHTML = Object.entries(CAT_META).map(([name, meta]) => {
    const sample = BOOKS.filter(b => b.category === name).slice(0, 3);
    const count  = BOOKS.filter(b => b.category === name).length;
    return `
      <div class="perfil-card" onclick="goPage('categorias'); setTimeout(() => filterCat('${name}'), 50)">
        <div class="perfil-card-icon">${meta.icon}</div>
        <div class="perfil-card-name">${name}</div>
        <div class="perfil-card-desc">${meta.desc}</div>
        <div class="perfil-card-tags">
          ${sample.map(b => `<span class="perfil-card-tag">${b.name.slice(0, 22)}…</span>`).join('')}
        </div>
        <div class="perfil-card-link">${count} livros neste perfil →</div>
      </div>`;
  }).join('');
  grid.dataset.built = '1';
}

/* ─── Análise de perfil (replica lógica do MC.py) ── */
function analyzePerfil() {
  const input = document.getElementById('profileInput').value.trim();
  if (!input) return;

  const titles = input.split(',').map(s => s.trim().toLowerCase());
  const score  = Object.fromEntries(Object.keys(CAT_META).map(k => [k, 0]));

  titles.forEach(query => {
    // Correspondência por título no dataset
    BOOKS.forEach(b => {
      if (b.name.toLowerCase().includes(query) || query.includes(b.name.toLowerCase().slice(0, 8))) {
        score[b.category] = (score[b.category] || 0) + 1;
      }
    });
    // Correspondência por palavras-chave da categoria
    Object.entries(CAT_META).forEach(([cat, meta]) => {
      if (meta.keywords.split(' ').some(kw => query.includes(kw))) {
        score[cat] = (score[cat] || 0) + 0.5;
      }
    });
  });

  const winner = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];
  const meta   = CAT_META[winner];

  // Exibe resultado
  document.getElementById('profileName').textContent = meta.icon + ' ' + winner;
  document.getElementById('profileDesc').textContent = meta.desc;

  const recs = BOOKS.filter(b => b.category === winner).slice(0, 4);
  document.getElementById('profileChips').innerHTML =
    '<span class="chip" style="background:rgba(167,139,250,.25);font-weight:500">Recomendados</span>' +
    recs.map(b => `<span class="chip">${b.name.slice(0, 24)}</span>`).join('');

  document.getElementById('profileResult').classList.add('show');
}

/* ══════════════════════════════════════════════════
   FAVORITOS
══════════════════════════════════════════════════ */
function renderFavs() {
  const favBooks = BOOKS.filter(b => favs.includes(b.id));
  const grid  = document.getElementById('favGrid');
  const empty = document.getElementById('favEmpty');

  if (!favBooks.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
    grid.innerHTML = favBooks.map((b, i) => makeCard(b, i * 40)).join('');
  }
}

/* ══════════════════════════════════════════════════
   MODAL
══════════════════════════════════════════════════ */
function openModal(id) {
  const book = BOOKS.find(b => b.id === id);
  if (!book) return;
  currentModal = id;

  const meta = CAT_META[book.category];
  document.getElementById('mImg').src     = book.img;
  document.getElementById('mImg').alt     = book.name;
  document.getElementById('mCat').textContent    = (meta?.icon || '') + ' ' + book.category;
  document.getElementById('mTitle').textContent  = book.name;
  document.getElementById('mAuthor').textContent = book.author;
  document.getElementById('mDesc').textContent   = book.desc || 'Descrição não disponível.';

  const tags = [
    book.age   ? book.age                : null,
    book.price ? 'Preço: ' + book.price : null,
    '★ ' + book.rating.toFixed(1),
    book.bestseller ? '🏆 Bestseller' : null,
    book.series     ? 'Série: ' + book.series : null
  ].filter(Boolean);

  document.getElementById('mTags').innerHTML =
    tags.map(t => `<span class="modal-tag">${escHtml(t)}</span>`).join('');

  const isFav = favs.includes(id);
  const btn   = document.getElementById('mFavBtn');
  btn.textContent     = isFav ? '♥ Salvo' : '♥ Salvar';
  btn.style.background = isFav ? 'var(--red)' : 'var(--acc2)';

  document.getElementById('modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(e) {
  if (e && e.target !== document.getElementById('modal')) return;
  document.getElementById('modal').classList.remove('open');
  document.body.style.overflow = '';
  currentModal = null;
}

function modalToggleFav() {
  if (!currentModal) return;
  toggleFav(currentModal);
  const isFav = favs.includes(currentModal);
  const btn   = document.getElementById('mFavBtn');
  btn.textContent     = isFav ? '♥ Salvo' : '♥ Salvar';
  btn.style.background = isFav ? 'var(--red)' : 'var(--acc2)';
}

/* ── Fechar modal com Escape ── */
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ── Fechar search drop ao clicar fora ── */
document.addEventListener('click', e => {
  const drop = document.getElementById('heroDrop');
  const wrap = document.querySelector('.search-section .search-wrap');
  if (drop && wrap && !wrap.contains(e.target)) drop.classList.remove('open');
});

/* ── Inicialização ── */
updateFavCount();
renderHome();
