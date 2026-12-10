const root = document.body.dataset.root || ".";
const money = value => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const icon = id => `<svg aria-hidden="true"><use href="${root}/assets/icons.svg#${id}"/></svg>`;
const slug = document.body.dataset.product || new URLSearchParams(location.search).get("produto");
const prepare = product => ({ short: product.description, color: "#dff3ff", contents: [], ...product });

fetch(`${root}/data/products.json`, { cache: "no-store" }).then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(products => {
  const found = products.find(item => item.slug === slug);
  if (!found) throw new Error();
  const product = prepare(found);
  const visual = product.cover
    ? `<img class="detail-cover-image" src="${root}/${product.cover}" alt="Capa do material ${product.name}" fetchpriority="high" decoding="async">`
    : `<span class="cover-art">${icon("book")}</span><span>Material pedagógico digital</span><h1>${product.name}</h1><small>Arquivo em PDF</small>`;
  const contents = product.contents.length
    ? `<ul>${product.contents.map(item => `<li>${icon("check")} ${item}</li>`).join("")}</ul>`
    : "";

  const escapeText = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const samples = (product.samples || []).filter(src => /^assets\/products\/[a-z0-9/_-]+\.webp$/.test(src)).slice(0, 2);
  const extra = `
    ${product.audience ? `<h3>Para quem é</h3><p>${escapeText(product.audience)}</p>` : ""}
    ${product.benefits ? `<h3>O que a leitura estimula</h3><p>${escapeText(product.benefits)}</p>` : ""}
    ${samples.length ? `<h3>Conheça por dentro</h3><div class="sample-grid">${samples.map((src, i) => `<img src="${root}/${src}" alt="Página de amostra ${i + 1}" loading="lazy">`).join("")}</div>` : ""}
    <h3>Dúvidas frequentes</h3>
    <details><summary>Onde posso ler o PDF?</summary><p>No celular ou no computador com um leitor de PDF. Você também pode imprimir para uso pessoal ou pedagógico.</p></details>
    <details><summary>Posso compartilhar o arquivo?</summary><p>A licença é para uso pessoal e pedagógico do comprador. Revenda e distribuição do arquivo a terceiros não são permitidas.</p></details>
    <details><summary>Quando recebo o material?</summary><p>O PDF é enviado pelo WhatsApp em até 24 horas após a confirmação do pagamento. Respondemos a mensagens em até 24 horas.</p></details>
  `;
  document.title = `${product.name} | PequenosABC`;
  document.querySelector('meta[name="description"]').content = product.description;
  document.querySelector("#product").innerHTML = `<nav class="breadcrumb" aria-label="Navegação estrutural"><a href="${root}/">Materiais</a><span aria-hidden="true">›</span><span>${product.name}</span></nav><section class="product-detail"><div class="detail-cover${product.cover ? " has-image" : ""}" style="--cover:${product.color}">${product.badge ? `<span class="badge">${product.badge}</span>` : ""}${visual}</div><div class="detail-copy"><span class="kicker">${product.category === "Histórias" ? "Histórias" : "Material digital"}</span><h1>${product.name}</h1><p>${product.description}</p><div class="price">${product.oldPrice ? `<del>${money(product.oldPrice)}</del>` : ""}<strong>${money(product.price)}</strong><small>Pagamento único</small></div><button class="buy" type="button" data-add-cart="${product.slug}">${icon("cart")} Adicionar ao carrinho</button><p class="safe">${icon("shield")} Pedido e atendimento direto pelo WhatsApp.</p></div></section><section class="product-content"><article><h2>O que você vai receber</h2><p>${product.short}</p>${contents}${product.lastPageActivity ? '<p class="activity-note"><strong>Atividade na última página</strong><br>Depois da história, faça a atividade para continuar a brincadeira.</p>' : ""}${extra}</article><aside><h3>Sobre o material</h3><p>${icon("file")}<span><small>Formato</small><b>PDF digital</b></span></p><p>${icon("download")}<span><small>Entrega</small><b>Pelo WhatsApp</b></span></p><p>${icon("shield")}<span><small>Liberação</small><b>Após confirmação</b></span></p></aside></section>`;
}).catch(() => {
  document.querySelector("#product").innerHTML = `<div class="empty product-error"><h1>Material não encontrado</h1><p>Este endereço pode estar incorreto ou o material ainda não foi publicado.</p><a class="primary" href="${root}/">Voltar à loja</a></div>`;
});
