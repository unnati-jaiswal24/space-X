// combat.js
class CombatSystem {
    constructor(scene) {
        this.scene = scene;
        this.projectiles = []; // { mesh, velocity, isEnemy, life }
        this.particles = [];

        this.playerProjectileMat = new THREE.MeshBasicMaterial({ color: 0x39ff14 });
        this.enemyProjectileMat = new THREE.MeshBasicMaterial({ color: 0xff003c });
    }

    fireProjectile(position, direction, isEnemy) {
        const geo = new THREE.CylinderGeometry(0.2, 0.2, 4, 8);
        geo.rotateX(Math.PI / 2);
        const mat = isEnemy ? this.enemyProjectileMat : this.playerProjectileMat;
        const mesh = new THREE.Mesh(geo, mat);

        mesh.position.copy(position);
        mesh.lookAt(position.clone().add(direction)); // Align with direction

        this.scene.add(mesh);
        this.projectiles.push({
            mesh: mesh,
            velocity: direction.multiplyScalar(5), // Projectile speed
            isEnemy: isEnemy,
            life: 2.0 // Seconds to live
        });
    }

    createExplosion(position, color) {
        const pGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        const pMat = new THREE.MeshBasicMaterial({ color: color });

        for (let i = 0; i < 10; i++) {
            const p = new THREE.Mesh(pGeo, pMat);
            p.position.copy(position);
            this.scene.add(p);
            this.particles.push({
                mesh: p,
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 2,
                    (Math.random() - 0.5) * 2,
                    (Math.random() - 0.5) * 2
                ),
                life: 0.5
            });
        }
    }

    update(dt, player, enemies) {
        // Update projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.mesh.position.add(p.velocity.clone().multiplyScalar(dt * 60));
            p.life -= dt;

            let hit = false;

            if (p.isEnemy) {
                // Check player hit
                if (p.mesh.position.distanceTo(player.mesh.position) < 5) { // Simple sphere collision
                    player.takeDamage(10);
                    hit = true;
                }
            } else {
                // Check enemy hits
                for (let j = 0; j < enemies.list.length; j++) {
                    const enemy = enemies.list[j];
                    if (enemy.health > 0 && p.mesh.position.distanceTo(enemy.mesh.position) < enemy.radius) {
                        enemy.takeDamage(20);
                        hit = true;
                        break;
                    }
                }
            }

            // Note: Should also check world collisions here based on depth / bounding box

            if (hit || p.life <= 0) {
                this.createExplosion(p.mesh.position, p.isEnemy ? 0xff003c : 0x39ff14);
                this.scene.remove(p.mesh);
                this.projectiles.splice(i, 1);
            }
        }

        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.mesh.position.add(p.velocity);
            p.mesh.scale.multiplyScalar(0.9);
            p.life -= dt;
            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                this.particles.splice(i, 1);
            }
        }
    }
}
