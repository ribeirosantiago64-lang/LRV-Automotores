// Separate public pages share the existing catalog, vehicle sheets and private tools.
const publicPages = {
  '/': {name:'inicio', title:'LRV Automotores | Tu próximo vehículo'},
  '/vehiculos': {name:'vehiculos', title:'Vehículos | LRV Automotores'},
  '/nosotros': {name:'nosotros', title:'Nosotros | LRV Automotores'},
  '/contacto': {name:'contacto', title:'Contacto | LRV Automotores'},
  '/financiacion': {name:'financiacion', title:'Financiación | LRV Automotores'},
  '/vende-tu-usado': {name:'vende-tu-usado', title:'Vendé tu usado | LRV Automotores'},
  '/preguntas-frecuentes': {name:'preguntas-frecuentes', title:'Preguntas frecuentes | LRV Automotores'}
};
let currentPage = location.pathname.replace(/\/$/, '') || '/';
if (!publicPages[currentPage]) currentPage = '/vehiculos';
if (location.hash === '#catalogo') currentPage = '/vehiculos';
if (location.hash === '#contacto') currentPage = '/contacto';
if (location.hash === '#catalogo' || location.hash === '#contacto' || location.hash === '#/') history.replaceState(null,'',currentPage);
let detailReturnPage = currentPage;
const mainApp = $('#app');
$('.hero').dataset.pageSection = 'inicio';
$('#catalogo').dataset.pageSection = 'vehiculos';
$('.guidance').dataset.pageSection = 'inicio';
$('#recentSection').dataset.pageSection = 'inicio';
$('#contacto').dataset.pageSection = 'contacto';
$('.brand').href = '/';
$('#mainNavigation').querySelectorAll('a').forEach(link => link.remove());
$('#adminOpen').insertAdjacentHTML('beforebegin','<a href="/">Inicio</a><a href="/vehiculos">Vehículos</a><a href="/financiacion">Financiación</a><a href="/vende-tu-usado">Vendé tu usado</a><a href="/nosotros">Nosotros</a><a href="/preguntas-frecuentes">Preguntas frecuentes</a><a href="/contacto">Contacto</a>');
$('.hero-actions a').href = '/vehiculos';
$('#catalogo .section-heading h2').textContent = 'Todos los vehículos';
$('#catalogo').insertAdjacentHTML('afterbegin','<div class="page-heading"><p class="eyebrow">El catálogo LRV</p><h1>Encontrá tu próximo vehículo.</h1><p>Explorá el stock, filtrá por lo que necesitás y compará tus opciones.</p></div>');
$('.hero').insertAdjacentHTML('afterend',`<section class="section home-selection" data-page-section="inicio"><div class="section-heading"><div><p class="eyebrow">Para empezar tu recorrido</p><h2>Una primera mirada al stock.</h2></div><a class="text-link" href="/vehiculos">Ver todos los vehículos ↗</a></div><div class="home-featured-grid" id="homeFeatured"><p>Cargando selección…</p></div><p class="home-stock-note">Consultá por disponibilidad y coordiná una visita desde la ficha de cada vehículo.</p></section>`);
mainApp.insertAdjacentHTML('beforeend',`<section class="section about-page" data-page-section="nosotros" hidden><div class="page-heading"><p class="eyebrow">LRV / Automotores</p><h1>Tu próximo auto,<br>con atención personal.</h1><p>Un lugar para conocer vehículos, comparar opciones y conversar antes de decidir.</p></div><div class="about-grid"><article><span>01 / Información</span><h2>Conocé cada opción.</h2><p>Encontrá precio, características y fotografías en la ficha de cada vehículo. Si necesitás más información sobre una unidad, consultanos directamente.</p></article><article><span>02 / Atención</span><h2>Conversemos.</h2><p>Contanos qué buscás y qué uso pensás darle. Podés enviar una consulta o solicitar una visita desde el catálogo.</p></article><article><span>03 / Visita</span><h2>El siguiente paso, a tu ritmo.</h2><p>Coordiná para conocer el vehículo y confirmar sus características, estado y disponibilidad antes de avanzar.</p></article></div><div class="page-callout"><div><h2>Empezá por lo que te mueve.</h2><p>Explorá el catálogo o escribinos para conversar.</p></div><a class="button primary" href="/vehiculos">Explorar vehículos</a><a class="button secondary" href="/contacto">Contactar</a></div></section>`);
$('#contacto').insertAdjacentHTML('afterbegin','<div class="page-heading"><p class="eyebrow">Contacto / LRV</p><h1>Hablemos de tu próximo auto.</h1><p>Atención personalizada en Montevideo, Uruguay. Las visitas se coordinan previamente.</p></div>');
$('#contacto').insertAdjacentHTML('beforeend',`<form class="general-contact-form" id="generalContactForm"><h2>Contanos qué buscás.</h2><label>Nombre<input name="name" autocomplete="name" maxlength="100" required></label><label>Tu consulta<textarea name="message" rows="5" maxlength="1500" required placeholder="Busco un vehículo para…"></textarea></label><button class="button whatsapp" type="submit">Continuar en WhatsApp</button><p>Se abrirá WhatsApp con tu consulta preparada. Confirmá el envío allí.</p></form>`);
$('#generalContactForm').onsubmit = event => {
  event.preventDefault(); const data = new FormData(event.currentTarget);
  const name = String(data.get('name')).trim(), message = String(data.get('message')).trim();
  if (!name || !message) return;
  location.assign(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hola, soy ${name}. ${message}`)}`);
};
function paintFeatured() {
  const items = vehicles.filter(v => !v.demo && v.availability !== 'Vendido' && v.images?.length).slice(0,3);
  const grid = $('#homeFeatured'); grid.replaceChildren();
  if (!items.length) { const p = document.createElement('p'); p.textContent = vehicles.length ? 'Consultanos por las unidades disponibles o explorá el catálogo.' : 'No pudimos mostrar la selección. Abrí el catálogo para volver a intentarlo.'; grid.append(p); return; }
  for (const v of items) {
    const link = document.createElement('a'); link.className = 'featured-vehicle'; link.href = `/vehiculo/${encodeURIComponent(v.id)}`;
    const img = document.createElement('img'); img.src = v.images[0]; img.alt = `${v.brand} ${v.model}`; img.loading = 'lazy';
    const info = document.createElement('div'), heading = document.createElement('h3'), facts = document.createElement('p'), price = document.createElement('strong'), action = document.createElement('span');
    heading.textContent = `${v.brand} ${v.model}`; facts.textContent = `${v.year} · ${Number(v.km).toLocaleString('es-UY')} km · ${v.transmission}`; price.textContent = money(v.price); action.textContent = 'Conocer vehículo ↗';
    info.append(heading,facts,price,action); link.append(img,info); grid.append(link);
    link.onclick = event => { if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); detail(v.id); };
  }
}
function showPublicPage(path, focus=false) {
  const page = publicPages[path]; if (!page) return;
  currentPage = path; document.body.dataset.page = page.name;
  mainApp.querySelectorAll(':scope > [data-page-section]').forEach(section => {
    section.hidden = section.dataset.pageSection !== page.name || section.id === 'recentSection' && !recentlyViewed.some(id => vehicles.some(v=>v.id===id));
  });
  $('#mainNavigation').querySelectorAll('a').forEach(link => { if (link.getAttribute('href')===path) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current'); });
  if (!$('#detailModal').classList.contains('open')) document.title = page.title;
  if (focus) { window.scrollTo({top:0,behavior:'instant'}); const heading = mainApp.querySelector('[data-page-section]:not([hidden]) h1'); if (heading) { heading.tabIndex=-1; heading.focus({preventScroll:true}); } }
}
function goToPage(path) {
  document.querySelectorAll('.modal.open').forEach(modal => closeModal(modal.id));
  if (location.pathname!==path) history.pushState(null,'',path);
  showPublicPage(path,true); setMenu(false);
}
document.addEventListener('click',event=>{
  if(event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link=event.target.closest('a[href]'); if(!link || link.target || link.hasAttribute('download')) return;
  const url=new URL(link.href,location.href);
  if(url.origin===location.origin && publicPages[url.pathname] && !url.hash) { event.preventDefault(); goToPage(url.pathname); }
});
const pageDetail = detail;
detail = function(id) {
  if (!vehicles.some(v=>v.id===id)) return;
  if (!location.pathname.startsWith('/vehiculo/')) { detailReturnPage=currentPage; history.pushState(null,'',`/vehiculo/${encodeURIComponent(id)}`); }
  pageDetail(id);
};
const pageClose = closeModal;
closeModal = function(id) {
  pageClose(id);
  if(id==='detailModal') { history.replaceState(null,'',detailReturnPage); showPublicPage(detailReturnPage); }
};
window.addEventListener('popstate',()=>{
  const match=location.pathname.match(/^\/vehiculo\/([a-z0-9-]+)$/);
  if(match) { detail(match[1]); return; }
  document.querySelectorAll('.modal.open').forEach(modal=>{ if(modal.id==='detailModal') baseClose('detailModal'); else closeModal(modal.id); });
  showPublicPage(publicPages[location.pathname]?location.pathname:'/',true); setMenu(false);
});
const pageRender = render;
render = function() { pageRender(); paintFeatured(); updateFinanceVehicles(); showPublicPage(currentPage); };
$('#helpResults').onclick = () => { $('#type').value=$('#helpUse').value; $('#budget').value=$('#helpBudget').value; render(); goToPage('/vehiculos'); };
mountServicePages(); updateFinanceVehicles(); paintFeatured(); showPublicPage(currentPage);
