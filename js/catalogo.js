// NOVAX — Catálogo conectado a data/productos.json

// Reemplaza este número por el WhatsApp del vendedor, con código de país.
// Colombia: 57 + número de celular. No incluyas +, espacios ni guiones.
const WHATSAPP_NUMBER = "573000000000";

const productGrid = document.querySelector("#product-grid");
const categoryFilters = document.querySelector("#category-filters");
const priceFilter = document.querySelector("#price-filter");
const searchInput = document.querySelector("#search-input");
const clearSearch = document.querySelector("#clear-search");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");

let products = [];
let activeCategory = "todas";

const formatCOP = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(value);

function createProductCard(product, index) {
  const card = document.createElement("article");
  card.className = "product-card reveal";
  card.style.setProperty("--delay", `${(index % 4) * 75}ms`);
  card.tabIndex = 0;
  card.setAttribute("role", "link");
  card.setAttribute("aria-label", `Ver detalles de ${product.nombre}`);
  const detailUrl = `producto.html?id=${encodeURIComponent(product.id)}`;
  card.addEventListener("click", (event) => {
    if (event.target.closest("a, button")) return;
    window.open(detailUrl, "_blank", "noopener");
  });
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      if (event.target === card) {
        event.preventDefault();
        window.open(detailUrl, "_blank", "noopener");
      }
    }
  });

  const imageWrap = document.createElement("div");
  imageWrap.className = "product-image-wrap";

  const image = document.createElement("img");
  image.className = "product-image";
  const productImages = Array.isArray(product.imagenes) && product.imagenes.length
    ? product.imagenes
    : (product.imagen ? [product.imagen] : []);
  image.src = productImages[0] || "";
  image.alt = product.nombre;
  image.loading = "lazy";
  image.onerror = () => {
    image.src = "https://placehold.co/700x500/11172d/a99aff?text=Producto+NOVAX";
  };

  const category = document.createElement("span");
  category.className = "product-category";
  category.textContent = product.categoria;

  imageWrap.append(image, category);

  const info = document.createElement("div");
  info.className = "product-info";

  const name = document.createElement("h3");
  name.textContent = product.nombre;

  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent = product.descripcion;

  const bottom = document.createElement("div");
  bottom.className = "product-bottom";

  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatCOP(product.precio);
  bottom.append(price);

  const detailsLink = document.createElement("a");
  detailsLink.className = "details-link";
  detailsLink.href = detailUrl;
  detailsLink.target = "_blank";
  detailsLink.rel = "noopener noreferrer";
  detailsLink.textContent = "Ver detalles del producto ↗";


  const whatsapp = document.createElement("a");
  whatsapp.className = "whatsapp-button";
  whatsapp.href = makeWhatsAppLink(product.nombre);
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener noreferrer";
  whatsapp.innerHTML = '<span aria-hidden="true">◉</span> Consultar por WhatsApp';
  whatsapp.setAttribute("aria-label", `Consultar por WhatsApp sobre ${product.nombre}`);

  info.append(name, description, bottom, detailsLink, whatsapp);
  card.append(imageWrap, info);
  return card;
}

function makeWhatsAppLink(productName) {
  const message = `Hola, estoy interesado/a en el producto: ${productName}. ¿Me pueden dar más información?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function getFilteredProducts() {
  const selectedPrice = priceFilter.value;
  const searchTerm = searchInput.value.trim().toLocaleLowerCase("es");

  return products.filter((product) => {
    const matchesCategory =
      activeCategory === "todas" || product.categoria === activeCategory;
    const searchableText = `${product.nombre} ${product.descripcion}`.toLocaleLowerCase("es");
    const matchesSearch = searchableText.includes(searchTerm);

    let matchesPrice = true;
    if (selectedPrice === "menor30") matchesPrice = product.precio < 30000;
    if (selectedPrice === "mayor100") matchesPrice = product.precio > 100000;

    return matchesCategory && matchesPrice && matchesSearch;
  });
}

function renderProducts() {
  const filteredProducts = getFilteredProducts();
  productGrid.replaceChildren();
  resultCount.textContent = filteredProducts.length;
  emptyState.hidden = filteredProducts.length !== 0;
  clearSearch.hidden = searchInput.value.length === 0;

  if (filteredProducts.length === 0) return;

  const fragment = document.createDocumentFragment();
  filteredProducts.forEach((product, index) => {
    fragment.appendChild(createProductCard(product, index));
  });
  productGrid.appendChild(fragment);
  observeRevealElements();
}

function observeRevealElements() {
  const elements = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  elements.forEach((element) => observer.observe(element));
}

async function loadProducts() {
  try {
    const response = await fetch("data/productos.json");
    if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("El JSON debe contener una lista de productos.");

    products = data;
    renderProducts();
  } catch (error) {
    console.error("No fue posible cargar productos.json:", error);
    productGrid.innerHTML = '<p class="loading-state">No pudimos cargar el catálogo. Comprueba que estás ejecutando el proyecto desde un servidor local y que existe data/productos.json.</p>';
    resultCount.textContent = "0";
  }
}

categoryFilters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  categoryFilters.querySelectorAll(".category-chip").forEach((chip) => {
    const isActive = chip === button;
    chip.classList.toggle("active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  });
  renderProducts();
});

priceFilter.addEventListener("change", renderProducts);
searchInput.addEventListener("input", renderProducts);
clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.focus();
  renderProducts();
});

document.querySelector("#general-whatsapp").href = makeWhatsAppLink("el catálogo completo");
document.querySelector("#year").textContent = new Date().getFullYear();

observeRevealElements();
loadProducts();
