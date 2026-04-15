// ═══════════════════════════════════════════════════════
// Romantic particle effects — hearts, cherry blossoms,
// soft ambient particles, starfield
// ═══════════════════════════════════════════════════════
import * as THREE from 'three';

// ─── Floating Heart Particles ───
export class FloatingHearts {
  constructor(scene, count = 25, spread = 20) {
    this.particles = [];
    this.scene = scene;

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.28);
    heartShape.bezierCurveTo(0, 0.48, -0.14, 0.58, -0.28, 0.58);
    heartShape.bezierCurveTo(-0.56, 0.58, -0.56, 0.14, -0.56, 0.14);
    heartShape.bezierCurveTo(-0.56, -0.08, -0.33, -0.33, 0, -0.56);
    heartShape.bezierCurveTo(0.33, -0.33, 0.56, -0.08, 0.56, 0.14);
    heartShape.bezierCurveTo(0.56, 0.14, 0.56, 0.58, 0.28, 0.58);
    heartShape.bezierCurveTo(0.14, 0.58, 0, 0.48, 0, 0.28);
    const geo = new THREE.ShapeGeometry(heartShape);

    for (let i = 0; i < count; i++) {
      const hue = 0.92 + Math.random() * 0.08;
      const lightness = 0.55 + Math.random() * 0.2;
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(hue, 0.7, lightness),
        transparent: true,
        opacity: 0.1 + Math.random() * 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const s = 0.04 + Math.random() * 0.1;
      mesh.scale.set(s, s, s);
      mesh.position.set(
        (Math.random() - 0.5) * spread,
        Math.random() * 14 - 2,
        (Math.random() - 0.5) * spread
      );
      mesh.userData = {
        speed: 0.06 + Math.random() * 0.14,
        rotSpeed: (Math.random() - 0.5) * 0.015,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.3 + Math.random() * 0.5,
        baseX: mesh.position.x,
      };
      scene.add(mesh);
      this.particles.push(mesh);
    }
  }

  update(time) {
    for (const p of this.particles) {
      const d = p.userData;
      p.position.y += d.speed * 0.016;
      p.position.x = d.baseX + Math.sin(time * d.wobbleSpeed + d.wobble) * 0.6;
      p.rotation.z += d.rotSpeed;
      if (p.position.y > 13) {
        p.position.y = -3;
        d.baseX = (Math.random() - 0.5) * 20;
        p.position.x = d.baseX;
      }
    }
  }

  dispose() {
    for (const p of this.particles) {
      this.scene.remove(p);
      p.geometry.dispose();
      p.material.dispose();
    }
    this.particles = [];
  }
}

// ─── Cherry Blossom Petals ───
export class CherryBlossoms {
  constructor(scene, count = 40) {
    this.petals = [];
    this.scene = scene;

    const petalGeo = new THREE.CircleGeometry(0.06, 5);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(0.93 + Math.random() * 0.05, 0.6, 0.7 + Math.random() * 0.15),
        transparent: true,
        opacity: 0.15 + Math.random() * 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const petal = new THREE.Mesh(petalGeo, mat);
      petal.position.set(
        (Math.random() - 0.5) * 25,
        10 + Math.random() * 8,
        (Math.random() - 0.5) * 25
      );
      petal.userData = {
        fallSpeed: 0.3 + Math.random() * 0.5,
        swaySpeed: 0.5 + Math.random() * 1.0,
        swayAmount: 0.5 + Math.random() * 1.5,
        rotSpeed: (Math.random() - 0.5) * 2,
        phase: Math.random() * Math.PI * 2,
      };
      scene.add(petal);
      this.petals.push(petal);
    }
  }

  update(time) {
    for (const p of this.petals) {
      const d = p.userData;
      p.position.y -= d.fallSpeed * 0.016;
      p.position.x += Math.sin(time * d.swaySpeed + d.phase) * d.swayAmount * 0.005;
      p.position.z += Math.cos(time * d.swaySpeed * 0.7 + d.phase) * d.swayAmount * 0.003;
      p.rotation.x += d.rotSpeed * 0.016;
      p.rotation.y += d.rotSpeed * 0.5 * 0.016;

      if (p.position.y < -2) {
        p.position.y = 12 + Math.random() * 5;
        p.position.x = (Math.random() - 0.5) * 25;
        p.position.z = (Math.random() - 0.5) * 25;
      }
    }
  }

  dispose() {
    for (const p of this.petals) {
      this.scene.remove(p);
      p.geometry.dispose();
      p.material.dispose();
    }
    this.petals = [];
  }
}

// ─── Ambient Sparkle Particles ───
export class SparkleParticles {
  constructor(scene, count = 180, spread = 35) {
    this.scene = scene;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = Math.random() * 18 - 4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread;
      const c = new THREE.Color().setHSL(0.82 + Math.random() * 0.16, 0.5, 0.5 + Math.random() * 0.35);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.points = new THREE.Points(geo, mat);
    scene.add(this.points);
    this._base = positions.slice();
  }

  update(time) {
    const pos = this.points.geometry.attributes.position.array;
    for (let i = 0; i < pos.length / 3; i++) {
      pos[i * 3 + 1] = this._base[i * 3 + 1] + Math.sin(time * 0.25 + i * 0.7) * 0.25;
      pos[i * 3] = this._base[i * 3] + Math.sin(time * 0.15 + i * 0.4) * 0.12;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }

  dispose() {
    this.scene.remove(this.points);
    this.points.geometry.dispose();
    this.points.material.dispose();
  }
}

// ─── Stars ───
export class StarField {
  constructor(scene, count = 500) {
    this.scene = scene;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 38 + Math.random() * 25;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff, size: 0.12,
      transparent: true, opacity: 0.7,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.stars = new THREE.Points(geo, mat);
    scene.add(this.stars);
  }

  update(time) { this.stars.rotation.y = time * 0.003; }

  dispose() {
    this.scene.remove(this.stars);
    this.stars.geometry.dispose();
    this.stars.material.dispose();
  }
}

// ─── Heart Burst (on completion) ───
export class HeartBurst {
  constructor(scene, origin = new THREE.Vector3(0, 0, 0)) {
    this.particles = [];
    this.scene = scene;
    this.alive = true;
    this.age = 0;

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.25);
    heartShape.bezierCurveTo(0, 0.42, -0.12, 0.52, -0.25, 0.52);
    heartShape.bezierCurveTo(-0.5, 0.52, -0.5, 0.12, -0.5, 0.12);
    heartShape.bezierCurveTo(-0.5, -0.07, -0.3, -0.3, 0, -0.5);
    heartShape.bezierCurveTo(0.3, -0.3, 0.5, -0.07, 0.5, 0.12);
    heartShape.bezierCurveTo(0.5, 0.12, 0.5, 0.52, 0.25, 0.52);
    heartShape.bezierCurveTo(0.12, 0.52, 0, 0.42, 0, 0.25);
    const geo = new THREE.ShapeGeometry(heartShape);

    for (let i = 0; i < 25; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(0.9 + Math.random() * 0.1, 0.8, 0.55 + Math.random() * 0.2),
        transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const s = 0.06 + Math.random() * 0.12;
      mesh.scale.set(s, s, s);
      mesh.position.copy(origin);
      const angle = Math.random() * Math.PI * 2;
      const sp = 0.8 + Math.random() * 2.5;
      mesh.userData = {
        vx: Math.cos(angle) * sp * 0.4,
        vy: 0.8 + Math.random() * 2.5,
        vz: Math.sin(angle) * sp * 0.4,
        rotSpeed: (Math.random() - 0.5) * 0.15,
      };
      scene.add(mesh);
      this.particles.push(mesh);
    }
  }

  update(dt) {
    if (!this.alive) return;
    this.age += dt;
    for (const p of this.particles) {
      const d = p.userData;
      p.position.x += d.vx * dt;
      p.position.y += d.vy * dt;
      p.position.z += d.vz * dt;
      d.vy -= 2.5 * dt;
      p.rotation.z += d.rotSpeed;
      p.material.opacity = Math.max(0, 1 - this.age / 3);
    }
    if (this.age > 3) this.dispose();
  }

  dispose() {
    this.alive = false;
    for (const p of this.particles) {
      this.scene.remove(p);
      p.material.dispose();
    }
    this.particles = [];
  }
}
