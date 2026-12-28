import * as THREE from 'three';

/**
 * What the metal reflects: a grey photo studio with one large soft light above,
 * a tall one to the left and a thin strip to the right that draws the edges.
 */
export function studio() {
  const scene = new THREE.Scene();
  const panel = (w: number, h: number, strength: number, position: [number, number, number], tint = '#ffffff') => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(strength), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  scene.add(new THREE.Mesh(new THREE.BoxGeometry(24, 16, 24), new THREE.MeshBasicMaterial({ color: '#2b302f', side: THREE.BackSide })));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshBasicMaterial({ color: '#4a504e' }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -6;
  scene.add(ground);
  panel(12, 8, 7, [-1, 7.4, 2]);
  panel(4, 9, 9, [-10.5, 2, 5], '#fff6ea');
  panel(1.2, 11, 12, [10.8, 2, 3], '#eaf3ff');
  panel(9, 3, 3, [2, 2.5, 11]);
  panel(8, 2, 4, [0, 4, -11]);
  return scene;
}
