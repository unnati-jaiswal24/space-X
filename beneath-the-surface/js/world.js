// world.js
class World {
    constructor(scene) {
        this.scene = scene;
        this.objects = [];
        this.gravityZones = []; // { position, radius, strength }
        this.currentStage = 1;

        // Stage definitions
        this.stages = {
            1: { depth: -500, fogColor: 0x223344, ambientColor: 0x445566 }, // Surface
            2: { depth: -2000, fogColor: 0x050510, ambientColor: 0x112233 }, // Cave
            3: { depth: -4000, fogColor: 0x330000, ambientColor: 0x440011 }  // Core
        };

        this.generateWorld();
    }

    generateWorld() {
        // Stage 1: Surface Terrain
        const geo = new THREE.PlaneGeometry(3000, 3000, 64, 64);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const y = pos.getY(i);
            // Dig a massive hole in the center
            const distFromCenter = Math.sqrt(x * x + y * y);
            let z = Math.random() * 30 - 15;

            if (distFromCenter < 200) {
                // The hole
                z = -(200 - distFromCenter) * 2; // Slope down deep
            } else if (distFromCenter < 300) {
                z = Math.random() * 40 - 20; // Rough edge
            } else {
                z += 50; // Higher surrounding terrain
            }
            pos.setZ(i, z);
        }
        geo.computeVertexNormals();
        const mat = new THREE.MeshStandardMaterial({ color: 0x334455, wireframe: false, flatShading: true });
        const ground = new THREE.Mesh(geo, mat);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = 0;
        this.scene.add(ground);

        // Stage 2: Cave System (Floating Rocks & Glowing Plants)
        for (let i = 0; i < 200; i++) {
            const rockGeo = new THREE.DodecahedronGeometry(Math.random() * 20 + 5);
            const rockMat = new THREE.MeshStandardMaterial({ color: 0x1a2b3c, flatShading: true });
            const rock = new THREE.Mesh(rockGeo, rockMat);
            rock.position.set(
                (Math.random() - 0.5) * 800,
                Math.random() * -1500 - 500, // Depth between -500 and -2000
                (Math.random() - 0.5) * 800
            );
            rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            this.scene.add(rock);

            // Add glowing flora to some rocks
            if (Math.random() > 0.7) {
                const floraGeo = new THREE.CylinderGeometry(0, 2, 10, 5);
                const floraMat = new THREE.MeshBasicMaterial({ color: 0x39ff14 });
                const flora = new THREE.Mesh(floraGeo, floraMat);
                flora.position.copy(rock.position);
                flora.position.y += 10;
                this.scene.add(flora);

                // Add a point light to simulate glow
                const light = new THREE.PointLight(0x39ff14, 0.5, 50);
                light.position.copy(flora.position);
                this.scene.add(light);
            }
        }

        // Anti-Gravity Zones in Stage 2
        for (let i = 0; i < 5; i++) {
            const zonePos = new THREE.Vector3(
                (Math.random() - 0.5) * 400,
                Math.random() * -1000 - 800,
                (Math.random() - 0.5) * 400
            );

            // Visual for zone
            const zoneGeo = new THREE.SphereGeometry(60, 16, 16);
            const zoneMat = new THREE.MeshBasicMaterial({
                color: 0x8a2be2,
                transparent: true,
                opacity: 0.1,
                wireframe: true
            });
            const zone = new THREE.Mesh(zoneGeo, zoneMat);
            zone.position.copy(zonePos);
            this.scene.add(zone);

            this.gravityZones.push({
                position: zonePos,
                radius: 60,
                mesh: zone // for animation
            });
        }

        // Stage 3: Alien Core
        const coreGeo = new THREE.SphereGeometry(150, 32, 32);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xff003c, wireframe: true });
        this.coreObj = new THREE.Mesh(coreGeo, coreMat);
        this.coreObj.position.set(0, -2500, 0);
        this.scene.add(this.coreObj);

        const coreLight = new THREE.PointLight(0xff003c, 2, 400);
        coreLight.position.copy(this.coreObj.position);
        this.scene.add(coreLight);

        // Lava-like rivers pointing towards core
        for (let i = 0; i < 10; i++) {
            const riverGeo = new THREE.BoxGeometry(20, 200, 20);
            const riverMat = new THREE.MeshBasicMaterial({ color: 0xff3300 });
            const river = new THREE.Mesh(riverGeo, riverMat);
            river.position.set(
                (Math.random() - 0.5) * 400,
                -2200 + Math.random() * 200,
                (Math.random() - 0.5) * 400
            );
            river.lookAt(this.coreObj.position);
            this.scene.add(river);
        }
    }

    update(dt, playerY) {
        // Animate zones
        this.gravityZones.forEach(z => {
            z.mesh.rotation.y += dt * 0.5;
            z.mesh.rotation.x += dt * 0.2;
        });

        if (this.coreObj) {
            this.coreObj.rotation.y -= dt * 0.1;
        }

        // Depth fog / Stage transitions
        if (playerY > this.stages[1].depth) {
            if (this.currentStage !== 1) {
                this.currentStage = 1;
                ui.setObjective("Descend into the center chasm");
                // Tweaking fog color
                this.scene.fog.color.setHex(this.stages[1].fogColor);
            }
        } else if (playerY > this.stages[2].depth) {
            if (this.currentStage !== 2) {
                this.currentStage = 2;
                ui.setObjective("Navigate the bioluminescent caves");
                this.scene.fog.color.setHex(this.stages[2].fogColor);
            }
        } else {
            if (this.currentStage !== 3) {
                this.currentStage = 3;
                ui.setObjective("Destroy the Alien Core!");
                this.scene.fog.color.setHex(this.stages[3].fogColor);
            }
        }
    }
}
