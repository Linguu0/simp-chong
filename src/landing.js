// ═══════════════════════════════════════════════════════
// Landing Scene — Dreamy romantic night with Chong,
// cherry blossoms, floating lanterns, and title
// ═══════════════════════════════════════════════════════
import * as THREE from 'three';
import { FloatingHearts, CherryBlossoms, SparkleParticles, StarField } from './effects.js';

export class LandingScene {
  constructor() {
    this.objects = [];
    this.lights = [];
    this.lanterns = [];
    this.characterGroup = null;
    this.titleGroup = null;
    this.startButton = null;
    this.blossomTrees = [];
  }

  build(scene) {
    this.scene = scene;
    scene.fog = new THREE.FogExp2(0x080614, 0.022);
    scene.background = new THREE.Color(0x050410);

    // ─── Lighting ───
    const ambient = new THREE.AmbientLight(0x2a1548, 0.5);
    scene.add(ambient);
    this.lights.push(ambient);

    const moonLight = new THREE.DirectionalLight(0x7766bb, 0.4);
    moonLight.position.set(8, 18, 5);
    scene.add(moonLight);
    this.lights.push(moonLight);

    // Warm pink accent
    const pinkLight = new THREE.PointLight(0xe84393, 2.5, 16);
    pinkLight.position.set(0, 3.5, 3);
    scene.add(pinkLight);
    this.lights.push(pinkLight);

    // Soft gold accent
    const goldLight = new THREE.PointLight(0xf9ca24, 1.5, 14);
    goldLight.position.set(3, 2.5, 1);
    scene.add(goldLight);
    this.lights.push(goldLight);

    // Subtle purple fill
    const purpleLight = new THREE.PointLight(0x9f6cd8, 1.2, 12);
    purpleLight.position.set(-3, 2, -1);
    scene.add(purpleLight);
    this.lights.push(purpleLight);

    // ─── Ground ───
    const groundGeo = new THREE.CircleGeometry(22, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x0b0918, roughness: 0.92, metalness: 0.05,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.5;
    scene.add(ground);
    this.objects.push(ground);

    // ─── Cobblestone Path ───
    for (let i = 0; i < 18; i++) {
      const stoneGeo = new THREE.BoxGeometry(0.5 + Math.random() * 0.25, 0.04, 0.35 + Math.random() * 0.15);
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x15101e, roughness: 0.85 });
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.position.set(
        (Math.random() - 0.5) * 1.2,
        -0.47,
        -3 + i * 0.7
      );
      stone.rotation.y = Math.random() * 0.4;
      scene.add(stone);
      this.objects.push(stone);
    }

    // ─── Cherry Blossom Trees ───
    this._createBlossomTrees(scene);

    // ─── Floating Lanterns ───
    this._createLanterns(scene);

    // ─── Character "Chong" ───
    this._createChong(scene);

    // ─── Title ───
    this._createTitle(scene);

    // ─── Start Button (3D card) ───
    this._createStartButton(scene);

    // ─── Particle Effects ───
    this.hearts = new FloatingHearts(scene, 20);
    this.blossoms = new CherryBlossoms(scene, 35);
    this.sparkles = new SparkleParticles(scene, 120);
    this.stars = new StarField(scene, 400);

    return this;
  }

  _createBlossomTrees(scene) {
    const positions = [
      [-5, 0, -2], [6, 0, -3], [-7, 0, 3], [8, 0, 2],
      [-4, 0, -7], [5, 0, -8], [-9, 0, 0], [10, 0, -2],
    ];

    for (const [x, _, z] of positions) {
      const group = new THREE.Group();
      group.position.set(x, -0.5, z);

      // Dark trunk
      const trunkGeo = new THREE.CylinderGeometry(0.08, 0.14, 2.2, 8);
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x20102a, roughness: 0.9 });
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.1;
      group.add(trunk);

      // Blossom clusters — soft pink spheres
      const blossomColors = [0xe84393, 0xfd79a8, 0xf8a5c2, 0xc44569, 0xf78fb3];
      for (let i = 0; i < 4; i++) {
        const bGeo = new THREE.SphereGeometry(0.45 + Math.random() * 0.45, 10, 10);
        const bMat = new THREE.MeshStandardMaterial({
          color: blossomColors[Math.floor(Math.random() * blossomColors.length)],
          emissive: blossomColors[Math.floor(Math.random() * blossomColors.length)],
          emissiveIntensity: 0.08,
          roughness: 0.65,
          transparent: true,
          opacity: 0.82,
        });
        const blossom = new THREE.Mesh(bGeo, bMat);
        blossom.position.set(
          (Math.random() - 0.5) * 0.6,
          1.9 + i * 0.5 + Math.random() * 0.25,
          (Math.random() - 0.5) * 0.6
        );
        group.add(blossom);
      }

      // Subtle glow under each tree
      const treeLight = new THREE.PointLight(0xe84393, 0.25, 5);
      treeLight.position.set(0, 2.5, 0);
      group.add(treeLight);

      scene.add(group);
      this.blossomTrees.push(group);
      this.objects.push(group);
    }
  }

  _createLanterns(scene) {
    const positions = [
      [-2, 4.5, -1], [3, 5.5, -2], [-1, 6.5, -4], [2, 5, 1.5],
      [-4, 6, -3], [4, 4.5, -5], [0, 7.5, -6], [1, 4, 3],
    ];
    const lanternGeo = new THREE.SphereGeometry(0.14, 10, 10);

    for (const [x, y, z] of positions) {
      const warm = Math.random() > 0.3;
      const hue = warm ? 0.08 + Math.random() * 0.04 : 0.92 + Math.random() * 0.06;
      const color = new THREE.Color().setHSL(hue, 0.85, 0.65);

      const mat = new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: 0.88,
      });
      const lantern = new THREE.Mesh(lanternGeo, mat);
      lantern.position.set(x, y, z);

      const glow = new THREE.PointLight(color, 0.45, 4.5);
      glow.position.copy(lantern.position);

      scene.add(lantern);
      scene.add(glow);

      this.lanterns.push({ mesh: lantern, light: glow, baseY: y });
      this.objects.push(lantern);
      this.lights.push(glow);
    }
  }

  _createChong(scene) {
    this.characterGroup = new THREE.Group();

    // Body
    const bodyGeo = new THREE.CapsuleGeometry(0.32, 0.55, 8, 16);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x2d1650, roughness: 0.5, metalness: 0.08,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.65;
    this.characterGroup.add(body);

    // Head
    const headGeo = new THREE.SphereGeometry(0.33, 16, 16);
    const headMat = new THREE.MeshStandardMaterial({ color: 0xffd5b4, roughness: 0.55 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 1.4;
    this.characterGroup.add(head);

    // Eyes — warm, loving
    const eyeGeo = new THREE.SphereGeometry(0.05, 8, 8);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f0a18 });
    [[-0.11, 1.45, 0.28], [0.11, 1.45, 0.28]].forEach(pos => {
      const eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(...pos);
      this.characterGroup.add(eye);
    });

    // Blush ❤️
    const blushGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const blushMat = new THREE.MeshBasicMaterial({
      color: 0xff6b8a, transparent: true, opacity: 0.45,
    });
    [[-0.2, 1.36, 0.27], [0.2, 1.36, 0.27]].forEach(pos => {
      const blush = new THREE.Mesh(blushGeo, blushMat);
      blush.position.set(...pos);
      this.characterGroup.add(blush);
    });

    // Sweet smile
    const smileCurve = new THREE.EllipseCurve(0, 0, 0.09, 0.045, 0, Math.PI, false);
    const smileGeo = new THREE.BufferGeometry().setFromPoints(smileCurve.getPoints(16));
    const smileMat = new THREE.LineBasicMaterial({ color: 0x0f0a18 });
    const smile = new THREE.Line(smileGeo, smileMat);
    smile.position.set(0, 1.31, 0.32);
    this.characterGroup.add(smile);

    // Hair — soft messy
    for (let i = 0; i < 7; i++) {
      const spikeGeo = new THREE.ConeGeometry(0.07, 0.2, 5);
      const spikeMat = new THREE.MeshStandardMaterial({ color: 0x100820 });
      const spike = new THREE.Mesh(spikeGeo, spikeMat);
      const angle = (i / 7) * Math.PI * 2;
      spike.position.set(Math.cos(angle) * 0.18, 1.7, Math.sin(angle) * 0.18);
      spike.rotation.set(Math.sin(angle) * 0.35, 0, Math.cos(angle) * 0.35);
      this.characterGroup.add(spike);
    }

    // Open arms — welcoming gesture
    const armGeo = new THREE.CapsuleGeometry(0.07, 0.38, 4, 8);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x2d1650 });

    this.leftArm = new THREE.Mesh(armGeo, armMat);
    this.leftArm.position.set(-0.42, 0.85, 0.05);
    this.leftArm.rotation.z = 0.9;
    this.characterGroup.add(this.leftArm);

    this.rightArm = new THREE.Mesh(armGeo, armMat);
    this.rightArm.position.set(0.42, 0.85, 0.05);
    this.rightArm.rotation.z = -0.9;
    this.characterGroup.add(this.rightArm);

    // Small floating heart above head
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.14);
    heartShape.bezierCurveTo(0, 0.24, -0.07, 0.28, -0.14, 0.28);
    heartShape.bezierCurveTo(-0.28, 0.28, -0.28, 0.07, -0.28, 0.07);
    heartShape.bezierCurveTo(-0.28, -0.04, -0.16, -0.16, 0, -0.28);
    heartShape.bezierCurveTo(0.16, -0.16, 0.28, -0.04, 0.28, 0.07);
    heartShape.bezierCurveTo(0.28, 0.07, 0.28, 0.28, 0.14, 0.28);
    heartShape.bezierCurveTo(0.07, 0.28, 0, 0.24, 0, 0.14);
    const heartGeo = new THREE.ShapeGeometry(heartShape);
    const heartMat = new THREE.MeshBasicMaterial({
      color: 0xe84393, side: THREE.DoubleSide,
    });
    this.characterHeart = new THREE.Mesh(heartGeo, heartMat);
    this.characterHeart.scale.set(0.55, 0.55, 0.55);
    this.characterHeart.position.set(0, 2.0, 0.1);
    this.characterGroup.add(this.characterHeart);

    this.characterGroup.position.set(0, -0.5, 0);
    scene.add(this.characterGroup);
    this.objects.push(this.characterGroup);
  }

  _createTitle(scene) {
    this.titleGroup = new THREE.Group();

    // Create the title using canvas texture
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    // Title text
    ctx.clearRect(0, 0, 1024, 320);
    ctx.fillStyle = '#e84393';
    ctx.shadowColor = '#fd79a8';
    ctx.shadowBlur = 35;
    ctx.font = '110px "Dancing Script", cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Simp Chong', 512, 110);

    // Subtitle
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#f9ca24';
    ctx.fillStyle = '#d4b8e8';
    ctx.font = '300 26px "Quicksand", sans-serif';
    ctx.fillText('50 Fun Date Ideas To Do Instead Of', 512, 200);
    ctx.fillText('Just Going Out To Eat', 512, 235);

    const tex = new THREE.CanvasTexture(canvas);
    const planeGeo = new THREE.PlaneGeometry(5.5, 1.7);
    const planeMat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const titlePlane = new THREE.Mesh(planeGeo, planeMat);
    this.titleGroup.add(titlePlane);

    // Soft glow behind title
    const glowGeo = new THREE.PlaneGeometry(6.5, 2.2);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xe84393, transparent: true, opacity: 0.03,
      side: THREE.DoubleSide, depthWrite: false,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.z = -0.05;
    this.titleGroup.add(glow);

    this.titleGroup.position.set(0, 3.8, -2);
    scene.add(this.titleGroup);
    this.objects.push(this.titleGroup);
  }

  _createStartButton(scene) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');

    // Button background
    const grad = ctx.createLinearGradient(0, 0, 512, 160);
    grad.addColorStop(0, 'rgba(232, 67, 147, 0.88)');
    grad.addColorStop(1, 'rgba(196, 69, 105, 0.88)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(16, 16, 480, 128, [40]);
    ctx.fill();

    // Outer glow
    ctx.shadowColor = 'rgba(232, 67, 147, 0.4)';
    ctx.shadowBlur = 20;
    ctx.strokeStyle = 'rgba(253, 121, 168, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Text
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 36px "Quicksand", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💕 Start Our Love Adventure', 256, 80);

    const tex = new THREE.CanvasTexture(canvas);
    const geo = new THREE.PlaneGeometry(2.8, 0.88);
    const mat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false,
    });
    this.startButton = new THREE.Mesh(geo, mat);
    this.startButton.position.set(0, 0.8, 3.5);
    this.startButton.userData = { action: 'start', isButton: true, baseY: 0.8 };
    scene.add(this.startButton);
    this.objects.push(this.startButton);
  }

  getInteractables() { return this.startButton ? [this.startButton] : []; }

  getCameraPosition() {
    return { position: new THREE.Vector3(0, 2.8, 9), lookAt: new THREE.Vector3(0, 1.8, 0) };
  }

  update(time) {
    // Lanterns gentle float
    for (const l of this.lanterns) {
      l.mesh.position.y = l.baseY + Math.sin(time * 0.4 + l.baseY) * 0.12;
      l.light.position.y = l.mesh.position.y;
      l.mesh.material.opacity = 0.72 + Math.sin(time * 1.8 + l.baseY * 3) * 0.16;
    }

    // Character gentle breathing + sway
    if (this.characterGroup) {
      this.characterGroup.position.y = -0.5 + Math.sin(time * 0.9) * 0.04;
      this.characterGroup.rotation.y = Math.sin(time * 0.25) * 0.08;
    }

    // Heart above head gentle pulse
    if (this.characterHeart) {
      const s = 0.55 + Math.sin(time * 2.5) * 0.07;
      this.characterHeart.scale.set(s, s, s);
      this.characterHeart.position.y = 2.0 + Math.sin(time * 1.2) * 0.06;
    }

    // Arms gentle wave
    if (this.leftArm) this.leftArm.rotation.z = 0.9 + Math.sin(time * 1.2) * 0.08;
    if (this.rightArm) this.rightArm.rotation.z = -0.9 + Math.sin(time * 1.2 + 0.8) * 0.1;

    // Button float
    if (this.startButton) {
      this.startButton.position.y = 0.8 + Math.sin(time * 1.3) * 0.05;
    }

    // Title float
    if (this.titleGroup) {
      this.titleGroup.position.y = 3.8 + Math.sin(time * 0.65) * 0.06;
    }

    // Effects
    this.hearts.update(time);
    this.blossoms.update(time);
    this.sparkles.update(time);
    this.stars.update(time);
  }

  dispose() {
    this.hearts.dispose();
    this.blossoms.dispose();
    this.sparkles.dispose();
    this.stars.dispose();
    for (const obj of this.objects) this.scene.remove(obj);
    for (const l of this.lights) this.scene.remove(l);
    this.scene.fog = null;
    this.objects = [];
    this.lights = [];
    this.lanterns = [];
  }
}
