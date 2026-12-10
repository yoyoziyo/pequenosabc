const list = document.querySelector("#product-list");
const input = document.querySelector("#search");
const empty = document.querySelector("#empty");
const count = document.querySelector("#result-count");
const clearButton = document.querySelector("#clear-search");
const shelfHeading = document.querySelector("#stories-heading");
const controls = document.querySelector(".shelf-controls");
const previous = controls.querySelector('[data-shelf="previous"]');
const next = controls.querySelector('[data-shelf="next"]');
const position = document.querySelector(".shelf-position");
let products = [];

position.addEventListener("input", () => {
  const distance = list.scrollWidth - list.clientWidth;
  list.scrollLeft = distance * Number(position.value) / Number(position.max);
});

function updateControls() {
  const remaining = list.scrollWidth - list.clientWidth;
  controls.hidden = remaining <= 1;
  position.hidden = controls.hidden;
  position.value = remaining > 0 ? Math.round(list.scrollLeft / remaining * Number(position.max)) : 0;
  position.style.setProperty("--shelf-progress", `${Number(position.value) / 10}%`);
  previous.disabled = list.scrollLeft <= 1;
  next.disabled = list.scrollLeft >= remaining - 1;
}

function scrollShelf(direction) {
  const first = list.children[0];
  const second = list.children[1];
  if (!first || !second) return;
  const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
  const visible = Math.max(1, Math.round(list.clientWidth / step));
  const current = Math.round(list.scrollLeft / step);
  const limit = list.scrollWidth - list.clientWidth;
  const target = Math.min(limit, Math.max(0, (current + direction * visible) * step));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  list.scrollTo({left: target, behavior: reduceMotion ? "instant" : "smooth"});
}

previous.addEventListener("click", () => scrollShelf(-1));
next.addEventListener("click", () => scrollShelf(1));
list.addEventListener("scroll", updateControls, {passive: true});
window.addEventListener("resize", updateControls);

const money = value => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const icon = id => `<svg aria-hidden="true"><use href="assets/icons.svg#${id}"/></svg>`;
const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
const prepare = product => ({
  short: product.description,
  color: "#dff3ff",
  keywords: [],
  ...product
});

function cover(product) {
  if (product.cover) return `<img class="cover-image" src="${product.cover}" alt="Capa do material ${product.name}" loading="lazy" decoding="async">`;
  return `<span class="cover-art">${icon("book")}</span><strong>${product.name}</strong><span class="cover-type">Material digital</span>`;
}

function card(product) {
  const url = `produtos/${product.slug}/`;
  return `<article class="product-card"><a class="product-cover${product.cover ? " has-image" : ""}" href="${url}" style="--cover:${product.color}">${product.badge ? `<span class="badge">${product.badge}</span>` : ""}${cover(product)}</a><div class="product-info"><a href="${url}"><h3>${product.name}</h3></a><p>${product.short}</p><div><strong>${money(product.price)}</strong><button class="add" type="button" data-add-cart="${product.slug}" aria-label="Adicionar ${product.name} ao carrinho">${icon("cart")}</button></div></div></article>`;
}

function showEmpty(searching) {
  empty.hidden = false;
  clearButton.hidden = !searching;
  empty.querySelector("h3").textContent = searching ? "Nenhum material encontrado" : "Novos materiais estão chegando";
  empty.querySelector("p").textContent = searching ? "Tente pesquisar usando outro tema." : "Estamos preparando os primeiros conteúdos da PequenosABC.";
}

function render(items) {
  const searching = input.value.trim().length > 0;
  list.classList.remove("products-loading");
  list.setAttribute("aria-busy", "false");
  list.innerHTML = items.map(card).join("");
  list.scrollLeft = 0;
  shelfHeading.hidden = items.length === 0;
  updateControls();
  empty.hidden = items.length > 0;
  if (!items.length) showEmpty(searching);
  count.textContent = products.length ? `${items.length} ${items.length === 1 ? "material encontrado" : "materiais encontrados"}` : "";
  document.body.classList.toggle("no-products", products.length === 0);
}

function search() {
  const query = normalize(input.value.trim());
  render(products.filter(product => normalize([product.name, product.short, product.description, product.category, ...product.keywords].join(" ")).includes(query)));
}

fetch("data/products.json", { cache: "no-store" }).then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(data => {
  products = data.map(prepare);
  search();
}).catch(() => {
  list.classList.remove("products-loading"); list.innerHTML = ""; empty.hidden = false;
  empty.querySelector("h3").textContent = "Não foi possível carregar os materiais";
  empty.querySelector("p").textContent = "Atualize a página e tente novamente.";
});

input.addEventListener("input", search);
document.querySelector("#search-form").addEventListener("submit", event => { event.preventDefault(); search(); document.querySelector("#materiais").scrollIntoView(); });
clearButton.addEventListener("click", () => { input.value = ""; render(products); input.focus(); });

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("revealed"); observer.unobserve(entry.target); } }), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
} else document.querySelectorAll(".reveal").forEach(element => element.classList.add("revealed"));
