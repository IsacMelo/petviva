/* ==========================================================================
   PETVIVA — main.js
   Cada bloco é uma função independente, chamada no final do arquivo.

   1. CONFIG ........ número do WhatsApp e textos que você troca depois
   2. DADOS ......... categorias e produtos da vitrine (edite aqui)
   3. Utilitários
   4. initHeader .... sombra ao rolar, esconde ao descer / volta ao subir, link ativo
   5. initMenu ...... menu mobile acessível
   6. initWhatsApp .. links com data-wa montam a mensagem de contexto
   7. initProducts .. cria os cards e faz o filtro por categoria
   8. initQuote ..... formulário de orçamento → WhatsApp
   9. initReveal .... animação de entrada ao rolar
   ========================================================================== */
'use strict';

/* 1. CONFIG ---------------------------------------------------------------- */
const CONFIG = {
  // Número DEMONSTRATIVO (inválido de propósito, para ninguém receber mensagens por engano).
  // Formato: código do país + DDD + número, só dígitos. Ex.: "5586999990000"
  whatsappNumber: '5500000000000',
  whatsappDisplay: '(00) 00000-0000',
  brand: 'PetViva',
};

/* 2. DADOS ------------------------------------------------------------------ */
const CATEGORIES = [
  { id: 'racoes',      label: 'Rações' },
  { id: 'petiscos',    label: 'Petiscos' },
  { id: 'brinquedos',  label: 'Brinquedos' },
  { id: 'coleiras',    label: 'Coleiras e guias' },
  { id: 'acessorios',  label: 'Camas e acessórios' },
  { id: 'higiene',     label: 'Produtos de higiene' },
];

// Fotos dos produtos: arquivos WebP em assets/img/.
// Basta trocar o nome do arquivo em photo para substituir uma imagem.
// Preços FICTÍCIOS, só para demonstração.
const PRODUCTS = [
  { cat: 'racoes',     name: 'Ração Premium Filhotes',        desc: 'Fórmula para cães em fase de crescimento. Pacote de 3 kg.',          price: 89.90,  photo: 'racao-premium-filhote.webp',       ox: 50, oy: 50, zoom: 1 },
  { cat: 'racoes',     name: 'Ração Adultos Frango e Arroz',  desc: 'Para cães adultos de porte pequeno. Pacote de 3 kg.',                price: 79.90,  photo: 'racao-golden-frango-arroz.webp',    ox: 50, oy: 50, zoom: 1 },
  { cat: 'petiscos',   name: 'Bifinhos de Frango',            desc: 'Petisco macio para premiar nos treinos. Pacote de 200 g.',           price: 19.90,  photo: 'bifinho.webp',                      ox: 50, oy: 50, zoom: 1 },
  { cat: 'petiscos',   name: 'Ossinhos Mastigáveis',          desc: 'Para roer com mais diversão. Pacote com 5 unidades.',                price: 24.90,  photo: 'osso-mastigavel.webp',              ox: 50, oy: 50, zoom: 1 },
  { cat: 'brinquedos', name: 'Disco Flutuante de Borracha',   desc: 'Resistente, para brincar de buscar. Tamanho M.',                     price: 34.90,  photo: 'disco-flutuante-borracha.webp',     ox: 50, oy: 50, zoom: 1 },
  { cat: 'brinquedos', name: 'Bolinha com Guizo para Gatos',  desc: 'Leve e divertida para caçadas pela casa. Kit com 3 unidades.',       price: 12.90,  photo: 'bolinha-com-guizo-para-gatos.webp', ox: 50, oy: 50, zoom: 1 },
  { cat: 'coleiras',   name: 'Peitoral Confort Ajustável',    desc: 'Com ajuste em dois pontos. Tamanhos P ao G.',                        price: 54.90,  photo: 'peitoral-ajustavel.webp',           ox: 50, oy: 50, zoom: 1 },
  { cat: 'coleiras',   name: 'Guia Resistente 1,5 m',         desc: 'Com alça acolchoada para passeios mais confortáveis.',               price: 39.90,  photo: 'guia-1-5m.webp',                    ox: 50, oy: 50, zoom: 1 },
  { cat: 'acessorios', name: 'Capa Leve para Dias de Chuva',  desc: 'Impermeável e fácil de vestir. Tamanhos PP ao M.',                   price: 64.90,  photo: 'moletom-pet.webp',                  ox: 50, oy: 50, zoom: 1 },
  { cat: 'higiene',    name: 'Escova de Cerdas Macias',       desc: 'Para escovar e soltar o pelo sem agredir. Uso diário.',              price: 27.90,  photo: 'escova-de-cerdas-macias.webp',      ox: 50, oy: 50, zoom: 1 },
  { cat: 'higiene',    name: 'Shampoo Neutro 500 ml',         desc: 'Limpeza suave para o banho em casa.',                                price: 32.90,  photo: 'shampoo-neutro-500ml.webp',         ox: 50, oy: 50, zoom: 1 },
];

/* 3. UTILITÁRIOS ------------------------------------------------------------ */
const $  = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const money = (value) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const whatsappLink = (text) => `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
const isDemoNumber = () => /^5500000000000$/.test(CONFIG.whatsappNumber);

// Evita que um texto vire HTML por acidente quando montamos cards com template string
const escapeHTML = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* 4. HEADER ----------------------------------------------------------------- */
function initHeader() {
  const header = $('.site-header');
  let lastY = window.scrollY;
  let ticking = false;

  function update() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 8);

    // Rolando para baixo: esconde. Rolando para cima: volta. (Nunca esconde com o menu aberto.)
    const goingDown = y > lastY + 6;
    const goingUp = y < lastY - 6;
    if (!document.documentElement.classList.contains('menu-open')) {
      if (goingDown && y > 320) header.classList.add('is-hidden');
      else if (goingUp || y < 120) header.classList.remove('is-hidden');
    }
    if (goingDown || goingUp) lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  // Se o foco entrar no header (teclado), ele precisa estar visível
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  update();

  // Link ativo: marca no menu a seção que está no meio da tela
  const links = $$('.nav__link');
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.removeAttribute('aria-current'));
      byId.get(entry.target.id)?.setAttribute('aria-current', 'location');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  byId.forEach((_, id) => { const section = document.getElementById(id); if (section) observer.observe(section); });
}

/* 5. MENU MOBILE ------------------------------------------------------------ */
function initMenu() {
  const toggle = $('.menu-toggle');
  const nav = $('#menu');
  const label = $('.sr-only', toggle);
  const html = document.documentElement;
  const desktop = window.matchMedia('(min-width: 1024px)');
  // Com o menu aberto, o resto da página fica "inerte" (sem foco e fora do leitor de tela)
  const background = [$('main'), $('.site-footer'), $('.skip-link')];

  function setOpen(open, { returnFocus = true } = {}) {
    html.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Fechar menu' : 'Abrir menu';
    background.forEach((el) => { if (el) el.inert = open; });
    if (open) { $('.site-header').classList.remove('is-hidden'); $('.nav__link', nav)?.focus({ preventScroll: true }); }
    else if (returnFocus) toggle.focus({ preventScroll: true });
  }

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false, { returnFocus: false }); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && html.classList.contains('menu-open')) setOpen(false); });
  desktop.addEventListener('change', () => { if (desktop.matches) setOpen(false, { returnFocus: false }); });
}

/* 6. WHATSAPP --------------------------------------------------------------- */
function initWhatsApp() {
  // Links gerais: "quero conversar"
  $$('[data-wa-general]').forEach((a) => {
    a.href = whatsappLink(`Olá! Vim pelo site da ${CONFIG.brand} (demonstração) e gostaria de conversar sobre o meu pet.`);
    a.target = '_blank'; a.rel = 'noopener';
  });
  // Links de serviço: o valor de data-wa vira parte da mensagem
  $$('[data-wa]').forEach((a) => {
    a.href = whatsappLink(`Olá! Gostaria de saber mais sobre o serviço: ${a.dataset.wa}. (Mensagem de demonstração — ${CONFIG.brand})`);
    a.target = '_blank'; a.rel = 'noopener';
  });
  $$('[data-whatsapp-display]').forEach((el) => { el.textContent = CONFIG.whatsappDisplay; });
}

/* 7. PRODUTOS --------------------------------------------------------------- */
function initProducts() {
  const grid = $('#product-grid');
  const filterBar = $('#product-filters');
  const status = $('#product-status');

  // Cards
  grid.innerHTML = PRODUCTS.map((p) => {
    const category = CATEGORIES.find((c) => c.id === p.cat).label;
    const message = `Olá! Tenho interesse neste produto da ${CONFIG.brand} (demonstração): ${p.name} — ${money(p.price)}.`;
    return `
      <article class="product" data-cat="${p.cat}">
        <div class="product__media">
          <img src="assets/img/${escapeHTML(p.photo)}" loading="lazy" decoding="async"
               style="--ox: ${p.ox}%; --oy: ${p.oy}%; --zoom: ${p.zoom}"
               alt="Foto ilustrativa de ${escapeHTML(p.name)}">
        </div>
        <div class="product__body">
          <p class="product__cat">${escapeHTML(category)}</p>
          <h3 class="product__name">${escapeHTML(p.name)}</h3>
          <p class="product__desc">${escapeHTML(p.desc)}</p>
          <div class="product__foot">
            <p class="product__price"><span class="product__amount">${money(p.price)}</span><span class="product__demo">preço fictício</span></p>
            <a class="btn btn--outline btn--sm" href="${whatsappLink(message)}" target="_blank" rel="noopener">Tenho interesse<span class="sr-only"> em ${escapeHTML(p.name)}</span></a>
          </div>
        </div>
      </article>`;
  }).join('');

  // Filtros: "Todos" + uma categoria por botão, com contagem
  const filters = [{ id: 'todos', label: 'Todos' }, ...CATEGORIES];
  filterBar.innerHTML = filters.map((f) => {
    const count = f.id === 'todos' ? PRODUCTS.length : PRODUCTS.filter((p) => p.cat === f.id).length;
    return `<button class="filter" type="button" data-filter="${f.id}" aria-pressed="${f.id === 'todos'}">${f.label}<small>${count}</small></button>`;
  }).join('');

  const cards = $$('.product', grid);
  filterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter');
    if (!btn) return;
    const filter = btn.dataset.filter;
    $$('.filter', filterBar).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

    let shown = 0;
    cards.forEach((card) => {
      const match = filter === 'todos' || card.dataset.cat === filter;
      card.hidden = !match;
      card.classList.remove('is-showing');
      if (match) { shown++; void card.offsetWidth; card.classList.add('is-showing'); }
    });
    status.textContent = `${shown} ${shown === 1 ? 'produto' : 'produtos'} em ${btn.firstChild.textContent}.`;
  });
}

/* 8. ORÇAMENTO -------------------------------------------------------------- */
function initQuote() {
  const form = $('#quote-form');
  const status = $('#quote-status');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const note = String(data.get('note') || '').trim();
    const message = [
      `Olá! Gostaria de pedir um orçamento na ${CONFIG.brand} (demonstração).`,
      '',
      `*Nome:* ${String(data.get('name')).trim()}`,
      `*Pet:* ${data.get('pet')}`,
      `*Interesse:* ${data.get('interest')}`,
      note ? `*Observações:* ${note}` : null,
    ].filter((line) => line !== null).join('\n');

    const url = whatsappLink(message);
    status.textContent = '';
    status.append(
      isDemoNumber()
        ? 'Abrindo o WhatsApp com a mensagem pronta. O número é demonstrativo, então o WhatsApp deve avisar que ele não existe. '
        : 'Abrindo o WhatsApp com a mensagem pronta. ',
      Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener', textContent: 'Não abriu? Toque aqui.' }),
    );
    window.open(url, '_blank', 'noopener');
  });
}

/* 9. REVEAL ----------------------------------------------------------------- */
function initReveal() {
  const targets = $$('[data-reveal]');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach((el) => observer.observe(el));
}

/* INÍCIO -------------------------------------------------------------------- */
initHeader();
initMenu();
initWhatsApp();
initProducts();
initQuote();
initReveal();
