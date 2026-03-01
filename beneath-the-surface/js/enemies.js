// enemies.js
class Enemy {
    constructor(scene, type, position) {
        this.scene = scene;
        this.type = type;
        this.mesh = new THREE.Group();
        this.radius = 4;
        this.lastShootTime = 0;

        // Stats
        this.health = 40;
        this.shield = 0;
        this.speed = 0.3;
        this.scoreValue = 100;

        switch (type) {
            case 'drone':
                this.initDrone();
                break;
            case 'guardian':
                this.initGuardian();
                break;
            case 'swarm':
                this.initSwarm();
                break;
            case 'boss':
                this.initBoss();
                break;
        }

        this.mesh.position.copy(position);
        this.scene.add(this.mesh);
    }

    initDrone() {
        const geo = new THREE.DodecahedronGeometry(3);
        const mat = new THREE.MeshStandardMaterial({ color: 0xff003c, flatShading: true });
        const core = new THREE.Mesh(geo, mat);
        this.mesh.add(core);
        this.health = 40;
        this.speed = 0.3;
        this.scoreValue = 100;
    }

    initGuardian() {
        const geo = new THREE.BoxGeometry(6, 6, 6);
        const mat = new THREE.MeshStandardMaterial({ color: 0x8a2be2 });
        const core = new THREE.Mesh(geo, mat);
        this.mesh.add(core);

        const shieldGeo = new THREE.SphereGeometry(6, 16, 16);
        const shieldMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff, wireframe: true, transparent: true, opacity: 0.5 });
        this.shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
        this.mesh.add(this.shieldMesh);

        this.health = 100;
        this.shield = 50;
        this.speed = 0.15;
        this.scoreValue = 300;
        this.radius = 6;
    }

    initSwarm() {
        const geo = new THREE.ConeGeometry(2, 6, 4);
        geo.rotateX(Math.PI / 2);
        const mat = new THREE.MeshStandardMaterial({ color: 0x39ff14 });
        const core = new THREE.Mesh(geo, mat);
        this.mesh.add(core);

        this.health = 20;
        this.speed = 0.8;
        this.scoreValue = 150;
        this.radius = 2;
    }

    initBoss() {
        const geo = new THREE.OctahedronGeometry(20, 1);
        const mat = new THREE.MeshStandardMaterial({ color: 0xff003c, wireframe: true });
        const core = new THREE.Mesh(geo, mat);
        this.mesh.add(core);

        const coreGeo = new THREE.SphereGeometry(10, 16, 16);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const innerCore = new THREE.Mesh(coreGeo, coreMat);
        this.mesh.add(innerCore);

        // Add point light
        const light = new THREE.PointLight(0xff003c, 2, 200);
        this.mesh.add(light);

        this.health = 1000;
        this.speed = 0.1;
        this.scoreValue = 5000;
        this.radius = 20;
        this.phase = 1;
        this.summonTimer = 0;
    }

    takeDamage(amount) {
        if (this.shield > 0) {
            this.shield -= amount;
            if (this.shieldMesh && this.shield <= 0) {
                this.mesh.remove(this.shieldMesh);
                this.shieldMesh = null;
            }
        } else {
            this.health -= amount;
        }

        if (this.health <= 0) {
            audio.playSound('explosion');
            if (window.combat) window.combat.createExplosion(this.mesh.position, 0xff003c);
            this.scene.remove(this.mesh);
            let currentScore = parseInt(document.getElementById('score').innerText);
            ui.updateScore(currentScore + this.scoreValue);
        }
    }

    update(dt, playerPos) {
        if (this.health <= 0) return;

        this.mesh.lookAt(playerPos);
        const dist = this.mesh.position.distanceTo(playerPos);
        const now = performance.now() / 1000;

        if (this.type === 'swarm') {
            // Charges directly
            const dir = new THREE.Vector3().subVectors(playerPos, this.mesh.position).normalize();
            this.mesh.position.add(dir.multiplyScalar(this.speed * dt * 60)); // normalize dt
        } else if (this.type === 'boss') {
            // Boss logic
            this.mesh.rotation.y += dt;
            if (dist > 100) {
                const dir = new THREE.Vector3().subVectors(playerPos, this.mesh.position).normalize();
                this.mesh.position.add(dir.multiplyScalar(this.speed * dt * 60));
            }

            // Phase transition
            if (this.health < 500 && this.phase === 1) {
                this.phase = 2;
                this.speed = 0.2;
                ui.setObjective("CORE ENRAGED. FINISH IT.");
            }

            if (now - this.lastShootTime > (this.phase === 1 ? 1.0 : 0.5) && window.combat) {
                const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.mesh.quaternion);
                window.combat.fireProjectile(this.mesh.position.clone(), dir, true);

                // Spread shot in phase 2
                if (this.phase === 2) {
                    const dirLeft = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.2);
                    const dirRight = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.2);
                    window.combat.fireProjectile(this.mesh.position.clone(), dirLeft, true);
                    window.combat.fireProjectile(this.mesh.position.clone(), dirRight, true);
                }

                this.lastShootTime = now;
            }

            // Summon drone periodically
            this.summonTimer += dt;
            if (this.summonTimer > 5.0) {
                if (window.enemies) {
                    window.enemies.spawn('drone', this.mesh.position.clone().add(new THREE.Vector3(Math.random() * 40 - 20, 0, Math.random() * 40 - 20)));
                }
                this.summonTimer = 0;
            }

        } else {
            // Drone and Guardian regular pursuit & shoot logic
            if (dist > 50) {
                const dir = new THREE.Vector3().subVectors(playerPos, this.mesh.position).normalize();
                this.mesh.position.add(dir.multiplyScalar(this.speed * dt * 60));
            } else if (dist < 150) {
                if (now - this.lastShootTime > 2.0 && window.combat) {
                    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.mesh.quaternion);
                    window.combat.fireProjectile(this.mesh.position.clone(), dir, true);
                    this.lastShootTime = now;
                }
            }
        }
    }
}

class EnemyManager {
    constructor(scene) {
        this.scene = scene;
        this.list = [];
    }

    spawn(type, position) {
        const enemy = new Enemy(this.scene, type, position);
        this.list.push(enemy);
    }

    update(dt, playerPos) {
        for (let i = this.list.length - 1; i >= 0; i--) {
            const enemy = this.list[i];
            if (enemy.health <= 0) {
                this.list.splice(i, 1);
            } else {
                enemy.update(dt, playerPos);
            }
        }
    }
}
