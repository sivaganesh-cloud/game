const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const menu = document.getElementById('menu');
const loadingScreen = document.getElementById('loading-screen');
const gameContainer = document.getElementById('game-container');
const music = document.getElementById('bg-music');

canvas.width = 800;
canvas.height = 500;

// Names for the enemy blocks
const blockNames = ["Siva", "Kusu", "Sandy", "Charan", "Vardhan", "Dinesh"];
const colors = ['#FF4136', '#FF851B', '#FFDC00', '#B10DC9', '#F012BE'];

let score = 0;
let gameActive = false;
let enemies = [];
let dots = []; // Array for collectible dots
let baseSpeed = 2.5;

const player = { x: 400, y: 450, size: 30 };

// 1-Second Loading Logic
window.addEventListener('load', () => {
    setTimeout(() => {
        loadingScreen.style.display = 'none';
        gameContainer.style.display = 'block';
    }, 1000); 
});

function spawnEnemy() {
    const size = 60;
    const randomName = blockNames[Math.floor(Math.random() * blockNames.length)];
    enemies.push({
        x: Math.random() * (canvas.width - size),
        y: -size,
        size: size,
        name: randomName,
        color: colors[Math.floor(Math.random() * colors.length)],
        speed: baseSpeed + Math.random() * 2
    });
}

function spawnDot() {
    dots.push({
        x: 20 + Math.random() * (canvas.width - 40),
        y: 20 + Math.random() * (canvas.height - 40),
        size: 8
    });
}

window.addEventListener('mousemove', (e) => {
    if (!gameActive) return;
    const rect = canvas.getBoundingClientRect();
    
    // Calculate target position
    let targetX = e.clientX - rect.left - player.size / 2;
    let targetY = e.clientY - rect.top - player.size / 2;

    // --- BOUNDARY CLAMPING ---
    // Prevent player from going off the left/right
    if (targetX < 0) targetX = 0;
    if (targetX > canvas.width - player.size) targetX = canvas.width - player.size;

    // Prevent player from going off the top/bottom
    if (targetY < 0) targetY = 0;
    if (targetY > canvas.height - player.size) targetY = canvas.height - player.size;

    player.x = targetX;
    player.y = targetY;
});

function update() {
    if (!gameActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Difficulty Increase
    baseSpeed = 2.5 + (score / 200);

    // Spawning
    if (Math.random() < 0.02) spawnEnemy();
    if (Math.random() < 0.01) spawnDot();

    // 1. Handle Enemies (Obstacles)
    enemies.forEach((enemy, index) => {
        enemy.y += enemy.speed;
        
        ctx.fillStyle = enemy.color;
        ctx.fillRect(enemy.x, enemy.y, enemy.size, enemy.size);
        
        ctx.fillStyle = "white";
        ctx.font = "bold 12px Orbitron";
        ctx.textAlign = "center";
        ctx.fillText(enemy.name, enemy.x + enemy.size/2, enemy.y + enemy.size/1.7);

        // Collision with Enemy = Game Over
        if (player.x < enemy.x + enemy.size && player.x + player.size > enemy.x &&
            player.y < enemy.y + enemy.size && player.y + player.size > enemy.y) {
            endGame();
        }

        if (enemy.y > canvas.height) enemies.splice(index, 1);
    });

    // 2. Handle Dots (Collectibles)
    dots.forEach((dot, index) => {
        ctx.fillStyle = "#2ECC40"; // Green dots
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
        ctx.fill();

        // Collision with Dot = Score
        let dist = Math.hypot(player.x + player.size/2 - dot.x, player.y + player.size/2 - dot.y);
        if (dist < player.size/2 + dot.size) {
            dots.splice(index, 1);
            score += 20; // Collection reward
            document.getElementById('current-score').innerText = score;
        }
    });

    // Draw Player
    ctx.fillStyle = "#00d2ff";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#00d2ff";
    ctx.fillRect(player.x, player.y, player.size, player.size);
    ctx.shadowBlur = 0;

    requestAnimationFrame(update);
}

function endGame() {
    gameActive = false;
    music.pause();
    menu.style.display = 'block';
    const hi = localStorage.getItem('hi') || 0;
    if(score > hi) localStorage.setItem('hi', score);
    document.getElementById('final-stats').innerHTML = `SCORE: ${score}<br>HIGH SCORE: ${localStorage.getItem('hi')}`;
}

startBtn.addEventListener('click', () => {
    score = 0;
    enemies = [];
    dots = [];
    gameActive = true;
    menu.style.display = 'none';
    music.play();
    update();
});