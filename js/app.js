// ==========================================================================
// 1. CONFIGURAÇÕES DA LOJA
// ==========================================================================

const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vToo6hXIXBYiYq1RdxplOLoJNQH_36pmYLcMOfDlgj5xuR9MrdCC3muD5l39fS2V6Cr1mIrnqZfIx8d/pub?output=csv";
const IG_DIRECT_URL = "https://ig.me/m/m.florall";

const PIX_KEY = "SUA_CHAVE_PIX_AQUI";
const PIX_NAME = "M FLORALL";
const PIX_CITY = "PORTO ALEGRE";

// IMAGENS: coloque o caminho da imagem de cada produto.
// Exemplo: img: "img/piranha_rosa.jpg"
// Produtos novos podem usar a coluna "imagem" da planilha, com um caminho
// (img/foto.jpg), um endereço de internet ou um link de compartilhamento
// do Google Drive (convertido automaticamente).

const FALLBACK_PRODUCTS = [
  { id: 1, n: "Piranha concha rosé", c: "Piranhas/Tiaras", p: 18, f: 1, k: "clip", s: 5, img: "img/piranha_rose.jpg" },
  { id: 2, n: "Piranha creme marmorizada", c: "Piranhas/Tiaras", p: 19.9, k: "clip", s: 5, img: "img/piranha_dourada.jpg" },
  { id: 3, n: "Piranha âmbar translúcida", c: "Piranhas/Tiaras", p: 22, k: "clip", s: 5, img: "img/piranha_perola.jpg" },
  { id: 4, n: "Tiara de cetim esmeralda", c: "Piranhas/Tiaras", p: 29.9, k: "tiara", s: 5, img: "" },
  { id: 5, n: "Brinco argola dourada texturizada", c: "Acessórios", p: 32, f: 1, k: "ring", s: 5, img: "" },
  { id: 6, n: "Brinco gota dourado", c: "Acessórios", p: 24.9, k: "drop", s: 5, img: "" },
  { id: 7, n: "Colar corrente com coração verde", c: "Acessórios", p: 39.9, f: 1, k: "chain", s: 5, img: "" },
  { id: 8, n: "Pulseira laço esmeralda", c: "Acessórios", p: 16, k: "chain", s: 5, img: "" },
  { id: 9, n: "Batom cremoso nude", c: "Maquiagens", p: 27, k: "lip", s: 5, img: "" },
  { id: 10, n: "Gloss labial brilho dourado", c: "Maquiagens", p: 21.9, k: "lip", s: 5, img: "" },
  { id: 11, n: "Paleta de sombras terrosas", c: "Maquiagens", p: 44.9, k: "pal", s: 5, img: "" },
  { id: 12, n: "Necessaire verde com zíper dourado", c: "Necessaires", p: 35, f: 1, k: "bag", s: 5, img: "" },
  { id: 13, n: "Necessaire mini transparente", c: "Necessaires", p: 25, k: "bag", s: 5, img: "" },
  { id: 14, n: "Hidratante corporal floral", c: "Corporal", p: 38, k: "jar", s: 5, img: "" },
  { id: 15, n: "Body splash delicado", c: "Corporal", p: 42, k: "jar", s: 5, img: "" },
  { id: 16, n: "Sérum facial iluminador", c: "Facial", p: 49.9, f: 1, k: "jar", s: 5, img: "" },
  { id: 17, n: "Sabonete facial suave", c: "Facial", p: 28, k: "jar", s: 5, img: "" },
  { id: 18, n: "Kit mini skincare", c: "Facial", p: 64.9, k: "bag", s: 5, img: "" }
];

let PRODUCTS = [...FALLBACK_PRODUCTS];

const ICON = {
  clip: '<path d="M10 40c0-18 8-28 22-28s22 10 22 28M16 40v8M24 40v10M32 40v12M40 40v10M48 40v8" />',
  tiara: '<path d="M6 44c10-26 42-26 52 0"/><circle cx="32" cy="22" r="4"/>',
  ring: '<circle cx="22" cy="34" r="12"/><circle cx="44" cy="34" r="12"/><path d="M22 22V12M44 22V12"/>',
  drop: '<path d="M32 8v14"/><path d="M32 22c10 10 12 18 0 26-12-8-10-16 0-26z"/>',
  chain: '<path d="M8 12c4 30 44 30 48 0"/><path d="M32 44l-6-6a4 4 0 016-5 4 4 0 016 5z"/>',
  lip: '<rect x="24" y="30" width="16" height="26" rx="2"/><path d="M26 30V16l12-8v22"/>',
  pal: '<rect x="8" y="14" width="48" height="36" rx="6"/><circle cx="22" cy="32" r="7"/><circle cx="42" cy="32" r="7"/>',
  bag: '<rect x="8" y="22" width="48" height="30" rx="8"/><path d="M8 32h48M26 22v-6h12v6"/>',
  jar: '<rect x="14" y="26" width="36" height="26" rx="6"/><rect x="18" y="16" width="28" height="10" rx="3"/>'
};

const TONES = [
  ["#0E4D4B", "#083B3A"],
  ["#E6C88A", "#C9A65E"],
  ["#F3EFE6", "#E6C88A"]
];

// ==========================================================================
// 2. PIX COPIA E COLA
// ==========================================================================

function sanitizePixText(str, maxLen) {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9 xX+-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function tlv(id, value) {
  return `${id}${String(value.length).padStart(2, "0")}${value}`;
}

function crc16CCITT(payload) {
  let crc = 0xffff;

  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;

    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000)
        ? (crc << 1) ^ 0x1021
        : crc << 1;

      crc &= 0xffff;
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function buildPixOrderDescription() {
  const parts = [];

  for (const id in cart) {
    const p = PRODUCTS.find(x => x.id == id);

    if (p && getStock(p) > 0) {
      parts.push(`${cart[id]}x ${sanitizePixText(p.n, 22)}`);
    }
  }

  const maxDescLen = Math.max(
    0,
    99 - (22 + PIX_KEY.trim().length + 4)
  );

  return sanitizePixText(parts.join(", "), maxDescLen);
}

function generatePixPayload(amount) {
  if (
    !PIX_KEY ||
    PIX_KEY === "SUA_CHAVE_PIX_AQUI" ||
    amount <= 0
  ) {
    return "";
  }

  const orderDesc = buildPixOrderDescription();

  let merchantAccount =
    tlv("00", "br.gov.bcb.pix") +
    tlv("01", PIX_KEY.trim());

  if (orderDesc) {
    merchantAccount += tlv("02", orderDesc);
  }

  const name = sanitizePixText(PIX_NAME, 25).toUpperCase();
  const city = sanitizePixText(PIX_CITY, 15).toUpperCase();

  const additionalData = tlv(
    "05",
    (sanitizePixText(orderDesc || "MFLORALL", 25)
      .replace(/[^a-zA-Z0-9]/g, "") || "MFLORALL").slice(0, 25)
  );

  const payload =
    tlv("00", "01") +
    tlv("26", merchantAccount) +
    tlv("52", "0000") +
    tlv("53", "986") +
    tlv("54", Number(amount).toFixed(2)) +
    tlv("58", "BR") +
    tlv("59", name) +
    tlv("60", city) +
    tlv("62", additionalData) +
    "6304";

  return payload + crc16CCITT(payload);
}

// ==========================================================================
// 3. GOOGLE SHEETS
// ==========================================================================

function parseCSVLine(line, delimiter = ",") {
  const result = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];

    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }

  result.push(cur.trim());
  return result;
}

function normalizeHeader(h) {
  return String(h || "")
    .replace(/^\uFEFF/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function parseBRPrice(raw) {
  let clean = String(raw || "")
    .replace(/R\$/gi, "")
    .replace(/\s+/g, "")
    .trim();

  if (!clean) return NaN;

  if (clean.includes(",") && clean.includes(".")) {
    clean = clean.replace(/\./g, "").replace(",", ".");
  } else if (clean.includes(",")) {
    clean = clean.replace(",", ".");
  }

  return parseFloat(clean);
}

// Converte links de compartilhamento do Google Drive em um endereço
// de imagem que funciona dentro da vitrine. Outros endereços passam direto.
function driveToDirect(url) {
  const u = String(url || "").trim();
  if (!u) return "";

  const m =
    u.match(/drive\.google\.com\/file\/d\/([\w-]+)/) ||
    u.match(/drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([\w-]+)/);

  return m
    ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w800`
    : u;
}

function csvToProducts(csvText) {
  const lines = csvText.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return [];

  const delimiter = (lines[0].split(";").length > lines[0].split(",").length) ? ";" : ",";
  const headers = parseCSVLine(lines[0], delimiter).map(normalizeHeader);

  const idx = {
    id: headers.indexOf("id"),
    nome: headers.indexOf("nome"),
    cat: headers.indexOf("categoria"),
    preco: headers.indexOf("preco"),
    dest: headers.indexOf("destaque"),
    icon: headers.indexOf("icone"),
    est: headers.indexOf("estoque"),
    tam: headers.indexOf("tamanho"),
    desc: headers.indexOf("descricao"),
    img: headers.indexOf("imagem")
  };

  if (idx.nome === -1 || idx.preco === -1) return [];

  const items = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i], delimiter);

    const nome = (cols[idx.nome] || "").trim();
    const categoria = (cols[idx.cat] || "Outros").trim();
    const preco = parseBRPrice(cols[idx.preco]);

    if (!nome || isNaN(preco)) continue;

    const destaque = (cols[idx.dest] || "").trim().toLowerCase();
    const icone = (cols[idx.icon] || "clip").trim().toLowerCase();

    const estoque = idx.est === -1
      ? 5
      : Math.max(0, parseInt(cols[idx.est], 10) || 0);

    items.push({
      id: idx.id !== -1 && parseInt(cols[idx.id], 10) ? parseInt(cols[idx.id], 10) : i,
      n: nome,
      c: categoria,
      p: preco,
      f: ["sim", "1", "true", "x", "s"].includes(destaque) ? 1 : 0,
      k: ICON[icone] ? icone : "clip",
      s: estoque,
      tam: idx.tam !== -1 ? (cols[idx.tam] || "").trim() : "",
      desc: idx.desc !== -1 ? (cols[idx.desc] || "").trim() : "",
      img: idx.img !== -1 ? driveToDirect(cols[idx.img]) : ""
    });
  }

  return items;
}

async function loadProductsFromSheet() {
  if (
    !SHEET_CSV_URL ||
    SHEET_CSV_URL === "COLE_AQUI_O_LINK_CSV_DA_PLANILHA"
  ) return;

  try {
    const sep = SHEET_CSV_URL.includes("?") ? "&" : "?";

    const response = await fetch(
      `${SHEET_CSV_URL}${sep}t=${Date.now()}`
    );

    if (!response.ok) throw new Error("Falha ao carregar planilha");

    const text = await response.text();
    const parsed = csvToProducts(text);

    if (parsed.length > 0) {
      PRODUCTS = parsed.map(produto => {
        // Procura o produto correspondente no catálogo local pelo ID.
        const original = FALLBACK_PRODUCTS.find(
          p => String(p.id) === String(produto.id)
        );

        return {
          ...produto,

          // A imagem da planilha tem prioridade.
          // Se a planilha não tiver imagem, usa a do catálogo local (se existir).
          img: produto.img || original?.img || ""
        };
      });
    }

  } catch (err) {
    console.warn("Usando catálogo local:", err);
  }
}

// ==========================================================================
// 4. UTILITÁRIOS E SACOLA
// ==========================================================================

const brl = v => Number(v).toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const $ = s => document.querySelector(s);

function getStock(p) {
  return typeof p.s === "number" ? Math.max(0, p.s) : 0;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function art(p) {
  const t = TONES[p.id % 3];
  const dark = p.id % 3 === 0;
  const soldOut = getStock(p) <= 0;

  let badgeHtml = "";

  if (soldOut) {
    badgeHtml = '<span class="badge out">Esgotado</span>';
  } else if (p.f) {
    badgeHtml = '<span class="badge">Destaque</span>';
  }

  const hasImg = Boolean(p.img);

  // O desenho fica escondido atrás da foto e só aparece se a foto não carregar.
  const svgHtml = `<svg viewBox="0 0 64 64" fill="none"
        stroke="${dark ? '#E6C88A' : '#083B3A'}"
        stroke-width="2" stroke-linecap="round"
        stroke-linejoin="round" aria-hidden="true"
        ${hasImg ? 'style="display:none"' : ""}>
        ${ICON[p.k] || ICON.clip}
      </svg>`;

  const imgHtml = hasImg
    ? `<img src="${escapeHTML(p.img)}" alt="${escapeHTML(p.n)}" loading="lazy"
        referrerpolicy="no-referrer"
        onerror="this.style.display='none';this.nextElementSibling.style.display='';"
        style="width:100%;height:100%;object-fit:cover;display:block;">`
    : "";

  return `
    <div class="ph" style="background:linear-gradient(145deg,${t[0]},${t[1]})">
      ${badgeHtml}
      ${imgHtml}
      ${svgHtml}
    </div>`;
}

let cat = "Todos";
let cart = {};

try {
  cart = JSON.parse(localStorage.getItem("mflorall-cart") || "{}") || {};
} catch (e) {
  cart = {};
}

function save() {
  try {
    localStorage.setItem("mflorall-cart", JSON.stringify(cart));
  } catch (e) {}
}

function syncCartWithStock() {
  let adjusted = false;

  for (const id in cart) {
    const p = PRODUCTS.find(x => x.id == id);

    if (!p || getStock(p) <= 0) {
      delete cart[id];
      adjusted = true;
    } else if (cart[id] > getStock(p)) {
      cart[id] = getStock(p);
      adjusted = true;
    }
  }

  if (adjusted) {
    save();
    toast("Sacola ajustada conforme o estoque atual.");
  }
}

function getCategories() {
  return [
    "Todos",
    "Destaques",
    ...new Set(PRODUCTS.map(p => p.c))
  ];
}

function renderChips() {
  $("#chips").innerHTML = getCategories().map(c => `
    <button class="chip"
      aria-pressed="${c === cat}"
      data-c="${escapeHTML(c)}">
      ${escapeHTML(c)}
    </button>
  `).join("");
}

function renderGrid() {
  const q = $("#q").value.trim().toLowerCase();
  const under50 = $("#under").checked;

  const list = PRODUCTS.filter(p => {
    const matchCat =
      cat === "Todos" ||
      (cat === "Destaques" ? p.f : p.c === cat);

    const matchPrice = !under50 || p.p <= 50;

    const matchQuery =
      !q || (p.n + " " + p.c + " " + (p.desc || "")).toLowerCase().includes(q);

    return matchCat && matchPrice && matchQuery;
  });

  $("#grid").innerHTML = list.length
    ? list.map(p => {
        const stock = getStock(p);
        const soldOut = stock <= 0;
        const inCart = cart[p.id] || 0;
        const reachedLimit = !soldOut && inCart >= stock;

        const btnLabel = soldOut
          ? "Esgotado"
          : reachedLimit
            ? "Limite do estoque na sacola"
            : "Adicionar ao pedido";

        const stockLabel = soldOut
          ? "Sem unidades disponíveis"
          : stock <= 3
            ? `Restam ${stock} ${stock === 1 ? "unidade" : "unidades"}`
            : `${stock} disponíveis`;

        return `
          <article class="card ${soldOut ? "soldout" : ""}">
            ${art(p)}
            <div class="info">
              <small>${escapeHTML(p.c)}${p.tam ? ` · Tam: ${escapeHTML(p.tam)}` : ""}</small>
              <h3>${escapeHTML(p.n)}</h3>
              ${p.desc ? `<p style="font-size:13px;color:var(--mute);margin:2px 0 6px;line-height:1.4">${escapeHTML(p.desc)}</p>` : ""}
              <div class="price">${brl(p.p)}</div>
              <div class="stock-note">${stockLabel}</div>
              <button class="add" data-id="${p.id}"
                ${(soldOut || reachedLimit) ? "disabled" : ""}>
                ${btnLabel}
              </button>
            </div>
          </article>`;
      }).join("")
    : '<div class="empty">Nenhum produto encontrado. Tente outra palavra ou limpe os filtros.</div>';
}

function total() {
  let n = 0;
  let s = 0;

  for (const id in cart) {
    const p = PRODUCTS.find(x => x.id == id);

    if (p && getStock(p) > 0) {
      n += cart[id];
      s += cart[id] * p.p;
    }
  }

  return { n, s };
}

function message() {
  const lines = [];

  for (const id in cart) {
    const p = PRODUCTS.find(x => x.id == id);

    if (p && getStock(p) > 0) {
      lines.push(
        `• ${cart[id]}x ${p.n} — ${brl(cart[id] * p.p)}`
      );
    }
  }

  if (!lines.length) return "";

  return (
    `Olá! Quero fazer um pedido na m.florall (Toque floral) 🌿\n\n` +
    `${lines.join("\n")}\n\n` +
    `Total: ${brl(total().s)}\n\n` +
    `Vou fazer o pagamento via Pix e enviar o comprovante por aqui para confirmar meu pedido! ✨`
  );
}

// ==========================================================================
// 5. RENDERIZAÇÃO DA SACOLA
// ==========================================================================

function renderBag() {
  const { n, s } = total();

  const ids = Object.keys(cart).filter(id => {
    const p = PRODUCTS.find(x => x.id == id);
    return p && getStock(p) > 0;
  });

  $("#count").textContent = n;
  $("#sub").textContent = brl(s);

  $("#items").innerHTML = ids.length
    ? ids.map(id => {
        const p = PRODUCTS.find(x => x.id == id);
        const t = TONES[p.id % 3];
        const maxStock = getStock(p);
        const atMax = cart[id] >= maxStock;

        return `
          <div class="it">
            <div class="t" style="background:linear-gradient(145deg,${t[0]},${t[1]})"></div>
            <div>
              <b>${escapeHTML(p.n)}</b>
              <span>${brl(p.p)} · Máx. ${maxStock} un.</span>
              <div class="qty">
                <button data-d="-1" data-id="${id}" aria-label="Diminuir">−</button>
                <em>${cart[id]}</em>
                <button data-d="1" data-id="${id}" aria-label="Aumentar" ${atMax ? "disabled" : ""}>+</button>
              </div>
            </div>
            <div style="text-align:right">
              <b>${brl(p.p * cart[id])}</b><br>
              <button class="rm" data-rm="${id}">Remover</button>
            </div>
          </div>`;
      }).join("")
    : '<p style="color:var(--mute);padding:24px 0;text-align:center">Sua sacola está vazia. Adicione itens da vitrine para montar o pedido.</p>';

  const pixPayload = generatePixPayload(s);

  $("#pixCode").value = pixPayload || "Configure sua chave Pix no app.js";
  $("#copyPix").disabled = !pixPayload;

  $("#msg").value = message();

  $("#copy").disabled = !ids.length;
  $("#goDirect").disabled = !ids.length;

  $("#clear").style.display = ids.length ? "" : "none";

  save();
}

// ==========================================================================
// 6. NOTIFICAÇÕES E CONTROLES
// ==========================================================================

function toast(t) {
  const el = $("#toast");

  el.textContent = t;
  el.classList.add("on");

  clearTimeout(toast.t);

  toast.t = setTimeout(() => {
    el.classList.remove("on");
  }, 2800);
}

function bag(open) {
  $("#drawer").classList.toggle("on", open);
  $("#scrim").classList.toggle("on", open);
  $("#drawer").setAttribute("aria-hidden", String(!open));
}

async function copyTextFromElement(el, text) {
  if (!text) return false;

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {}

  try {
    el.removeAttribute("readonly");
    el.select();
    el.setSelectionRange(0, 99999);

    const ok = document.execCommand("copy");

    el.setAttribute("readonly", "");
    el.blur();

    return ok;
  } catch (e) {
    return false;
  }
}

// ==========================================================================
// 7. EVENTOS DA VITRINE
// ==========================================================================

document.querySelector("[data-all]").addEventListener("click", () => {
  cat = "Todos";
  renderChips();
  renderGrid();
});

document.querySelector("[data-dest]").addEventListener("click", () => {
  cat = "Destaques";
  renderChips();
  renderGrid();
});

$("#chips").addEventListener("click", e => {
  const b = e.target.closest("[data-c]");
  if (!b) return;

  cat = b.dataset.c;
  renderChips();
  renderGrid();
});

$("#q").addEventListener("input", renderGrid);
$("#under").addEventListener("change", renderGrid);

$("#grid").addEventListener("click", e => {
  const b = e.target.closest(".add");
  if (!b || b.disabled) return;

  const id = b.dataset.id;
  const p = PRODUCTS.find(x => x.id == id);

  if (!p) return;

  const maxStock = getStock(p);
  const currentQty = cart[id] || 0;

  if (maxStock <= 0 || currentQty >= maxStock) {
    toast("Limite de estoque atingido.");
    return;
  }

  cart[id] = currentQty + 1;

  renderBag();
  renderGrid();

  const c = $("#count");
  c.classList.remove("bump");
  void c.offsetWidth;
  c.classList.add("bump");

  toast("Item adicionado ao pedido!");
});

// ==========================================================================
// 8. EVENTOS DA SACOLA
// ==========================================================================

$("#items").addEventListener("click", e => {
  const d = e.target.closest("[data-d]");
  const r = e.target.closest("[data-rm]");

  if (d) {
    const id = d.dataset.id;
    const p = PRODUCTS.find(x => x.id == id);
    const maxStock = p ? getStock(p) : 0;
    const delta = Number(d.dataset.d);

    if (delta > 0 && cart[id] >= maxStock) {
      toast("Estoque máximo atingido.");
      return;
    }

    cart[id] += delta;

    if (cart[id] < 1) delete cart[id];

    renderBag();
    renderGrid();
  }

  if (r) {
    delete cart[r.dataset.rm];
    renderBag();
    renderGrid();
  }
});

$("#clear").addEventListener("click", () => {
  cart = {};
  renderBag();
  renderGrid();
});

$("#openBag").addEventListener("click", () => bag(true));
$("#closeBag").addEventListener("click", () => bag(false));
$("#scrim").addEventListener("click", () => bag(false));

document.addEventListener("keydown", e => {
  if (e.key === "Escape") bag(false);
});

// ==========================================================================
// 9. COPIAR PIX
// ==========================================================================

$("#copyPix").addEventListener("click", async () => {
  const code = $("#pixCode").value;

  const ok = await copyTextFromElement($("#pixCode"), code);

  toast(
    ok
      ? "Código Pix copiado! Cole no aplicativo do banco."
      : "Não foi possível copiar. Selecione e copie manualmente."
  );
});

// ==========================================================================
// 10. COPIAR RESUMO DO PEDIDO
// ==========================================================================

$("#copy").addEventListener("click", async () => {
  const t = message();

  if (!t) return;

  const ok = await copyTextFromElement($("#msg"), t);

  toast(
    ok
      ? "Resumo copiado! Cole no Direct de @m.florall."
      : "Não foi possível copiar. Selecione o texto manualmente."
  );
});

// ==========================================================================
// 11. ABRIR INSTAGRAM DIRECT
// ==========================================================================

$("#goDirect").addEventListener("click", () => {
  const t = message();

  if (!t) {
    toast("Adicione itens à sacola antes de continuar.");
    return;
  }

  const instagramTab = window.open(
    IG_DIRECT_URL,
    "_blank"
  );

  copyTextFromElement($("#msg"), t).then(ok => {
    toast(
      ok
        ? "Pedido copiado! Cole a mensagem no Direct."
        : "Instagram aberto! Copie o resumo da sacola."
    );
  });

  if (!instagramTab) {
    toast("Pop-up bloqueado. Permita a abertura do Instagram no navegador.");
  }
});

// ==========================================================================
// 12. INICIALIZAÇÃO
// ==========================================================================

async function init() {
  $("#yr").textContent = new Date().getFullYear();

  $("#grid").innerHTML =
    '<div class="empty">Carregando catálogo...</div>';

  await loadProductsFromSheet();

  syncCartWithStock();

  renderChips();
  renderGrid();
  renderBag();
}

init();