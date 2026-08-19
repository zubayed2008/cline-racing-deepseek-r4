const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// Game state
let gameRunning = true;
let score = 0;
let speed = 1; // Base speed (will go up to 10 in later levels)
const MAX_SPEED = 10;
const MIN_SPEED = 1;

// Road settings
const ROAD_WIDTH = 250;
const ROAD_LEFT = (WIDTH - ROAD_WIDTH) / 2;
const ROAD_RIGHT = ROAD_LEFT + ROAD_WIDTH;
const LANE_COUNT = 3;
const LANE_WIDTH = ROAD_WIDTH / LANE_COUNT;

// Player car
const player = {
    width: 40,
    height: 70,
    x: WIDTH / 2 - 20,
    y: HEIGHT - 100,
    speed: 5,
    color: '#ff4444'
};

// Other cars and obstacles
const traffic = [];
const TRAFFIC_COLORS = ['#3498db', '#f1c40f', '#9b59b6', '#e67e22', '#1abc9c', '#e74c3c'];
const OBSTACLE_COLOR = '#8B4513';

// Road markings
let roadOffset = 0;

// Controls
const keys = {};

// Spawn traffic
let spawnTimer = 0;
const SPAWN_INTERVAL = 90; // frames

// Draw functions
function drawRoad() {
    // Grass
    ctx.fillStyle = '#2d5a27';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Road
    ctx.fillStyle = '#333333';
    ctx.fillRect(ROAD_LEFT, 0, ROAD_WIDTH, HEIGHT);

    // Road edges
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ROAD_LEFT, 0, 5, HEIGHT);
    ctx.fillRect(ROAD_RIGHT - 5, 0, 5, HEIGHT);

    // Lane markings (dashed)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.setLineDash([30, 20]);
    for (let i = 1; i < LANE_COUNT; i++) {
        const laneX = ROAD_LEFT + i * LANE_WIDTH;
        ctx.beginPath();
        ctx.moveTo(laneX, roadOffset);
        ctx.lineTo(laneX, roadOffset + HEIGHT);
        ctx.stroke();
    }
    ctx.setLineDash([]);
}

function drawCar(x, y, width, height, color) {
    // Car body
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);

    // Windshield
    ctx.fillStyle = 'rgba(200, 230, 255, 0.8)';
    ctx.fillRect(x + 5, y + height * 0.25, width - 10, height * 0.2);

    // Roof
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(x + 5, y + height * 0.45, width - 10, height * 0.15);

    // Rear window
    ctx.fillStyle = 'rgba(200, 230, 255, 0.8)';
    ctx.fillRect(x + 5, y + height * 0.6, width - 10, height * 0.15);

    // Wheels
    ctx.fillStyle = '#111';
    ctx.fillRect(x - 3, y + 10, 6, 15);
    ctx.fillRect(x + width - 3, y + 10, 6, 15);
    ctx.fillRect(x - 3, y + height - 25, 6, 15);
    ctx.fillRect(x + width - 3, y + height - 25, 6, 15);
}

function drawObstacle(x, y, width, height) {
    // Cone/barrel obstacle
    ctx.fillStyle = OBSTACLE_COLOR;
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = '#ff6600';
    ctx.fillRect(x + 2, y + 2, width - 4, height - 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 2, y + height * 0.3, width - 4, 4);
    ctx.fillRect(x + 2, y + height * 0.6, width - 4, 4);
}

function spawnTraffic() {
    const lane = Math.floor(Math.random() * LANE_COUNT);
    const laneX = ROAD_LEFT + lane * LANE_WIDTH + (LANE_WIDTH - 40) / 2;

    // 20% chance of obstacle, 80% chance of car
    if (Math.random() < 0.2) {
        traffic.push({
            x: laneX,
            y: -80,
            width: 40,
            height: 40,
            type: 'obstacle',
            speed: 0
        });
    } else {
        traffic.push({
            x: laneX,
            y: -130,
            width: 40,
            height: 70,
            type: 'car',
            color: TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)],
            speed: 0
        });
    }
}

function checkCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

function update() {
    if (!gameRunning) return;

    // Move player
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        player.x += player.speed;
    }
    if (keys['ArrowUp'] || keys['w'] || keys['W']) {
        speed = Math.min(speed + 0.1, MAX_SPEED);
    }
    if (keys['ArrowDown'] || keys['s'] || keys['S']) {
        speed = Math.max(speed - 0.1, MIN_SPEED);
    }

    // Keep player on road
    player.x = Math.max(ROAD_LEFT + 5, Math.min(ROAD_RIGHT - player.width - 5, player.x));

    // Road animation
    roadOffset += speed * 3;
    if (roadOffset > 50) roadOffset -= 50;

    // Spawn traffic
    spawnTimer++;
    if (spawnTimer >= SPAWN_INTERVAL / speed) {
        spawnTraffic();
        spawnTimer = 0;
    }

    // Update traffic
    for (let i = traffic.length - 1; i >= 0; i--) {
        const car = traffic[i];
        car.y += speed * 2;

        // Remove off-screen
        if (car.y > HEIGHT) {
            traffic.splice(i, 1);
            score += 10;
            continue;
        }

        // Check collision with player
        if (checkCollision(player, car)) {
            gameRunning = false;
            document.getElementById('gameOver').style.display = 'block';
            document.getElementById('finalScore').textContent = score;
        }
    }

    // Update score
    score += speed * 0.1;

    // Update HUD
    document.getElementById('score').textContent = Math.floor(score);
    document.getElementById('speedDisplay').textContent = speed.toFixed(1);
}

function draw() {
    drawRoad();

    // Draw traffic
    for (const car of traffic) {
        if (car.type === 'car') {
            drawCar(car.x, car.y, car.width, car.height, car.color);
        } else {
            drawObstacle(car.x, car.y, car.width, car.height);
        }
    }

    // Draw player
    drawCar(player.x, player.y, player.width, player.height, player.color);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    gameRunning = true;
    score = 0;
    speed = 1;
    player.x = WIDTH / 2 - 20;
    traffic.length = 0;
    spawnTimer = 0;
    document.getElementById('gameOver').style.display = 'none';
}

// Event listeners
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    // Prevent arrow keys from scrolling the page
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Start game
gameLoop();