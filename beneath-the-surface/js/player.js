// player.js
class Player {
    constructor(scene) {
        this.scene = scene;
        this.mesh = new THREE.Group();
        this.velocity = new THREE.Vector3();
        this.rotationVelocity = new THREE.Vector3();

        // Stats
        this.maxHealth = 100;
        this.health = 100;
        this.maxShield = 50;
        this.shield = 50;
        this.maxEnergy = 100;
        this.energy = 100;

        this.speed = 1.0;
        this.boostSpeed = 3.0;
        this.rotationSpeed = 1.5;

        this.lastShootTime = 0;
        this.shootCooldown = 0.2; // 200ms

        this.createModel();
        this.scene.add(this.mesh);

        // Camera attaching offset
        this.cameraOffset = new THREE.Vector3(0, 5, 15);
    }

    createModel() {
        // Simple geometric spaceship
        const bodyGeo = new THREE.ConeGeometry(2, 6, 8);
        bodyGeo.rotateX(Math.PI / 2); // Point forward
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x8a2be2, metalness: 0.8, roughness: 0.2 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);

        const wingGeo = new THREE.BoxGeometry(8, 0.5, 3);
        const wingMat = new THREE.MeshStandardMaterial({ color: 0x00f3ff, metalness: 0.5 });
        const wings = new THREE.Mesh(wingGeo, wingMat);
        wings.position.z = 1.5;
        wings.position.y = -0.5;

        const engineGeo = new THREE.CylinderGeometry(0.8, 1, 2, 8);
        engineGeo.rotateX(Math.PI / 2);
        const engineMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
        const engine = new THREE.Mesh(engineGeo, engineMat);
        engine.position.z = 3;

        // Engine glow
        const glowGeo = new THREE.SphereGeometry(0.8, 8, 8);
        this.engineGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff, transparent: true, opacity: 0.8 });
        this.engineGlow = new THREE.Mesh(glowGeo, this.engineGlowMat);
        this.engineGlow.position.z = 4;

        this.mesh.add(body);
        this.mesh.add(wings);
        this.mesh.add(engine);
        this.mesh.add(this.engineGlow);

        // Initial position
        this.mesh.position.set(0, 20, 0);
    }

    update(dt) {
        if (this.health <= 0) return;

        // Energy/Shield regeneration
        if (this.energy < this.maxEnergy) this.energy += 20 * dt;
        if (this.shield < this.maxShield) this.shield += 5 * dt;

        let currentSpeed = this.speed * 60;

        if (Keys.Shift && this.energy > 10) {
            currentSpeed = this.boostSpeed * 60;
            this.energy -= 40 * dt;
            this.engineGlowMat.color.setHex(0xff003c);
            this.engineGlow.scale.set(1.5, 1.5, 1.5);
            if (Math.random() > 0.8) audio.playSound('boost');
        } else {
            this.engineGlowMat.color.setHex(0x00f3ff);
            this.engineGlow.scale.set(1, 1, 1);
        }

        // Forward & Backward Translation
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.mesh.quaternion);

        if (Keys.W || Keys.Num8) this.mesh.position.add(forward.clone().multiplyScalar(currentSpeed * dt));
        if (Keys.S || Keys.Num5) this.mesh.position.sub(forward.clone().multiplyScalar(currentSpeed * dt));

        // Manual Rotation Control (Smooth frame-independent)
        if (Keys.A || Keys.Num4) this.mesh.rotation.y += this.rotationSpeed * dt;
        if (Keys.D || Keys.Num6) this.mesh.rotation.y -= this.rotationSpeed * dt;

        if (Keys.Up) this.mesh.rotation.x += this.rotationSpeed * dt;
        if (Keys.Down) this.mesh.rotation.x -= this.rotationSpeed * dt;

        if (Keys.Q) this.mesh.rotation.z += this.rotationSpeed * dt;
        if (Keys.E) this.mesh.rotation.z -= this.rotationSpeed * dt;

        // Optional: Rotation limits to prevent flipping out completely
        this.mesh.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.mesh.rotation.x));
        this.mesh.rotation.z = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, this.mesh.rotation.z));

        if ((Keys.Space || Keys.Num0 || Mouse.leftDown) && window.combat) {
            const now = performance.now() / 1000;
            if (now - this.lastShootTime > this.shootCooldown) {
                audio.playSound('shoot');
                window.combat.fireProjectile(this.mesh.position.clone(), forward.clone(), false);
                this.lastShootTime = now;
            }
        }

        // UI Updates
        ui.updateBars(this.health, this.maxHealth, this.shield, this.maxShield, this.energy, this.maxEnergy);
    }

    takeDamage(amount) {
        if (this.shield > 0) {
            this.shield -= amount;
            if (this.shield < 0) {
                this.health += this.shield; // Overflow to health
                this.shield = 0;
            }
        } else {
            this.health -= amount;
        }

        ui.flashDamage();
        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        audio.playSound('explosion');
        this.mesh.visible = false;
        // Trigger game over logic
        window.dispatchEvent(new Event('playerDied'));
    }
}
