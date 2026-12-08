// 地图缩放，与气象厅相同
const $ = (q, r = document) => r.querySelector(q), D = { zin: '放大', zout: '缩小', zre: '复原' };
export const Z = {}, zbtn = () => `<div class="zb">${[['in', 'zin', 'M12 5v14M5 12h14'], ['out', 'zout', 'M5 12h14'], ['re', 'zre', 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5']].map(([k, n, p]) => `<button data-z="${k}" aria-label="${document.body.classList.contains('only-at') ? { zin: 'Mora', zout: 'Meno', zre: 'Re-' }[n] : D[n]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}</div>`;
export const mapbox = (id, inner, cls = '', style = '') => `<div class="mapbox ${cls}" id="${id}" style="${style}"><div class="zl">${inner}</div>${zbtn()}</div>`;
let dragged = false;
export function zoomable(box) {
  const s = Z[box.id] ||= { z: 1, x: 0, y: 0 }, layer = $('.zl', box), pts = new Map(), mx = box.id === 'mq' ? 30 : 10;
  let start = null, armed = false;
  const apply = () => {
    s.z = Math.min(mx, Math.max(1, s.z)); const f = layer.offsetWidth / box.clientWidth || 1; s.x = Math.min(0, Math.max(1 - s.z * f, s.x)); s.y = Math.min(0, Math.max(1 - s.z, s.y));
    layer.style.transform = `translate(${s.x * 100 / f}%, ${s.y * 100}%) scale(${s.z})`;
    box.style.setProperty('--z', s.z); box.style.touchAction = s.z > 1 ? 'none' : 'pan-y'; box.classList.toggle('z2', s.z >= 1.7); box.classList.toggle('z3', s.z >= 3.2); box.classList.toggle('z4', s.z >= 7); box.classList.toggle('zoomed', s.z > 1);
  };
  const at = (e) => { const b = box.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
  const zoom = (f, p = [.5, .5]) => { const z = Math.min(mx, Math.max(1, s.z * f)), k = z / s.z; s.x = p[0] - (p[0] - s.x) * k; s.y = p[1] - (p[1] - s.y) * k; s.z = z; apply(); };
  box.addEventListener('click', (e) => { const k = e.target.closest('[data-z]')?.dataset.z; if (!k) return; if (k === 're') { s.z = 1; s.x = s.y = 0; apply(); } else zoom(k === 'in' ? 1.7 : 1 / 1.7); });
  box.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) zoom(2, at(e)); });
  box.addEventListener('wheel', (e) => { if (!armed && !e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0022)), at(e)); }, { passive: false });
  box.addEventListener('pointerleave', () => { if (!pts.size) armed = false; });
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('.zb')) return; armed = true; dragged = false; pts.set(e.pointerId, at(e)); start = null; });
  box.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = at(e), o = pts.get(e.pointerId);
    if (pts.size === 1) {
      start ||= o;
      if (!dragged && (s.z > 1 || layer.offsetWidth > box.clientWidth + 2) && Math.hypot(p[0] - start[0], p[1] - start[1]) * box.clientWidth > 6) { dragged = true; box.setPointerCapture(e.pointerId); }
      if (dragged) { s.x += p[0] - o[0]; s.y += p[1] - o[1]; apply(); }
      if (dragged || s.z === 1) pts.set(e.pointerId, p);
    } else if (pts.size === 2) {
      const q = [...pts].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(o[0] - q[0], o[1] - q[1]), d1 = Math.hypot(p[0] - q[0], p[1] - q[1]);
      dragged = true; pts.set(e.pointerId, p);
      if (d0 > .01) zoom(d1 / d0, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
    }
  });
  for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, (e) => { pts.delete(e.pointerId); start = null; });
  box.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
  apply();
}
export const bindZoom = (root = document) => root.querySelectorAll('.mapbox').forEach(zoomable);

