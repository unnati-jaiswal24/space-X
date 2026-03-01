// ui.js
class UI {
    constructor() {
        this.healthBar = document.getElementById('health-bar');
        this.shieldBar = document.getElementById('shield-bar');
        this.boostBar = document.getElementById('boost-bar');
        this.scoreEl = document.getElementById('score');
        this.objectiveEl = document.getElementById('objective-text');

        this.mainMenu = document.getElementById('main-menu');
        this.pauseMenu = document.getElementById('pause-menu');
        this.gameOverMenu = document.getElementById('game-over-menu');
        this.hud = document.getElementById('hud');
        this.damageOverlay = document.getElementById('damage-overlay');

        document.getElementById('btn-start').addEventListener('click', () => window.dispatchEvent(new Event('startGame')));
        document.getElementById('btn-resume').addEventListener('click', () => window.dispatchEvent(new Event('togglePause')));
        document.getElementById('btn-menu').addEventListener('click', () => window.location.reload());
        document.getElementById('btn-restart').addEventListener('click', () => window.location.reload());
    }

    updateBars(health, maxHealth, shield, maxShield, energy, maxEnergy) {
        this.healthBar.style.transform = `scaleX(${Math.max(0, health / maxHealth)})`;
        this.shieldBar.style.transform = `scaleX(${Math.max(0, shield / maxShield)})`;
        this.boostBar.style.transform = `scaleX(${Math.max(0, energy / maxEnergy)})`;
    }

    updateScore(score) {
        this.scoreEl.innerText = score;
    }

    setObjective(text) {
        this.objectiveEl.innerText = 'OBJECTIVE: ' + text;
    }

    showMainMenu() {
        this.mainMenu.classList.add('active');
        this.mainMenu.classList.remove('hidden');
        this.hud.classList.add('hidden');
    }

    startGame() {
        this.mainMenu.classList.remove('active');
        this.mainMenu.classList.add('hidden');
        this.hud.classList.remove('hidden');
    }

    togglePause(isPaused) {
        if (isPaused) {
            this.pauseMenu.classList.remove('hidden');
            this.pauseMenu.classList.add('active');
        } else {
            this.pauseMenu.classList.add('hidden');
            this.pauseMenu.classList.remove('active');
        }
    }

    showGameOver(score) {
        document.getElementById('final-score').innerText = score;
        this.hud.classList.add('hidden');
        this.gameOverMenu.classList.remove('hidden');
        this.gameOverMenu.classList.add('active');
    }

    flashDamage() {
        this.damageOverlay.classList.remove('damage-active');
        // trigger reflow
        void this.damageOverlay.offsetWidth;
        this.damageOverlay.classList.add('damage-active');
    }

    drawRadar(playerPos, enemiesList) {
        const canvas = document.getElementById('radar-canvas');
        if (!canvas) return;

        if (canvas.width !== 150) {
            canvas.width = 150;
            canvas.height = 150;
        }

        const ctx = canvas.getContext('2d');
        const cx = 75, cy = 75;

        ctx.clearRect(0, 0, 150, 150);

        ctx.strokeStyle = 'rgba(0, 243, 255, 0.2)';
        ctx.beginPath(); ctx.arc(cx, cy, 35, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, 70, 0, Math.PI * 2); ctx.stroke();

        ctx.fillStyle = '#00f3ff';
        ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();

        const radarRange = 500;

        ctx.fillStyle = '#ff003c';
        for (let enemy of enemiesList) {
            if (enemy.health <= 0) continue;
            const dx = enemy.mesh.position.x - playerPos.x;
            const dz = enemy.mesh.position.z - playerPos.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist < radarRange) {
                const rx = cx + (dx / radarRange) * 75;
                const ry = cy + (dz / radarRange) * 75;
                ctx.beginPath(); ctx.arc(rx, ry, 2, 0, Math.PI * 2); ctx.fill();
            }
        }
    }
}
const ui = new UI();
