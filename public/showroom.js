// Editorial showroom, transparent demo stock and a personal shopping workspace.
let recentlyViewed=[];
try{const saved=JSON.parse(localStorage.getItem('lrv-recent')||'[]');if(Array.isArray(saved))recentlyViewed=saved.filter(x=>typeof x==='string').slice(0,6);}catch{}
const storedSearch=['search','condition','type','sort','budget','maxKm','gear','stock'];
try{const saved=JSON.parse(localStorage.getItem('lrv-search')||'{}');storedSearch.forEach(id=>{if(typeof saved[id]==='string'&&$('#'+id))$('#'+id).value=saved[id];});}catch{}
for(const id of storedSearch)$('#'+id)?.addEventListener('input',()=>{try{localStorage.setItem('lrv-search',JSON.stringify(Object.fromEntries(storedSearch.map(id=>[id,$('#'+id)?.value||'']))));}catch{}});
for(const id of ['type','vehicleType']){const select=$('#'+id);if(select&&!select.querySelector('option[value="Pickup"]'))select.add(new Option('Pickup','Pickup'));}
$('#stock').add(new Option('Demostración','Demostración'));
filters.insertAdjacentHTML('beforebegin',`<div class="catalog-intro"><div class="quick-choices"><button data-quick="city">Para la ciudad</button><button data-quick="suv">Espacio SUV</button><button data-quick="auto">Automáticos</button><button data-quick="budget">Hasta USD 15.000</button><button data-quick="pickup">Pickups</button></div><p class="catalog-disclosure">Las fichas marcadas <b>Demostración</b> tienen fotos de referencia y datos simulados. No son unidades a la venta.</p></div>`);
$('.quick-choices').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#resetFilters').click();if(b.dataset.quick==='city')$('#type').value='Hatch';if(b.dataset.quick==='suv')$('#type').value='SUV';if(b.dataset.quick==='pickup')$('#type').value='Pickup';if(b.dataset.quick==='auto')$('#gear').value='auto';if(b.dataset.quick==='budget')$('#budget').value='15000';render();});
const hero=$('.hero');hero.innerHTML=`<div class="hero-content"><p class="eyebrow">LRV / Selección automotriz</p><h1>El próximo capítulo<br>empieza al volante.</h1><p>Descubrí, compará y elegí con información. Una experiencia pensada alrededor de tu próximo auto.</p><div class="hero-actions"><a class="button primary" href="#catalogo">Explorar vehículos <span aria-hidden="true">↗</span></a></div><div class="hero-signature"><span>01 / Explorá</span><span>02 / Compará</span><span>03 / Coordiná</span></div></div><div id="heroVehicle" class="hero-vehicle"></div>`;
$('#catalogo .section-heading .eyebrow').textContent='Una selección para cada camino';
$('#catalogo .section-heading h2').textContent='Encontrá tu próxima historia.';
$('#contacto').insertAdjacentHTML('beforebegin',`<section class="section recent-section" id="recentSection" hidden><p class="eyebrow">Tu recorrido</p><h2>Volvé a los que te gustaron</h2><div id="recentVehicles" class="recent-grid"></div></section>`);
function renderRecent(){const items=recentlyViewed.map(id=>vehicles.find(v=>v.id===id)).filter(Boolean);$('#recentSection').hidden=!items.length;$('#recentVehicles').innerHTML=items.map(v=>`<button class="recent-card" data-recent="${v.id}"><img src="${esc(v.images?.[0])}" alt="${esc(v.brand+' '+v.model)}" loading="lazy"><span>${esc(v.brand)} ${esc(v.model)}</span><small>${v.demo?'Demostración · precio simulado':money(v.price)}</small></button>`).join('');$('#recentVehicles').querySelectorAll('button').forEach(b=>b.onclick=()=>detail(b.dataset.recent));}
let heroSelected='', heroPosition=0;
const heroControls=document.createElement('div');
heroControls.className='cinema-controls';
heroControls.innerHTML='<button type="button" data-hero-prev aria-label="Vehículo anterior">←</button><span class="cinema-count" aria-live="polite"></span><button type="button" data-hero-next aria-label="Vehículo siguiente">→</button>';
hero.append(heroControls);heroControls.hidden=true;
function cinemaStock(){const ready=vehicles.filter(v=>v.images?.length&&v.availability!=='Vendido');const real=ready.filter(v=>!v.demo);return real.length?real:ready;}
function paintCinema(direction=0){
 const list=cinemaStock();if(!list.length){heroControls.hidden=true;heroSelected='';$('#heroVehicle').replaceChildren();return;}
 let index=list.findIndex(v=>v.id===heroSelected);if(index<0)index=0;
 index=(index+direction+list.length)%list.length;const v=list[index];
 heroControls.hidden=list.length<2;
 heroControls.querySelector('.cinema-count').textContent=String(index+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');
 if(heroSelected===v.id&&$('#heroVehicle button'))return;
 heroSelected=v.id;
 const button=document.createElement('button');button.type='button';button.className='hero-car-link';button.setAttribute('aria-label','Explorar '+v.brand+' '+v.model);
 const img=document.createElement('img');img.alt=v.brand+' '+v.model+(v.demo?' · imagen de referencia':'');img.fetchPriority='high';img.decoding='async';
 const label=document.createElement('span');label.className='hero-image-label';label.append(document.createTextNode(v.demo?'Imagen de referencia / Demostración':'Del catálogo LRV'));
 const name=document.createElement('b');name.textContent=v.brand+' '+v.model;const action=document.createElement('span');action.textContent='Conocelo ↗';label.append(name,action);
 button.append(img,label);button.onclick=()=>detail(v.id);
 const previous=$('#heroVehicle button');
 const show=()=>{if(heroSelected!==v.id)return;$('#heroVehicle').replaceChildren(button);hero.classList.add('cinema-has-photo');};
 img.onload=show;img.onerror=()=>{if(heroSelected!==v.id)return;$('#heroVehicle').replaceChildren(button);hero.classList.remove('cinema-has-photo');};
 img.src=v.images[0];if(img.complete&&img.naturalWidth)show();
 if(!previous)show();
}
heroControls.querySelector('[data-hero-prev]').onclick=()=>paintCinema(-1);
heroControls.querySelector('[data-hero-next]').onclick=()=>paintCinema(1);
const showroomRender=render;
render=function(){showroomRender();
 document.querySelectorAll('.vehicle-card').forEach(card=>{const v=vehicles.find(v=>v.id===card.dataset.id);if(!v)return;card.querySelector('img').decoding='async';if(v.demo){card.classList.add('demo-card');card.querySelector('.availability').textContent='Demostración · no está a la venta';const p=document.createElement('p');p.className='reference-label';p.textContent='Foto de referencia · precio y km simulados';card.querySelector('.card-body').append(p);}});
 paintCinema();
 renderRecent();
};
const showroomDetail=detail;
let galleryIndex=0,galleryImages=[],galleryReturn;
document.body.insertAdjacentHTML('beforeend',`<div class="gallery-viewer" id="galleryViewer" role="dialog" aria-modal="true" aria-label="Galería ampliada" hidden><button id="galleryClose" aria-label="Cerrar galería">Cerrar ×</button><button id="galleryPrev" aria-label="Foto anterior">←</button><figure><img id="galleryImage" alt=""><figcaption id="galleryCaption"></figcaption></figure><button id="galleryNext" aria-label="Foto siguiente">→</button></div>`);
function updateGallery(){const image=galleryImages[galleryIndex];$('#galleryImage').src=image;$('#galleryImage').classList.remove('cinema-photo-in');void $('#galleryImage').offsetWidth;$('#galleryImage').classList.add('cinema-photo-in');$('#galleryCaption').textContent=`Foto ${galleryIndex+1} de ${galleryImages.length}`;$('#galleryPrev').disabled=$('#galleryNext').disabled=galleryImages.length<2;}
function galleryClose(){ $('#galleryViewer').hidden=true;galleryReturn?.focus();}
$('#galleryClose').onclick=galleryClose;$('#galleryPrev').onclick=()=>{galleryIndex=(galleryIndex-1+galleryImages.length)%galleryImages.length;updateGallery();};$('#galleryNext').onclick=()=>{galleryIndex=(galleryIndex+1)%galleryImages.length;updateGallery();};
document.addEventListener('keydown',e=>{if($('#galleryViewer').hidden)return;if(e.key==='Escape'){e.stopImmediatePropagation();galleryClose();}if(e.key==='ArrowLeft')$('#galleryPrev').click();if(e.key==='ArrowRight')$('#galleryNext').click();if(e.key==='Tab'){const buttons=[...$('#galleryViewer').querySelectorAll('button:not(:disabled)')],i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();}},true);
detail=function(id){showroomDetail(id);const v=vehicles.find(v=>v.id===id);if(!v)return;
 recentlyViewed=[id,...recentlyViewed.filter(x=>x!==id)].slice(0,6);try{localStorage.setItem('lrv-recent',JSON.stringify(recentlyViewed));}catch{}renderRecent();
 const form=$('#detailContent form');
 let interestButton;
 const layout=$('#detailContent .detail-layout'),visual=layout?.firstElementChild,summary=layout?.lastElementChild;
 if(summary){
  summary.classList.add('vehicle-summary-panel');
  const badges=summary.querySelector('.badges');
  if(badges&&!badges.querySelector('.availability')){const availability=document.createElement('span');availability.className='badge availability';availability.textContent=v.availability||'Disponible';badges.append(availability);}
  const specs=summary.querySelector('.specs');
  if(specs&&visual){const heading=document.createElement('h3');heading.className='specs-title';heading.textContent='Características principales';visual.append(heading,specs);}
  const actions=$('#detailContent .detail-actions');
  const advance=document.createElement('section');advance.className='advance-card';advance.innerHTML='<h3>Elegí cómo avanzar</h3><p>Consultá o coordiná una visita sin compromiso.</p>';
  interestButton=document.createElement('button');interestButton.type='button';interestButton.className='button primary interest-button';interestButton.textContent='¡Me interesa!';interestButton.setAttribute('aria-expanded','false');advance.append(interestButton);
  if(actions)advance.append(actions);summary.append(advance);
  if(form){form.classList.add('detail-contact-form');form.hidden=true;summary.append(form);}
  const revealForm=()=>{if(!form)return;form.hidden=false;interestButton.setAttribute('aria-expanded','true');interestButton.textContent='Formulario de contacto';form.scrollIntoView({behavior:'smooth',block:'nearest'});};
  interestButton.onclick=revealForm;
  actions?.querySelector('.visit-action')?.addEventListener('click',revealForm,true);
 }
 if(visual){
  visual.classList.add('vehicle-gallery-panel');
  const hint=document.createElement('p');hint.className='photo-expand-hint';hint.innerHTML='<b>Explorá cada detalle</b><span>Elegí una foto o ampliala a pantalla completa</span>';visual.prepend(hint);
  const main=visual.querySelector('.main-image');
  if(main){
   const stage=document.createElement('div');stage.className='vehicle-explorer cinema-stage';main.before(stage);stage.append(main);
   const controls=document.createElement('div');controls.className='cinema-gallery-controls';controls.innerHTML='<button type="button" data-photo-prev aria-label="Foto anterior">←</button><span class="cinema-photo-count" aria-live="polite"></span><button type="button" data-photo-next aria-label="Foto siguiente">→</button><button type="button" data-fullscreen aria-label="Ampliar foto">⤢</button>';stage.append(controls);
  }
 }
 if(v.demo){interestButton?.setAttribute('hidden','');form.hidden=true;$('#detailContent .visit-action').hidden=true;const banner=document.createElement('p');banner.className='demo-notice';banner.textContent='DEMOSTRACIÓN · Este vehículo no está a la venta. Precio, kilometraje y datos simulados; fotografía de referencia de otro mercado.';$('#detailContent').prepend(banner);}
 const openGallery=(index,returnElement)=>{galleryImages=v.images||[];if(!galleryImages.length)return;galleryIndex=index;galleryReturn=returnElement;$('#galleryImage').alt=`${v.brand} ${v.model}${v.demo?' · referencia':''}`;updateGallery();$('#galleryViewer').hidden=false;$('#galleryClose').focus();};
 const main=$('#detailContent .main-image'),thumbs=[...$('#detailContent').querySelectorAll('.thumbs img')],photos=v.images||[];
 let activePhoto=0,photoRequest=0;
 const count=$('#detailContent .cinema-photo-count'),prev=$('#detailContent [data-photo-prev]'),next=$('#detailContent [data-photo-next]');
 function updatePhotoControls(){if(count)count.textContent=photos.length?String(activePhoto+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0'):'Sin fotos';if(prev)prev.disabled=photos.length<2;if(next)next.disabled=photos.length<2;thumbs.forEach((t,i)=>{t.classList.toggle('cinema-selected',i===activePhoto);t.setAttribute('aria-pressed',String(i===activePhoto));});}
 function selectPhoto(index){
  if(!photos.length||!main)return;const requested=(index+photos.length)%photos.length;activePhoto=requested;updatePhotoControls();
  const token=++photoRequest;const preload=new Image();const apply=()=>{if(token!==photoRequest||!main.isConnected)return;main.src=photos[requested];main.classList.remove('cinema-photo-in');void main.offsetWidth;main.classList.add('cinema-photo-in');};
  preload.onload=apply;preload.onerror=apply;preload.src=photos[requested];if(preload.complete&&preload.naturalWidth)apply();
 }
 if(main){main.tabIndex=0;main.setAttribute('role','button');main.setAttribute('aria-label','Ampliar fotografía del vehículo');main.onclick=()=>openGallery(activePhoto,main);main.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();main.click();}};}
 thumbs.forEach((img,i)=>{img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','Ver foto '+(i+1));img.onclick=()=>selectPhoto(i);img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click();}};});
 if(prev)prev.onclick=()=>selectPhoto(activePhoto-1);if(next)next.onclick=()=>selectPhoto(activePhoto+1);
 const expand=$('#detailContent [data-fullscreen]');if(expand)expand.onclick=()=>openGallery(activePhoto,expand);
 updatePhotoControls();
 const stage=$('#detailContent .cinema-stage');let touchX=0,touchY=0;
 stage?.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;touchY=e.changedTouches[0].clientY;},{passive:true});
 stage?.addEventListener('touchend',e=>{if(e.target.closest('button'))return;const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)selectPhoto(activePhoto+(dx<0?1:-1));},{passive:true});
 const panel=$('#detailContent .detail-layout');if(panel){panel.classList.remove('cinema-detail-in');void panel.offsetWidth;panel.classList.add('cinema-detail-in');}
 const modal=$('#detailModal');if(modal)modal.scrollTop=0;
 if(v.photoCredit){const c=v.photoCredit;const credit=document.createElement('p');credit.className='photo-credit';credit.innerHTML=`Fotografía de referencia: ${esc(c.author)} · <a href="${esc(c.source)}" target="_blank" rel="noopener">Fuente original</a> · <a href="${esc(c.licenseUrl)}" target="_blank" rel="noopener">${esc(c.license)}</a>. Miniatura redimensionada; sin cambios de contenido.`;$('#detailContent .thumbs').after(credit);}
};
// Demo flags must remain explicit when a vehicle appears in a comparison.
const compareClick=$('#compareOpen').onclick;$('#compareOpen').onclick=()=>{compareClick();$('#compareContent').querySelectorAll('article').forEach((a,i)=>{const id=[...comparison][i],v=vehicles.find(v=>v.id===id);if(v?.demo){const p=document.createElement('p');p.className='reference-label';p.textContent='Demostración · foto de referencia y datos simulados';a.prepend(p);}});};
if(vehicles.length)render();
