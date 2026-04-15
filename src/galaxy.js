// ═══════════════════════════════════════════════════════
// Love Galaxy — 50 glowing orbs in a beautiful spiral
// ═══════════════════════════════════════════════════════
import * as THREE from 'three';
import { DATE_IDEAS } from './data.js';
import { loveState } from './state.js';
import { StarField, SparkleParticles, FloatingHearts } from './effects.js';

export class GalaxyScene {
  constructor() {
    this.objects = [];
    this.lights = [];
    this.orbs = [];
  }

  build(scene) {
    this.scene = scene;
    scene.fog = new THREE.FogExp2(0x040310, 0.012);
    scene.background = new THREE.Color(0x030208);

    // Lighting
    const ambient = new THREE.AmbientLight(0x1a0e30, 0.6);
    scene.add(ambient);
    this.lights.push(ambient);

    // Central warm glow
    const centerLight = new THREE.PointLight(0xe84393, 2.5, 22);
    centerLight.position.set(0, 2, 0);
    scene.add(centerLight);
    this.lights.push(centerLight);

    // Gold accent
    const goldLight = new THREE.PointLight(0xf9ca24, 1.2, 18);
    goldLight.position.set(5, 5, 5);
    scene.add(goldLight);
    this.lights.push(goldLight);

    // Calculate spiral positions
    const positions = [];
    for (let i = 0; i < 50; i++) {
      const t = i / 50;
      const angle = t * Math.PI * 5.5; // ~2.75 spirals
      const radius = 2.5 + t * 11;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = Math.sin(t * Math.PI * 3.5) * 2.2 + t * 3.5;
      positions.push(new THREE.Vector3(x, y, z));
    }

    // Connecting ribbon (soft glowing line)
    for (let i = 0; i < positions.length - 1; i++) {
      const points = [positions[i], positions[i + 1]];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const completed = loveState.isCompleted(i + 1) && loveState.isCompleted(i + 2);
      const lineMat = new THREE.LineBasicMaterial({
        color: completed ? 0xe84393 : 0x1a0e28,
        transparent: true,
        opacity: completed ? 0.45 : 0.12,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      scene.add(line);
      this.objects.push(line);
    }

    // Create 50 orbs
    for (let i = 0; i < 50; i++) {
      const date = DATE_IDEAS[i];
      const pos = positions[i];
      const completed = loveState.isCompleted(date.id);

      const group = new THREE.Group();

      // Main orb
      const orbGeo = new THREE.SphereGeometry(0.32, 24, 24);
      const orbMat = new THREE.MeshStandardMaterial({
        color: completed ? 0xe84393 : 0x5b2d8e,
        emissive: completed ? 0xe84393 : 0x3b1d5e,
        emissiveIntensity: completed ? 0.4 : 0.15,
        roughness: 0.28,
        metalness: 0.55,
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      group.add(orb);

      // Soft glow ring
      const ringGeo = new THREE.TorusGeometry(0.45, 0.015, 8, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: completed ? 0xfd79a8 : 0x5b2d8e,
        transparent: true,
        opacity: completed ? 0.4 : 0.15,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      group.add(ring);

      // Number label
      const labelCanvas = document.createElement('canvas');
      labelCanvas.width = 96;
      labelCanvas.height = 96;
      const ctx = labelCanvas.getContext('2d');
      ctx.clearRect(0, 0, 96, 96);
      ctx.fillStyle = completed ? '#fd79a8' : '#9f6cd8';
      ctx.font = 'bold 44px Quicksand, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${i + 1}`, 48, 48);
      const labelTex = new THREE.CanvasTexture(labelCanvas);
      const labelGeo = new THREE.PlaneGeometry(0.35, 0.35);
      const labelMat = new THREE.MeshBasicMaterial({
        map: labelTex, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      });
      const label = new THREE.Mesh(labelGeo, labelMat);
      label.position.y = 0.55;
      group.add(label);

      // Completed heart badge
      if (completed) {
        const hCanvas = document.createElement('canvas');
        hCanvas.width = 48;
        hCanvas.height = 48;
        const hctx = hCanvas.getContext('2d');
        hctx.font = '36px serif';
        hctx.textAlign = 'center';
        hctx.textBaseline = 'middle';
        hctx.fillText('💖', 24, 24);
        const hTex = new THREE.CanvasTexture(hCanvas);
        const hGeo = new THREE.PlaneGeometry(0.25, 0.25);
        const hMat = new THREE.MeshBasicMaterial({
          map: hTex, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        });
        const heartBadge = new THREE.Mesh(hGeo, hMat);
        heartBadge.position.y = -0.5;
        group.add(heartBadge);
      }

      group.position.copy(pos);
      group.userData = {
        dateId: date.id,
        isOrb: true,
        completed,
        baseY: pos.y,
        date,
      };

      scene.add(group);
      this.orbs.push(group);
      this.objects.push(group);
    }

    // Nebula clouds (soft pink/purple)
    for (let i = 0; i < 12; i++) {
      const geo = new THREE.SphereGeometry(2 + Math.random() * 3, 8, 8);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(0.88 + Math.random() * 0.1, 0.4, 0.12),
        transparent: true,
        opacity: 0.03 + Math.random() * 0.03,
        depthWrite: false,
      });
      const cloud = new THREE.Mesh(geo, mat);
      cloud.position.set(
        (Math.random() - 0.5) * 28,
        Math.random() * 10 - 1,
        (Math.random() - 0.5) * 28
      );
      scene.add(cloud);
      this.objects.push(cloud);
    }

    // Effects
    this.stars = new StarField(scene, 550);
    this.sparkles = new SparkleParticles(scene, 80, 40);
    this.hearts = new FloatingHearts(scene, 10, 30);

    return this;
  }

  getInteractables() { return this.orbs; }

  getCameraPosition() {
    return {
      position: new THREE.Vector3(0, 14, 20),
      lookAt: new THREE.Vector3(0, 4, 0),
    };
  }

  update(time) {
    for (const orb of this.orbs) {
      orb.position.y = orb.userData.baseY + Math.sin(time * 0.6 + orb.userData.dateId * 0.4) * 0.12;
      orb.children[0].rotation.y = time * 0.2 + orb.userData.dateId;
    }
    this.stars.update(time);
    this.sparkles.update(time);
    this.hearts.update(time);
  }

  dispose() {
    this.stars.dispose();
    this.sparkles.dispose();
    this.hearts.dispose();
    for (const obj of this.objects) this.scene.remove(obj);
    for (const l of this.lights) this.scene.remove(l);
    this.scene.fog = null;
    this.scene.background = null;
    this.objects = [];
    this.lights = [];
    this.orbs = [];
  }
}
