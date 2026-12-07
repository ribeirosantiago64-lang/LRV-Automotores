// A 360° view only consumes an explicitly uploaded, ordered vehicle sequence.
const sequenceDetail = detail;
detail = function(id) {
  sequenceDetail(id);
  const v = vehicles.find(item => item.id === id);
  const visual = $('#detailContent .vehicle-gallery-panel');
  if (!v || !visual) return;
  const stage = visual.querySelector('.cinema-stage');
  const photo = stage?.querySelector('.main-image');
  if (!stage || !photo) return;
  const frames = v.rotation?.kind === 'photo-sequence' && v.rotation.confirmed === true &&
    Array.isArray(v.rotation.frames) && v.rotation.frames.length >= 12 && v.rotation.frames.length <= 72 &&
    v.rotation.frames.every(url => typeof url === 'string' && url.startsWith(`/media/vehicles/${v.id}/`)) ? v.rotation.frames : [];
  const tabs = document.createElement('div');
  tabs.className = 'view-tabs'; tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Visualización del vehículo');
  tabs.innerHTML = '<button type="button" data-view="360" aria-pressed="false">Vista 360°</button><button type="button" data-view="photos" aria-pressed="true">Fotos</button>';
  visual.querySelector('.photo-expand-hint')?.remove();
  visual.prepend(tabs);
  const spin = document.createElement('img');
  spin.className = 'rotation-image'; spin.alt = `${v.brand} ${v.model} · vista 360°`; spin.draggable = false; spin.hidden = true;
  const unavailable = document.createElement('div');
  unavailable.className = 'rotation-unavailable'; unavailable.hidden = true;
  unavailable.innerHTML = '<b>Vista 360° no disponible</b><p>Este vehículo todavía no tiene una secuencia fotográfica completa. Podés recorrer su galería en Fotos.</p>';
  const controls = document.createElement('section'); controls.className = 'rotation-controls'; controls.hidden = true;
  controls.innerHTML = '<div><label for="rotationAngle">Cambiar de vista</label><output for="rotationAngle">0°</output></div><input id="rotationAngle" type="range" min="0" max="360" step="1" value="0" aria-describedby="rotationHelp"><div class="rotation-scale"><span>0°</span><span>360°</span></div><p id="rotationHelp">Usá la barra con el mouse o las flechas del teclado. En celular, deslizá la barra.</p><p class="rotation-status" role="status"></p>';
  stage.append(spin, unavailable); stage.after(controls);
  const range = controls.querySelector('input');
  const output = controls.querySelector('output');
  let mode = 'photos', requestNumber = 0;
  const status = controls.querySelector('.rotation-status');
  function renderAngle() {
    if (!frames.length) return;
    const angle = Number(range.value), index = Math.round(angle / 360 * frames.length) % frames.length;
    output.textContent = `${angle}°`; range.setAttribute('aria-valuetext', `${angle} grados`);
    const token = ++requestNumber, image = new Image();
    status.textContent = 'Cargando vista…';
    image.onload = () => { if (token !== requestNumber || !spin.isConnected) return; spin.src = frames[index]; spin.hidden = mode !== '360'; status.textContent = ''; };
    image.onerror = () => { if (token !== requestNumber) return; spin.hidden = true; status.textContent = 'No se pudo cargar esta vista. Probá otra posición o abrí Fotos.'; };
    image.src = frames[index];
  }
  range.addEventListener('input', renderAngle);
  function setMode(next) {
    mode = next; requestNumber++;
    tabs.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === mode)));
    stage.classList.toggle('rotation-mode', mode === '360');
    photo.hidden = mode === '360'; spin.hidden = true;
    stage.querySelector('.cinema-gallery-controls').hidden = mode === '360';
    visual.querySelector('.thumbs').hidden = mode === '360';
    unavailable.hidden = mode !== '360' || !!frames.length;
    controls.hidden = mode !== '360' || !frames.length;
    if (mode === '360' && frames.length) renderAngle();
  }
  tabs.querySelectorAll('button').forEach(button => button.onclick = () => setMode(button.dataset.view));
  // Existing photo swipes are intercepted in sequence mode. The image never rotates by dragging.
  for (const type of ['touchstart','touchend']) stage.addEventListener(type, event => { if (mode === '360') event.stopImmediatePropagation(); }, {capture:true, passive:true});
  const availability = document.createElement('p'); availability.className = 'rotation-availability';
  availability.textContent = frames.length ? 'Vista 360° · secuencia fotográfica del vehículo' : 'Vista 360° no disponible · galería de fotos disponible';
  tabs.after(availability);
  const summary = $('#detailContent .vehicle-summary-panel');
  const specs = visual.querySelector('.specs');
  visual.querySelector('.specs-title')?.remove();
  if (specs && summary) summary.querySelector('.price').after(specs);
  if (frames.length) setMode('360');
};

const sequenceUpload = document.createElement('fieldset');
sequenceUpload.className = 'wide sequence-upload';
sequenceUpload.innerHTML = '<legend>Vista 360° real (opcional)</legend><p>Cargá de 12 a 72 tomas del mismo vehículo alrededor de una vuelta completa, con encuadre constante. No uses fotos de galería para simular un giro.</p><label>Secuencia fotográfica<input id="rotationPhotos" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple></label><small>Se ordenan por nombre: 001, 002, 003… Revisá el orden abajo. Hasta 5 MB por foto y 25 MB por guardado, incluyendo la galería.</small><p id="currentRotation"></p><ol id="rotationOrder"></ol><label class="sequence-confirm"><input id="rotationConfirmed" type="checkbox">Confirmo que son tomas consecutivas de una vuelta completa de este mismo vehículo.</label>';
$('#vehiclePhotos').closest('label').after(sequenceUpload);
let orderedRotationFiles = [];
function showSequenceOrder() {
  const list = $('#rotationOrder'); list.replaceChildren();
  orderedRotationFiles.forEach((file, index) => {
    const row = document.createElement('li'), name = document.createElement('span'); name.textContent = `${index + 1}. ${file.name}`;
    row.append(name);
    for (const [direction, label] of [[-1,'Subir'],[1,'Bajar']]) {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
      button.setAttribute('aria-label', `${label} ${file.name}`); button.disabled = index + direction < 0 || index + direction >= orderedRotationFiles.length;
      button.onclick = () => { const target = index + direction; [orderedRotationFiles[index],orderedRotationFiles[target]] = [orderedRotationFiles[target],orderedRotationFiles[index]]; $('#rotationConfirmed').checked = false; showSequenceOrder(); list.children[target].querySelector(`button:nth-of-type(${direction < 0 ? 1 : 2})`).focus(); };
      row.append(button);
    }
    list.append(row);
  });
}
$('#rotationPhotos').onchange = () => { orderedRotationFiles = [...$('#rotationPhotos').files].sort((a,b) => a.name.localeCompare(b.name, 'es', {numeric:true})); $('#rotationConfirmed').checked = false; showSequenceOrder(); };
const sequenceEdit = editVehicle;
editVehicle = function(id) { sequenceEdit(id); orderedRotationFiles = []; $('#rotationPhotos').value = ''; $('#rotationConfirmed').checked = false; showSequenceOrder(); const current = vehicles.find(v => v.id === id)?.rotation; $('#currentRotation').textContent = current?.frames?.length ? `Secuencia actual: ${current.frames.length} fotos. Se conserva si no cargás una nueva.` : 'Sin secuencia 360°. La galería convencional se conserva.'; };
$('#vehicleForm').addEventListener('reset', () => { orderedRotationFiles = []; $('#currentRotation').textContent = ''; showSequenceOrder(); });
const sequenceApi = api;
api = async function(url, options = {}) {
  if (url === '/api/vehicles' && options.body instanceof FormData && orderedRotationFiles.length) {
    if (orderedRotationFiles.length < 12 || orderedRotationFiles.length > 72 || !$('#rotationConfirmed').checked) throw new Error('Cargá de 12 a 72 fotos ordenadas y confirmá la vuelta completa del mismo vehículo.');
    for (const file of orderedRotationFiles) options.body.append('rotationPhotos', file);
    options.body.set('rotationConfirmed', 'true');
  }
  return sequenceApi(url, options);
};
