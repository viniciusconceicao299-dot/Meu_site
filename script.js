// ============================================================
//  SETUP FULL — script.js
// ============================================================

// ---------- SELETORES ----------
const campoBusca      = document.querySelector(`#campoBusca`);
const btnBuscar       = document.querySelector(`#btnBuscar`);
const produtos        = document.querySelectorAll(`.vitrini article`);
const navInicio       = document.querySelector(`#navInicio`);
const linkInicio      = document.querySelector(`#linkInicio`);
const logoInicio      = document.querySelector(`#btnInicio`);

const modalOverlay    = document.querySelector(`#modalOverlay`);
const modalClose      = document.querySelector(`#modalClose`);

const painelCarrinho  = document.querySelector(`#painelCarrinho`);
const overlayCarrinho = document.querySelector(`#overlayCarrinho`);
const listaCarrinho   = document.querySelector(`#listaCarrinho`);
const badgeCarrinho   = document.querySelector(`#badgeCarrinho`);
const totalCarrinho   = document.querySelector(`#totalCarrinho`);
const footerCarrinho  = document.querySelector(`#footerCarrinho`);

const painelFavoritos  = document.querySelector(`#painelFavoritos`);
const overlayFavoritos = document.querySelector(`#overlayFavoritos`);
const listaFavoritos   = document.querySelector(`#listaFavoritos`);
const badgeFavoritos   = document.querySelector(`#badgeFavoritos`);

// ---------- ESTADO ----------
// Carrinho: array de objetos { id, nome, preco, img, qtd }
let carrinho   = JSON.parse(localStorage.getItem(`sf_carrinho`))  || [];
// Favoritos: array de objetos { id, nome, preco, img }
let favoritos  = JSON.parse(localStorage.getItem(`sf_favoritos`)) || [];

// Inicializa a página com os dados salvos
inicializarFavoritos();
atualizarCarrinho();

// ============================================================
//  BUSCA
// ============================================================
function buscar() {
  const termo = campoBusca.value.toLowerCase();
  produtos.forEach(function (produto) {
    const nome = produto.querySelector(`h3`).textContent.toLocaleLowerCase();
    produto.style.display = (termo === `` || nome.includes(termo)) ? `block` : `none`;
  });
}

btnBuscar.addEventListener(`click`, buscar);
campoBusca.addEventListener(`input`, buscar);
campoBusca.addEventListener(`keypress`, function (e) {
  if (e.key === `Enter`) buscar();
});

// ============================================================
//  BOTÃO INÍCIO
// ============================================================
function voltarInicio() {
  campoBusca.value = ``;
  produtos.forEach(p => p.style.display = `block`);
  window.scrollTo({ top: 0, behavior: `smooth` });
}

navInicio.addEventListener(`click`, voltarInicio);
linkInicio.addEventListener(`click`, voltarInicio);
logoInicio.addEventListener(`click`, voltarInicio);

// ============================================================
//  MODAL LOGIN / CADASTRO
// ============================================================
function abrirModal() {
  modalOverlay.classList.add(`aberto`);
}

function fecharModal() {
  modalOverlay.classList.remove(`aberto`);
}

function trocarTab(aba) {
  document.querySelectorAll(`.tab`).forEach(t => t.classList.remove(`active`));
  document.querySelectorAll(`.panel`).forEach(p => p.classList.remove(`active`));

  if (aba === `login`) {
    document.querySelector(`#tabLogin`).classList.add(`active`);
    document.querySelector(`#panelLogin`).classList.add(`active`);
  } else {
    document.querySelector(`#tabCadastro`).classList.add(`active`);
    document.querySelector(`#panelCadastro`).classList.add(`active`);
  }
}

modalClose.addEventListener(`click`, fecharModal);
modalOverlay.addEventListener(`click`, function (e) {
  if (e.target === modalOverlay) fecharModal();
});
document.addEventListener(`keydown`, function (e) {
  if (e.key === `Escape`) {
    fecharModal();
    fecharPainelCarrinho();
    fecharPainelFavoritos();
  }
});

// ============================================================
//  CARRINHO
// ============================================================

// Pega os dados do article pai a partir de qualquer botão filho
function getDadosProduto(btn) {
  const article = btn.closest(`article`);
  return {
    id:    article.dataset.id,
    nome:  article.dataset.nome,
    preco: parseFloat(article.dataset.preco),
    img:   article.dataset.img,
  };
}

function adicionarCarrinho(btn) {
  const produto = getDadosProduto(btn);
  const existente = carrinho.find(p => p.id === produto.id);

  if (existente) {
    existente.qtd++;
  } else {
    carrinho.push({ ...produto, qtd: 1 });
  }

  salvarCarrinho();
  atualizarCarrinho();
  abrirPainelCarrinho();
}

function removerCarrinho(id) {
  carrinho = carrinho.filter(p => p.id !== id);
  salvarCarrinho();
  atualizarCarrinho();
}

function alterarQtd(id, delta) {
  const item = carrinho.find(p => p.id === id);
  if (!item) return;
  item.qtd += delta;
  if (item.qtd <= 0) {
    carrinho = carrinho.filter(p => p.id !== id);
  }
  salvarCarrinho();
  atualizarCarrinho();
}

function salvarCarrinho() {
  localStorage.setItem(`sf_carrinho`, JSON.stringify(carrinho));
}

function atualizarCarrinho() {
  // Badge
  const total = carrinho.reduce((soma, p) => soma + p.qtd, 0);
  badgeCarrinho.textContent = total;

  // Lista
  if (carrinho.length === 0) {
    listaCarrinho.innerHTML = `<p class="painel-vazio">Seu carrinho está vazio.</p>`;
    footerCarrinho.style.display = `none`;
    return;
  }

  footerCarrinho.style.display = `flex`;
  footerCarrinho.style.flexDirection = `column`;
  footerCarrinho.style.gap = `10px`;

  listaCarrinho.innerHTML = carrinho.map(p => `
    <div class="painel-item">
      <img src="${p.img}" alt="${p.nome}">
      <div class="painel-item-info">
        <p>${p.nome}</p>
        <strong>R$ ${(p.preco * p.qtd).toFixed(2).replace(`.`, `,`)}</strong>
        <div class="painel-item-qtd">
          <button onclick="alterarQtd('${p.id}', -1)">−</button>
          <span>${p.qtd}</span>
          <button onclick="alterarQtd('${p.id}', +1)">+</button>
        </div>
      </div>
      <button class="painel-item-remover" onclick="removerCarrinho('${p.id}')">🗑️</button>
    </div>
  `).join(``);

  // Total geral
  const valorTotal = carrinho.reduce((soma, p) => soma + (p.preco * p.qtd), 0);
  totalCarrinho.textContent = `R$ ${valorTotal.toFixed(2).replace(`.`, `,`)}`;
}

function abrirPainelCarrinho() {
  painelCarrinho.classList.add(`aberto`);
  overlayCarrinho.classList.add(`aberto`);
}

function fecharPainelCarrinho() {
  painelCarrinho.classList.remove(`aberto`);
  overlayCarrinho.classList.remove(`aberto`);
}

// ============================================================
//  FAVORITOS
// ============================================================
function toggleFavorito(btn) {
  const produto = getDadosProduto(btn);
  const index = favoritos.findIndex(p => p.id === produto.id);

  if (index === -1) {
    // Adicionar
    favoritos.push(produto);
    btn.textContent = `❤️`;
    btn.classList.add(`ativo`);
  } else {
    // Remover
    favoritos.splice(index, 1);
    btn.textContent = `🤍`;
    btn.classList.remove(`ativo`);
  }

  salvarFavoritos();
  atualizarFavoritos();
}

function removerFavorito(id) {
  favoritos = favoritos.filter(p => p.id !== id);
  salvarFavoritos();
  atualizarFavoritos();

  // Atualiza o botão do card correspondente na vitrine
  const article = document.querySelector(`article[data-id="${id}"]`);
  if (article) {
    const btn = article.querySelector(`.btn-fav`);
    btn.textContent = `🤍`;
    btn.classList.remove(`ativo`);
  }
}

function salvarFavoritos() {
  localStorage.setItem(`sf_favoritos`, JSON.stringify(favoritos));
}

function atualizarFavoritos() {
  // Badge
  if (favoritos.length > 0) {
    badgeFavoritos.style.display = `flex`;
    badgeFavoritos.textContent = favoritos.length;
  } else {
    badgeFavoritos.style.display = `none`;
  }

  // Lista
  if (favoritos.length === 0) {
    listaFavoritos.innerHTML = `<p class="painel-vazio">Nenhum favorito ainda.</p>`;
    return;
  }

  listaFavoritos.innerHTML = favoritos.map(p => `
    <div class="painel-item">
      <img src="${p.img}" alt="${p.nome}">
      <div class="painel-item-info">
        <p>${p.nome}</p>
        <strong>R$ ${p.preco.toFixed(2).replace(`.`, `,`)}</strong>
      </div>
      <button class="painel-item-remover" onclick="removerFavorito('${p.id}')">🗑️</button>
    </div>
  `).join(``);
}

// Marca os botões de favorito dos produtos que já estão salvos
function inicializarFavoritos() {
  favoritos.forEach(p => {
    const article = document.querySelector(`article[data-id="${p.id}"]`);
    if (article) {
      const btn = article.querySelector(`.btn-fav`);
      btn.textContent = `❤️`;
      btn.classList.add(`ativo`);
    }
  });
  atualizarFavoritos();
}

function abrirPainelFavoritos() {
  painelFavoritos.classList.add(`aberto`);
  overlayFavoritos.classList.add(`aberto`);
}

function fecharPainelFavoritos() {
  painelFavoritos.classList.remove(`aberto`);
  overlayFavoritos.classList.remove(`aberto`);
}