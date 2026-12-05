/* ============ 1) EDITA AQUÍ: WhatsApp e imágenes ============ */
const PLANOS = {                             // Qué se abre al hacer clic en cada parte
  planta1:  { t:'Primer piso',  img:'img/proyectos/piso1.jpg',  d:'Distribución de la planta baja.' },
  planta2:  { t:'Segundo piso', img:'img/proyectos/piso2.jpg', d:'Distribución de la planta alta.' },
  techo:    { t:'Techo',        img:'img/proyectos/techo.jpg',                     d:'Estructura de techumbre y acabado.' },
  ventanas: { t:'Ventanas',     img:'img/proyectos/ventanas.jpg',                     d:'Ventanas y puerta, listas para instalar.' },
  suelo:    { t:'Cimentación y piso', img:'img/proyectos/suelo.jpg',               d:'Base de concreto y piso de madera.' }
};
const PROYECTOS = [                          // Fotos del carrusel (carpeta public/img/proyectos/)
  { src:'img/proyectos/casa1.jpg', alt:'Proyecto 1: describe aquí la obra' },
  { src:'img/proyectos/casa2.jpg', alt:'Proyecto 2: describe aquí la obra' },
  { src:'img/proyectos/casa3.jpg', alt:'Proyecto 3: describe aquí la obra' },
  { src:'img/proyectos/casa4.jpg', alt:'Proyecto 4: describe aquí la obra' },
  { src:'img/proyectos/casa6.jpg', alt:'Proyecto 5: describe aquí la obra' }
];
/* ============================================================ */

const $ = s => document.querySelector(s);
const orange = $('#orange'), stage = $('#stage'), hero = $('#inicio'), labelsEl = $('#labels');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Escena ----------
const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
stage.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(35, 1, .1,100);
scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x1c2b3a, 1.2));
const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(4, 8, 5); scene.add(sun);
const house = new THREE.Group(); scene.add(house);

const lineMat = new THREE.LineBasicMaterial({ color:0x4fd8ff });
const pick = [], parts = {};
function part(name, offset){ const g = new THREE.Group(); g.userData = { name, offset }; house.add(g); parts[name] = g; return g; }
function addMesh(g, geo, color, x, y, z, opts = {}){
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness:.7, metalness:.1, transparent:!!opts.op, opacity:opts.op || 1, emissive:0x000000 }));
  m.position.set(x, y, z); m.userData.part = g.userData.name; g.add(m); pick.push(m);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineMat); e.position.copy(m.position); g.add(e);
  return m;
}
const box = (w,h,d) => new THREE.BoxGeometry(w,h,d);

// Suelo: losa + piso de madera
const suelo = part('suelo', 0);
addMesh(suelo, box(4.7,.3,3.7), 0x7d8a99, 0, .15, 0);
addMesh(suelo, box(4.4,.12,3.4), 0xa8754a, 0, .36, 0);

// Estructura: dos plantas de muros
function storey(name, off, y){
  const g = part(name, off);
  addMesh(g, box(4,1.4,.15), 0x8fa8c8, 0, y, 1.425);
  addMesh(g, box(4,1.4,.15), 0x8fa8c8, 0, y, -1.425);
  addMesh(g, box(.15,1.4,3), 0x8fa8c8, 1.925, y, 0);
  addMesh(g, box(.15,1.4,3), 0x8fa8c8, -1.925, y, 0);
  addMesh(g, box(.1,1.4,2.7), 0x6f87a8, .5, y, 0);       // muro interior
  addMesh(g, box(3.9,.1,2.9), 0x9fb4cf, 0, y - .65, 0);  // losa
  return g;
}
storey('planta1', .9, 1.12); storey('planta2', 1.8, 2.52);

// Ventanas y puerta (cada una sale hacia afuera al separarse)
const ventanas = part('ventanas', 0), wins = [];
function win(x, y, z, nx, nz, lvl, door){
  const w = new THREE.Group(); w.position.set(x, y, z);
  w.userData = { base:w.position.clone(), nx, nz, lvl };
  const h = door ? 1.1 : .8;
  const geo = box(nx ? .1 : .7, h, nz ? .1 : .7);
  const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color:door ? 0xb98355 : 0xf0f0f0, roughness:.6 }));
  f.userData.part = 'ventanas'; w.add(f); pick.push(f);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineMat); w.add(e);
  ventanas.add(w); wins.push(w); return w;
}
[[-1.3,1.3],[1.3,1.3]].forEach(([x,y]) => win(x, y, 1.53, 0, 1, 0));
win(0, 1.0, 1.53, 0, 1, 0, true);
[[-1.3,2.7],[0,2.7],[1.3,2.7]].forEach(([x,y]) => win(x, y, 1.53, 0, 1, 1));
[[-.8,1.3],[.8,2.7]].forEach(([z,y]) => win(2.03, y, z, 1, 0, y > 2 ? 1 : 0));
[[-.8,1.3],[.8,2.7]].forEach(([z,y]) => win(-2.03, y, z, -1, 0, y > 2 ? 1 : 0));

// Techo a dos aguas
const techo = part('techo', 3.1);
const sh = new THREE.Shape(); sh.moveTo(-2,0); sh.lineTo(2,0); sh.lineTo(0,1.4); sh.closePath();
const rg = new THREE.ExtrudeGeometry(sh, { depth:4.8, bevelEnabled:false });
const roof = addMesh(techo, rg, 0x3d4f6a, -2.4, 3.22, 0); roof.rotation.y = Math.PI / 2;
roof.parent.children.at(-1).rotation.y = Math.PI / 2;

// ---------- Etiquetas tipo plano ----------
const LABELS = [['techo','Techo'],['ventanas','Ventanas'],['planta2','Estructura · planta alta'],['planta1','Estructura · planta baja'],['suelo','Suelo y cimentación']];
const lbEls = LABELS.map(([k, txt]) => { const d = document.createElement('div'); d.className = 'lb'; d.textContent = txt; labelsEl.appendChild(d); return [k, d]; });

// ---------- Scroll → progreso p (0..1). Suavizado: cp ----------
let p = 0, cp = 0, dirty = true, visible = true;
const smooth = t => t * t * (3 - 2 * t), clamp = t => Math.min(1, Math.max(0, t));
function readScroll(){
  const r = hero.getBoundingClientRect(), run = hero.offsetHeight - innerHeight;
  p = clamp(-r.top / run);
  $('#hint').style.opacity = p > .03 ? 0 : 1; dirty = true;
}
addEventListener('scroll', readScroll, { passive:true });

// ---------- Tamaño ----------
function resize(){
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true;
}
new ResizeObserver(resize).observe(stage);

// ---------- Dibujo ----------
const tmp = new THREE.Vector3(), bb = new THREE.Box3(), wp = new THREE.Vector3(), nrm = new THREE.Vector3();
const A = new THREE.Vector3(5.2, 4.2, 9), B = new THREE.Vector3(6.4, 5.6, 12.5);
function frame(){
  const e = 1 - smooth(clamp(cp / .5));                // 1 = separada, 0 = armada
  const d = smooth(clamp((cp - .58) / .3));            // viaje hacia la ventana
  const rr = clamp((cp - .82) / .16);                  // círculo naranja
  for (const k in parts) { const g = parts[k]; if (k !== 'ventanas') g.position.y = g.userData.offset * e; }
  const lv = [0, .9, 1.8];
  wins.forEach(w => { const u = w.userData;
    w.position.set(u.base.x + u.nx * 1.4 * e, u.base.y + lv[u.lvl + 1] * e + .35 * e, u.base.z + u.nz * 1.4 * e); });
  house.rotation.y = -.6 + (1 - e) * .35;
  house.updateMatrixWorld(true);
  // Móvil/vertical: casa más pequeña y más abajo para dejar ver el título
  const port = cam.aspect < .7, k = port ? 1.75 : 1;
  const look = new THREE.Vector3(0, 1.9 + .9 * e + (port ? 1.9 : 0), 0);
  const pos = A.clone().lerp(B, e).sub(look).multiplyScalar(k).add(look);
  wins[0].getWorldPosition(wp);                        // ventana frontal izquierda
  nrm.set(0, 0, 1).applyQuaternion(house.quaternion);
  pos.lerp(wp.clone().addScaledVector(nrm, .5), d); look.lerp(wp, d);
  cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld(true);
  renderer.render(scene, cam);
  const W = stage.clientWidth, H = stage.clientHeight;
  tmp.copy(wp).project(cam);
  orange.style.clipPath = `circle(${rr * Math.hypot(W, H)}px at ${(tmp.x * .5 + .5) * W}px ${(-tmp.y * .5 + .5) * H}px)`;
  lbEls.forEach(([k, el]) => {
    bb.setFromObject(parts[k]).getCenter(tmp).project(cam);
    el.style.left = (tmp.x * .5 + .5) * W + 'px'; el.style.top = (-tmp.y * .5 + .5) * H + 'px';
    el.style.opacity = Math.min(1, e * 3) * (1 - d);
  });
}
function loop(){
  if (visible && !document.hidden) {
    cp = reduce ? p : cp + (p - cp) * .1;
    if (Math.abs(p - cp) < .0004) cp = p;
    if (dirty || cp !== p) { frame(); dirty = cp !== p; }
  }
  requestAnimationFrame(loop);
}
new IntersectionObserver(([en]) => { visible = en.isIntersecting; dirty = true; }, { rootMargin:'200px' }).observe(hero);

// ---------- Clic en partes ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function hit(ev){
  const r = renderer.domElement.getBoundingClientRect();
  ptr.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ptr, cam); return ray.intersectObjects(pick)[0];
}
let down = null;
stage.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
stage.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const h = hit(e); if (h) openInfo(h.object.userData.part);
});
stage.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const h = hit(e); stage.style.cursor = h ? 'pointer' : '';
  pick.forEach(m => m.material.emissive.setHex(h && m.userData.part === h.object.userData.part ? 0x113344 : 0));
  dirty = true;
});

// ---------- Ventana emergente ----------
const modal = $('#modal'), mi = $('#mi');
function openInfo(k){
  const p = PLANOS[k]; $('#mt').textContent = p.t; $('#md').textContent = p.d;
  mi.style.display = 'none'; mi.alt = p.t;
  if (p.img) { mi.onload = () => mi.style.display = 'block';
    mi.onerror = () => { $('#md').textContent = p.d + ' (Agrega la imagen: ' + p.img + ')'; };
    mi.src = p.img; }
  modal.showModal();
}
$('#close').onclick = () => modal.close();
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

// ---------- Carrusel de proyectos (solo la foto elegida se ve a color) ----------
const track = $('#track'); let selBtn = null;
function select(btn){
  selBtn = selBtn === btn ? null : btn;
  track.querySelectorAll('.card').forEach(c => c.setAttribute('aria-pressed', String(c === selBtn)));
}
PROYECTOS.forEach(pr => {
  const li = document.createElement('li'), b = document.createElement('button'), im = new Image();
  b.type = 'button'; b.className = 'card'; b.setAttribute('aria-pressed', 'false');
  im.alt = pr.alt; im.loading = 'lazy'; im.src = pr.src;
  im.onerror = () => { im.remove(); const s = document.createElement('span'); s.className = 'ph'; s.textContent = 'Agrega la foto: ' + pr.src; b.appendChild(s); };
  b.appendChild(im); b.addEventListener('click', () => select(b)); li.appendChild(b); track.appendChild(li);
});
const slide = dir => track.scrollBy({ left: dir * track.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' });
// En celular (sin cursor) se colorea sola la foto que queda a la vista
if (matchMedia('(hover: none)').matches) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { selBtn = en.target; track.querySelectorAll('.card').forEach(c => c.setAttribute('aria-pressed', String(c === selBtn))); }
  }), { root: track, threshold: .6 });
  track.querySelectorAll('.card').forEach(c => io.observe(c));
}
$('#prev').onclick = () => slide(-1); $('#next').onclick = () => slide(1);
$('#reset').onclick = () => { selBtn = null; track.querySelectorAll('.card').forEach(c => c.setAttribute('aria-pressed', 'false')); };

// ---------- Formulario: el servidor valida y arma el enlace de WhatsApp ----------
const form = $('#form'), status = $('#status'), t0 = Date.now();
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const f = new FormData(form); status.textContent = 'Enviando...';
  try {
    const r = await fetch('/api/contact', { method:'POST', headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify({ nombre:f.get('nombre'), tipo:f.get('tipo'), msg:f.get('msg'), website:f.get('website'), t:t0 }) });
    const j = await r.json();
    if (!j.ok) { status.textContent = j.error || 'No se pudo enviar.'; return; }
    if (j.url && j.url.startsWith('https://wa.me/')) { status.textContent = 'Abriendo WhatsApp...'; location.href = j.url; }
    else status.textContent = 'Listo.';
  } catch { status.textContent = 'Sin conexión con el servidor. Intenta de nuevo.'; }
});

readScroll(); resize(); cp = p; requestAnimationFrame(loop);
