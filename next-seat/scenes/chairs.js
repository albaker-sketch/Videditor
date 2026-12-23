// كراسي الورشة وأشخاصها (ثلاثي أبعاد)
export function chair(ctx, col, metal = '#3A3733') {
  const { THREE } = ctx, g = new THREE.Group(), R = ctx.RoundedBoxGeometry;
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: .62 }), k = new THREE.MeshStandardMaterial({ color: metal, roughness: .35, metalness: .5 });
  const add = (geo, mat, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); return o; };
  add(new R(1.25, .2, 1.15, 5, .09), m, 0, 1, 0);
  add(new R(1.25, 1.35, .18, 5, .09), m, 0, 1.68, -.55, -.12);
  for (const [x, z] of [[-.5, -.45], [.5, -.45], [-.5, .45], [.5, .45]]) add(new THREE.CylinderGeometry(.05, .035, 1, 12), k, x, .48, z);
  return g;
}
export function sitter(ctx, col, skin) {
  const { THREE } = ctx, g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: col, roughness: .8 }), s = new THREE.MeshStandardMaterial({ color: skin, roughness: .7 });
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(.42, .62, 8, 20), m); b.position.set(0, 1.78, -.08); g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(.33, 28, 22), s); h.position.set(0, 2.82, -.02); g.add(h);
  return g;
}
export function shadow(ctx, r, a = .5) {
  const { THREE } = ctx, c = document.createElement('canvas'); c.width = c.height = 128; const Y = c.getContext('2d');
  const gr = Y.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); Y.fillStyle = gr; Y.fillRect(0, 0, 128, 128);
  const o = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.y = .01; return o;
}
export function lights(ctx, st, k = 1) {
  const { THREE } = ctx; st.add(new THREE.AmbientLight('#FFE9DC', .55 * k)); const d = new THREE.DirectionalLight('#FFF1E6', 2.4 * k); d.position.set(3, 9, 6); st.add(d);
  const b = new THREE.DirectionalLight('#D97757', 1.6 * k); b.position.set(-5, 4, -6); st.add(b);
}
