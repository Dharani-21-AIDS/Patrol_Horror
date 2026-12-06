
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startScreen = document.getElementById("startScreen");
const startBtn = document.getElementById("startBtn");
const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const restartBtn = document.getElementById("restartBtn");

let level = 1;
let score = 0;
let timeLeft = 60;
let gameOver = false;
let gameWon = false;
let lastTime = 0;
let timerCount = 0;

const keys = {};

const player = {
    x: 70,
    y: 250,
    radius: 14,
    speed: 3.5
};

const monster = {
    x: 300,
    y: 250,
    radius: 19,
    speed: 2.5,
    direction: 1
};

let obstacles = [];
let levelMessage = "";
let levelMessageTimer = 0;
let patrolIndex = 0;
function resetGame() {
    level = 1;
    score = 0;
    timeLeft = 60;
    gameOver = false;
    gameWon = false;
    timerCount = 0;
    levelMessage = "";
    levelMessageTimer = 0;
    patrolIndex = 0;
    lastTime = 0;
    player.x = 70;
    player.y = 250;

    monster.x = 300;
    monster.y = 250;
    monster.speed = 2.5;
    monster.direction = 1;

    obstacles = [];

    updateHUD();
}

function updateHUD() {
    levelText.textContent = level;
    scoreText.textContent = score;
    timerText.textContent = timeLeft;
}

function createObstacles() {
    obstacles = [
        { x: 280, y: 100, w: 35, h: 100 },
        { x: 450, y: 300, w: 35, h: 110 },
        { x: 600, y: 120, w: 35, h: 100 }
    ];
}
function startLevel2() {

    level = 2;

    player.x = 70;
    player.y = 250;

    monster.x = 350;
    monster.y = 250;

    patrolIndex = 0;

    timeLeft = 60;
    timerCount = 0;

    levelMessage = "";

    createObstacles();
    updateHUD();
}
function drawRoom() {
    ctx.fillStyle = "#171717";
    ctx.fillRect(0, 0, 800, 500);

    ctx.strokeStyle = "#333333";
    ctx.lineWidth = 2;

    for (let x = 0; x < 800; x += 40) {
        for (let y = 0; y < 500; y += 40) {
            ctx.strokeRect(x, y, 40, 40);
        }
    }

    ctx.strokeStyle = "#777777";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 792, 492);

    // Exit door
    ctx.fillStyle = "#00aa55";
    ctx.fillRect(750, 200, 40, 100);

    ctx.fillStyle = "white";
    ctx.font = "14px Arial";
    ctx.fillText("EXIT", 751, 190);
}

function drawPlayer() {
    ctx.fillStyle = "#00ccff";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = "13px Arial";
    ctx.fillText("YOU", player.x - 14, player.y - 22);
}

function drawMonster() {
    ctx.fillStyle = "#ff1111";
    ctx.beginPath();
    ctx.arc(monster.x, monster.y, monster.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(monster.x - 7, monster.y - 5, 3, 0, Math.PI * 2);
    ctx.arc(monster.x + 7, monster.y - 5, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff4444";
    ctx.font = "14px Arial";
    ctx.fillText("MONSTER", monster.x - 30, monster.y - 27);
}

function drawObstacles() {
    obstacles.forEach((obstacle, index) => {
        ctx.fillStyle = "#777777";
        ctx.fillRect(
            obstacle.x,
            obstacle.y + Math.sin(Date.now() / 500 + index) * 15,
            obstacle.w,
            obstacle.h
        );
    });
}

function updatePlayer() {
    let oldX = player.x;
    let oldY = player.y;

    if (keys["arrowup"] || keys["w"]) player.y -= player.speed;
    if (keys["arrowdown"] || keys["s"]) player.y += player.speed;
    if (keys["arrowleft"] || keys["a"]) player.x -= player.speed;
    if (keys["arrowright"] || keys["d"]) player.x += player.speed;

    player.x = Math.max(20, Math.min(780, player.x));
    player.y = Math.max(20, Math.min(480, player.y));

    if (level === 2) {
        obstacles.forEach((obstacle, index) => {
            let obstacleY = obstacle.y +
                Math.sin(Date.now() / 500 + index) * 15;

            let inside =
                player.x + player.radius > obstacle.x &&
                player.x - player.radius < obstacle.x + obstacle.w &&
                player.y + player.radius > obstacleY &&
                player.y - player.radius < obstacleY + obstacle.h;

            if (inside) {
                player.x = oldX;
                player.y = oldY;
            }
        });
    }
}

function updateMonster() {
   
    let patrolPoints;

    if (level === 1) {
        patrolPoints = [
            { x: 300, y: 250 },
            { x: 650, y: 250 },
            { x: 650, y: 100 },
            { x: 300, y: 100 }
        ];
    } else {
        patrolPoints = [
            { x: 350, y: 250 },
            { x: 650, y: 250 },
            { x: 650, y: 400 },
            { x: 350, y: 400 },
            { x: 350, y: 100 },
            { x: 650, y: 100 }
        ];
    }

    monster.speed = level === 1 ? 2 : 3;

    let target = patrolPoints[patrolIndex];

    let dx = target.x - monster.x;
    let dy = target.y - monster.y;

    let distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < monster.speed) {
        monster.x = target.x;
        monster.y = target.y;

        patrolIndex = (patrolIndex + 1) % patrolPoints.length;
    } else {
        monster.x += (dx / distance) * monster.speed;
        monster.y += (dy / distance) * monster.speed;
    }
}

function checkCollision() {
    let dx = player.x - monster.x;
    let dy = player.y - monster.y;

    let distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < player.radius + monster.radius) {
        gameOver = true;
    }
}

function checkExit() {

    if (
        player.x + player.radius > 750 &&
        player.y > 190 &&
        player.y < 310
    ) {

        if (level === 1) {

            score += 100;

            levelMessage = "LEVEL 1 CLEARED!";
            levelMessageTimer = 2.5;

            updateHUD();

        } else {

            score += 200;
            gameWon = true;

            updateHUD();
        }
    }
}

function drawMessage(title, subtitle) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
    ctx.fillRect(100, 160, 600, 180);

    ctx.fillStyle = "#ff2222";
    ctx.font = "bold 38px Arial";
    ctx.textAlign = "center";
    ctx.fillText(title, 400, 225);

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText(subtitle, 400, 270);

    ctx.textAlign = "left";
}

function updateTimer(deltaTime) {
    timerCount += deltaTime;

    if (timerCount >= 1) {
        timeLeft--;
        timerCount = 0;
        updateHUD();

        if (timeLeft <= 0) {
            gameOver = true;
        }
    }
}

function gameLoop(timestamp) {

    let deltaTime = lastTime
        ? Math.min((timestamp - lastTime) / 1000, 0.1)
        : 0;

    lastTime = timestamp;

    drawRoom();

    if (!gameOver && !gameWon && !levelMessage) {

        updatePlayer();
        updateMonster();
        checkCollision();
        checkExit();

        if (!gameOver && !gameWon && !levelMessage) {
            updateTimer(deltaTime);
        }
    }

    if (levelMessage) {

        levelMessageTimer -= deltaTime;

        if (levelMessageTimer <= 0) {
            startLevel2();
        }
    }

    if (level === 2) {
        drawObstacles();
    }

    drawPlayer();
    drawMonster();

    if (levelMessage) {
        drawMessage(
            levelMessage,
            "You survived! Get ready for Level 2."
        );
    }

    if (gameOver) {
        drawMessage(
            "GAME OVER",
            "Monster caught you! Press Restart."
        );
    }

    if (gameWon) {
        drawMessage(
            "YOU SURVIVED!",
            "Congratulations! Final Score: " + score
        );
    }

    requestAnimationFrame(gameLoop);
}
document.addEventListener("keydown",function(event) {
    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;
});

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

restartBtn.addEventListener("click", resetGame);
startBtn.addEventListener("click", function() {
    startScreen.style.display = "none";

    resetGame();

    gameOver = false;
    gameWon = false;
});
resetGame();
requestAnimationFrame(gameLoop);
  resetGame();

gameOver = true;

startScreen.style.display = "flex";

requestAnimationFrame(gameLoop);  