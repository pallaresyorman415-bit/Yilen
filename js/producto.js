// Página dinámica de detalle: lee el producto desde productos.json usando ?id=
const WHATSAPP_NUMBER = "573000000000"; // Cambia por el número real del vendedor.
const root = document.querySelector("#product-detail");
const money = value => new Intl.NumberFormat("es-CO", {style:"currency",currency:"COP",maximumFractionDigits:0}).format(Number(value)||0);
const wa = name => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola, estoy interesado/a en el producto: ${name}. ¿Me pueden dar más información?`)}`;
const el = (tag, cls, value) => { const node=document.createElement(tag); if(cls) node.className=cls; if(value!==undefined && value!==null) node.textContent=String(value); return node; };

function productImages(product) {
  if (Array.isArray(product.imagenes) && product.imagenes.length) return product.imagenes.map(x => typeof x === "string" ? x : x?.url).filter(Boolean);
  return product.imagen ? [product.imagen] : [];
}
function addList(parent, title, values) {
  if (!Array.isArray(values) || !values.length) return;
  const section=el("section","detail-extra"); section.append(el("h2","extra-title",title));
  const list=el("ul","feature-list");
  values.forEach(item => {
    if (item && typeof item === "object") {
      const key=item.nombre || item.titulo || item.label || ""; const val=item.valor || item.descripcion || item.value || "";
      list.append(el("li","",key && val ? `${key}: ${val}` : key || val));
    } else list.append(el("li","",item));
  });
  section.append(list); parent.append(section);
}
function addObject(parent, title, values) {
  if (!values || typeof values !== "object" || Array.isArray(values)) return;
  const entries=Object.entries(values).filter(([,v])=>v!==null && v!==undefined && String(v).trim()!==""); if(!entries.length)return;
  const section=el("section","detail-extra"); section.append(el("h2","extra-title",title)); const dl=el("dl","spec-list");
  entries.forEach(([k,v])=>{dl.append(el("dt","",k.replace(/[_-]/g," ")));dl.append(el("dd","",v));}); section.append(dl); parent.append(section);
}
function makeGallery(product, images) {
  const gallery=el("section","product-gallery"), frame=el("div","gallery-main");
  const main=el("img","main-product-image"); main.alt=product.nombre || "Imagen del producto";
  const placeholder="https://placehold.co/900x700/11172d/a99aff?text=Imagen+no+disponible";
  main.src=images[0] || placeholder; main.onerror=()=>{main.onerror=null;main.src=placeholder;}; frame.append(main);
  const controls=el("div","gallery-controls"), prev=el("button","gallery-arrow","‹"), count=el("span","gallery-counter",""), next=el("button","gallery-arrow","›");
  prev.type=next.type="button"; prev.setAttribute("aria-label","Imagen anterior"); next.setAttribute("aria-label","Imagen siguiente"); controls.append(prev,count,next); frame.append(controls);
  const thumbs=el("div","gallery-thumbnails"); let active=0;
  function show(i){if(!images.length)return;active=(i+images.length)%images.length;main.src=images[active];count.textContent=`${active+1} / ${images.length}`;thumbs.querySelectorAll("button").forEach((b,n)=>{b.classList.toggle("active",n===active);b.setAttribute("aria-pressed",String(n===active));});}
  images.forEach((src,i)=>{const b=el("button","thumbnail-button");b.type="button";b.setAttribute("aria-label",`Ver imagen ${i+1}`);b.setAttribute("aria-pressed",String(i===0));const img=el("img");img.src=src;img.alt=`${product.nombre} - imagen ${i+1}`;img.loading="lazy";img.onerror=()=>b.hidden=true;b.append(img);b.addEventListener("click",()=>show(i));thumbs.append(b);});
  prev.addEventListener("click",()=>show(active-1));next.addEventListener("click",()=>show(active+1));
  controls.hidden=images.length<2;thumbs.hidden=images.length<2;count.textContent=images.length?`1 / ${images.length}`:"Sin imágenes";show(0);
  gallery.append(frame,thumbs);return gallery;
}
function render(product) {
  root.replaceChildren(); const images=productImages(product), info=el("div","product-detail-info");
  info.append(el("span","product-category",product.categoria || "Producto"));
  info.append(el("h1","detail-title",product.nombre || "Producto sin nombre"));
  if(product.marca)info.append(el("p","detail-meta",`Marca: ${product.marca}`));
  info.append(el("p","detail-price",money(product.precio)));
  const description=product.descripcion_larga || product.descripcion; if(description)info.append(el("p","detail-description",description));
  if(product.stock!==undefined && product.stock!==null && product.stock!=="")info.append(el("p","detail-meta",`Disponibilidad: ${product.stock}`));
  if(product.referencia || product.sku)info.append(el("p","detail-meta",`Referencia: ${product.referencia || product.sku}`));
  const buy=el("a","whatsapp-button detail-whatsapp","Consultar por WhatsApp");buy.href=wa(product.nombre || "este producto");buy.target="_blank";buy.rel="noopener noreferrer";info.append(buy);
  addList(info,"Características",product.caracteristicas || product.caracteristicas_tecnicas);
  addObject(info,"Especificaciones",product.especificaciones);addObject(info,"Detalles adicionales",product.detalles);
  if(Array.isArray(product.etiquetas)&&product.etiquetas.length)info.append(el("p","detail-tags",product.etiquetas.join(" · ")));
  root.append(makeGallery(product,images),info);document.title=`${product.nombre || "Producto"} | NOVAX`;
}
async function load(){
  const id=new URLSearchParams(location.search).get("id");
  if(!id){root.innerHTML='<p class="status-message">No se indicó qué producto deseas consultar. <a href="catalogo.html">Regresar al catálogo</a>.</p>';return;}
  try{const response=await fetch("data/productos.json");if(!response.ok)throw new Error(`HTTP ${response.status}`);const data=await response.json();if(!Array.isArray(data))throw new Error("El JSON debe contener una lista de productos.");const product=data.find(p=>String(p.id)===id);if(!product){root.innerHTML='<p class="status-message">No encontramos ese producto. <a href="catalogo.html">Volver al catálogo</a>.</p>';return;}render(product);}
  catch(error){console.error("Error al cargar el detalle:",error);root.innerHTML='<p class="status-message">No pudimos cargar el producto. Comprueba que data/productos.json esté disponible y ejecuta la página desde un servidor.</p>';}
}
document.querySelector("#year").textContent=new Date().getFullYear();load();
