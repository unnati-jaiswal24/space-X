// main.js
let scene, camera, renderer, clock;
let player, world, enemies;
let isGameRunning = false;
let isPaused = false;
let bossSpawned = false;

function init() {
    // Scene
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.005);

    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    // Optimize performance
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000);

    // Ensure we don't have multiple canvases (excluding radar)
    if (document.querySelector('canvas:not(#radar-canvas)')) {
        document.querySelector('canvas:not(#radar-canvas)').remove();
    }
    document.body.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x445566);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(100, 200, 50);
    scene.add(dirLight);

    // Game Systems
    world = new World(scene);
    window.world = world;
    player = new Player(scene);
    window.combat = new CombatSystem(scene);
    enemies = new EnemyManager(scene);
    window.enemies = enemies;

    // Spawn some initial enemies on surface
    for (let i = 0; i < 5; i++) {
        enemies.spawn('drone', new THREE.Vector3(
            Math.random() * 200 - 100,
            20,
            Math.random() * -200 - 50
        ));
    }

    clock = new THREE.Clock();

    window.addEventListener('resize', onWindowResize);
    window.addEventListener('togglePause', togglePause);
    window.addEventListener('playerDied', gameOver);

    animate();
}

function startGame() {
    if (!renderer) {
        init();
    }
    audio.init(); // Initialize audio here (requires user gesture)
    ui.startGame();
    isGameRunning = true;
    isPaused = false;
    clock.getDelta(); // Reset clock
}

function togglePause() {
    if (!isGameRunning) return;
    isPaused = !isPaused;
    ui.togglePause(isPaused);
    if (!isPaused) clock.getDelta(); // Prevent huge delta jump
}

function gameOver() {
    isGameRunning = false;
    const finalScore = document.getElementById('score').innerText;
    ui.showGameOver(finalScore);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    if (isGameRunning && !isPaused) {
        const dt = Math.min(clock.getDelta(), 0.1); // Cap delta time for performance spikes

        player.update(dt);

        // Camera smoothly follow
        const idealOffset = player.cameraOffset.clone();
        idealOffset.applyQuaternion(player.mesh.quaternion);
        idealOffset.add(player.mesh.position);

        camera.position.lerp(idealOffset, 0.1);

        const idealLookAt = player.mesh.position.clone();
        idealLookAt.add(new THREE.Vector3(0, 0, -100).applyQuaternion(player.mesh.quaternion));

        // Use a dummy object to lerp the camera rotation smoothly
        const targetRotation = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(camera.position, idealLookAt, camera.up));
        camera.quaternion.slerp(targetRotation, 0.1);

        world.update(dt, player.mesh.position.y);
        window.combat.update(dt, player, enemies);
        enemies.update(dt, player.mesh.position);
        ui.drawRadar(player.mesh.position, enemies.list);

        // Spawn boss when reaching the core region
        if (player.mesh.position.y < -2000 && !bossSpawned) {
            bossSpawned = true;
            enemies.spawn('boss', new THREE.Vector3(0, -2500, 0));
            // Also spawn a swarm to make it hectic
            for (let i = 0; i < 5; i++) {
                enemies.spawn('swarm', new THREE.Vector3((Math.random() - 0.5) * 200, -2400, (Math.random() - 0.5) * 200));
            }
            ui.setObjective("WARNING: CORE ENTITY DETECTED");
        }
    }

    renderer.render(scene, camera);
}

// Kickoff
window.onload = () => {
    window.addEventListener('startGame', startGame);
};
