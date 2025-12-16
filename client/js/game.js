class PixelPacman {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.cellSize = 32;
        this.gameRunning = false;
        this.gamePaused = false;
        this.currentLevel = 1;
        this.score = 0;
        this.highScore = 0;
        this.lives = 3;
        this.powerMode = false;
        this.powerTimer = null;

        this.player = {
            x: 0,
            y: 0,
            direction: 'right',
            nextDirection: null,
            speed: 2,
            moving: false
        };

        this.ghosts = [];
        this.dots = [];
        this.walls = [];
        this.powerDots = [];
        this.levelMap = [];
        this.mapWidth = 0;
        this.mapHeight = 0;

        this.keys = {};
        this.lastTime = 0;
        this.accumulator = 0;

        this.initializeEventListeners();
        this.loadHighScore();
    }

    initializeEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));

        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
    }

    handleKeyDown(e) {
        this.keys[e.key] = true;

        if (e.key === ' ' && this.gameRunning) {
            e.preventDefault();
            this.togglePause();
        }

        if (e.key.toLowerCase() === 'r' && this.gameRunning) {
            e.preventDefault();
            this.restartGame();
        }

        if (!this.gameRunning || this.gamePaused) return;

        switch(e.key) {
            case 'ArrowUp':
                e.preventDefault();
                this.player.nextDirection = 'up';
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.player.nextDirection = 'down';
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.player.nextDirection = 'left';
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.player.nextDirection = 'right';
                break;
        }
    }

    handleKeyUp(e) {
        this.keys[e.key] = false;
    }

    async loadLevel(levelId) {
        try {
            const response = await fetch(`/api/levels/${levelId}`);
            const levelData = await response.json();

            this.mapWidth = levelData.width;
            this.mapHeight = levelData.height;
            this.levelMap = levelData.map;

            this.player.x = levelData.pacmanStart.x * this.cellSize + this.cellSize / 2;
            this.player.y = levelData.pacmanStart.y * this.cellSize + this.cellSize / 2;
            this.player.direction = 'right';
            this.player.nextDirection = null;

            this.initializeGhosts(levelData.ghosts);
            this.parseMap(levelData.map);

        } catch (error) {
            console.error('加载关卡失败:', error);
        }
    }

    initializeGhosts(ghostsData) {
        this.ghosts = ghostsData.map(ghostData => ({
            x: ghostData.x * this.cellSize + this.cellSize / 2,
            y: ghostData.y * this.cellSize + this.cellSize / 2,
            color: ghostData.color,
            behavior: ghostData.behavior,
            direction: this.getRandomDirection(),
            speed: 1.5,
            scared: false
        }));
    }

    parseMap(mapData) {
        this.walls = [];
        this.dots = [];
        this.powerDots = [];

        for (let y = 0; y < mapData.length; y++) {
            for (let x = 0; x < mapData[y].length; x++) {
                const cell = mapData[y][x];
                const cellX = x * this.cellSize;
                const cellY = y * this.cellSize;

                switch(cell) {
                    case '#':
                        this.walls.push({x: cellX, y: cellY, width: this.cellSize, height: this.cellSize});
                        break;
                    case '.':
                        this.dots.push({x: cellX + this.cellSize/2, y: cellY + this.cellSize/2, radius: 3});
                        break;
                    case '-':
                        this.powerDots.push({x: cellX + this.cellSize/2, y: cellY + this.cellSize/2, radius: 6});
                        break;
                }
            }
        }
    }

    startGame() {
        document.getElementById('gameOverlay').style.display = 'none';
        this.gameRunning = true;
        this.gamePaused = false;
        this.score = 0;
        this.lives = 3;
        this.currentLevel = 1;

        this.loadLevel(this.currentLevel);
        this.updateUI();
        this.gameLoop();
    }

    togglePause() {
        if (!this.gameRunning) return;

        this.gamePaused = !this.gamePaused;

        if (this.gamePaused) {
            this.showOverlay('游戏暂停', '按空格键继续');
        } else {
            document.getElementById('gameOverlay').style.display = 'none';
            this.gameLoop();
        }
    }

    restartGame() {
        this.gameRunning = false;
        this.startGame();
    }

    gameLoop(currentTime = 0) {
        if (!this.gameRunning || this.gamePaused) return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        this.accumulator += deltaTime;

        while (this.accumulator >= 16) {
            this.update();
            this.accumulator -= 16;
        }

        this.render();
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    update() {
        this.updatePlayer();
        this.updateGhosts();
        this.checkCollisions();
        this.checkWinCondition();
    }

    updatePlayer() {
        if (this.player.nextDirection && this.canMove(this.player.x, this.player.y, this.player.nextDirection)) {
            this.player.direction = this.player.nextDirection;
            this.player.nextDirection = null;
        }

        const moveDistance = this.player.speed;
        let newX = this.player.x;
        let newY = this.player.y;

        switch(this.player.direction) {
            case 'up':
                newY -= moveDistance;
                break;
            case 'down':
                newY += moveDistance;
                break;
            case 'left':
                newX -= moveDistance;
                break;
            case 'right':
                newX += moveDistance;
                break;
        }

        if (this.canMove(newX, newY, this.player.direction)) {
            this.player.x = newX;
            this.player.y = newY;
            this.handleScreenWrap();
        }
    }

    updateGhosts() {
        this.ghosts.forEach(ghost => {
            const moveDistance = ghost.speed;
            let newX = ghost.x;
            let newY = ghost.y;

            switch(ghost.direction) {
                case 'up':
                    newY -= moveDistance;
                    break;
                case 'down':
                    newY += moveDistance;
                    break;
                case 'left':
                    newX -= moveDistance;
                    break;
                case 'right':
                    newX += moveDistance;
                    break;
            }

            if (this.canMove(newX, newY, ghost.direction)) {
                ghost.x = newX;
                ghost.y = newY;
            } else {
                ghost.direction = this.getRandomDirection();
            }

            if (Math.random() < 0.05) {
                ghost.direction = this.getRandomDirection();
            }
        });
    }

    canMove(x, y, direction) {
        const margin = 10;
        let checkX = x;
        let checkY = y;

        switch(direction) {
            case 'up':
                checkY -= margin;
                break;
            case 'down':
                checkY += margin;
                break;
            case 'left':
                checkX -= margin;
                break;
            case 'right':
                checkX += margin;
                break;
        }

        return !this.walls.some(wall =>
            checkX >= wall.x && checkX <= wall.x + wall.width &&
            checkY >= wall.y && checkY <= wall.y + wall.height
        );
    }

    handleScreenWrap() {
        if (this.player.x < 0) this.player.x = this.canvas.width;
        if (this.player.x > this.canvas.width) this.player.x = 0;
    }

    checkCollisions() {
        this.checkDotCollisions();
        this.checkPowerDotCollisions();
        this.checkGhostCollisions();
    }

    checkDotCollisions() {
        for (let i = this.dots.length - 1; i >= 0; i--) {
            const dot = this.dots[i];
            const distance = Math.hypot(this.player.x - dot.x, this.player.y - dot.y);

            if (distance < dot.radius + 10) {
                this.dots.splice(i, 1);
                this.score += 10;
                this.updateUI();
            }
        }
    }

    checkPowerDotCollisions() {
        for (let i = this.powerDots.length - 1; i >= 0; i--) {
            const powerDot = this.powerDots[i];
            const distance = Math.hypot(this.player.x - powerDot.x, this.player.y - powerDot.y);

            if (distance < powerDot.radius + 10) {
                this.powerDots.splice(i, 1);
                this.score += 50;
                this.activatePowerMode();
                this.updateUI();
            }
        }
    }

    activatePowerMode() {
        this.powerMode = true;
        this.ghosts.forEach(ghost => ghost.scared = true);

        if (this.powerTimer) clearTimeout(this.powerTimer);

        this.powerTimer = setTimeout(() => {
            this.powerMode = false;
            this.ghosts.forEach(ghost => ghost.scared = false);
        }, 8000);
    }

    checkGhostCollisions() {
        this.ghosts.forEach(ghost => {
            const distance = Math.hypot(this.player.x - ghost.x, this.player.y - ghost.y);

            if (distance < 20) {
                if (ghost.scared) {
                    this.score += 200;
                    ghost.x = this.canvas.width / 2;
                    ghost.y = this.canvas.height / 2;
                    ghost.scared = false;
                } else {
                    this.loseLife();
                }
            }
        });
    }

    loseLife() {
        this.lives--;
        this.updateUI();

        if (this.lives <= 0) {
            this.gameOver();
        } else {
            this.resetPositions();
        }
    }

    resetPositions() {
        this.player.x = 9 * this.cellSize + this.cellSize / 2;
        this.player.y = 15 * this.cellSize + this.cellSize / 2;
        this.player.direction = 'right';

        this.ghosts[0].x = 9 * this.cellSize + this.cellSize / 2;
        this.ghosts[0].y = 9 * this.cellSize + this.cellSize / 2;

        if (this.ghosts[1]) {
            this.ghosts[1].x = 8 * this.cellSize + this.cellSize / 2;
            this.ghosts[1].y = 9 * this.cellSize + this.cellSize / 2;
        }
    }

    checkWinCondition() {
        if (this.dots.length === 0 && this.powerDots.length === 0) {
            this.levelComplete();
        }
    }

    levelComplete() {
        this.currentLevel++;
        if (this.currentLevel > 2) {
            this.win();
        } else {
            this.showOverlay(`关卡 ${this.currentLevel - 1} 完成!`, '点击继续下一关');
            setTimeout(() => {
                document.getElementById('gameOverlay').style.display = 'none';
                this.loadLevel(this.currentLevel);
            }, 2000);
        }
    }

    gameOver() {
        this.gameRunning = false;
        this.updateHighScore();
        this.showOverlay('游戏结束!', `最终得分: ${this.score}`);
    }

    win() {
        this.gameRunning = false;
        this.updateHighScore();
        this.showOverlay('恭喜通关!', `最终得分: ${this.score}`);
    }

    render() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.renderMaze();
        this.renderDots();
        this.renderPowerDots();
        this.renderPlayer();
        this.renderGhosts();
    }

    renderMaze() {
        this.ctx.fillStyle = '#0044ff';
        this.walls.forEach(wall => {
            this.ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
        });
    }

    renderDots() {
        this.ctx.fillStyle = '#ffffff';
        this.dots.forEach(dot => {
            this.ctx.beginPath();
            this.ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    renderPowerDots() {
        const pulse = Math.sin(Date.now() * 0.005) * 0.3 + 1;
        this.ctx.fillStyle = '#ffff00';
        this.powerDots.forEach(powerDot => {
            this.ctx.save();
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = '#ffff00';
            this.ctx.beginPath();
            this.ctx.arc(powerDot.x, powerDot.y, powerDot.radius * pulse, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }

    renderPlayer() {
        this.ctx.fillStyle = '#ffff00';
        this.ctx.beginPath();

        const centerX = this.player.x;
        const centerY = this.player.y;
        const radius = 12;

        let startAngle, endAngle;
        switch(this.player.direction) {
            case 'right':
                startAngle = 0.2 * Math.PI;
                endAngle = 1.8 * Math.PI;
                break;
            case 'left':
                startAngle = 1.2 * Math.PI;
                endAngle = 0.8 * Math.PI;
                break;
            case 'up':
                startAngle = 1.7 * Math.PI;
                endAngle = 1.3 * Math.PI;
                break;
            case 'down':
                startAngle = 0.7 * Math.PI;
                endAngle = 0.3 * Math.PI;
                break;
        }

        this.ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        this.ctx.lineTo(centerX, centerY);
        this.ctx.closePath();
        this.ctx.fill();
    }

    renderGhosts() {
        this.ghosts.forEach(ghost => {
            this.ctx.fillStyle = ghost.scared ? '#0000ff' : ghost.color;

            const centerX = ghost.x;
            const centerY = ghost.y;
            const width = 24;
            const height = 24;

            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY - width/2 + 4, width/2, Math.PI, 0);
            this.ctx.lineTo(centerX + width/2, centerY + height/2 - 4);

            for (let i = 0; i < 3; i++) {
                const waveX = centerX + width/2 - (i + 1) * 8;
                const waveY = centerY + height/2 - 4 + (i % 2) * 4;
                this.ctx.lineTo(waveX, waveY);
            }

            this.ctx.closePath();
            this.ctx.fill();

            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(centerX - 5, centerY - 5, 3, 0, Math.PI * 2);
            this.ctx.arc(centerX + 5, centerY - 5, 3, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    showOverlay(title, message) {
        document.getElementById('overlayTitle').textContent = title;
        document.getElementById('overlayMessage').textContent = message;
        document.getElementById('gameOverlay').style.display = 'flex';
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
        document.getElementById('level').textContent = this.currentLevel;

        let hearts = '';
        for (let i = 0; i < this.lives; i++) {
            hearts += '❤️';
        }
        document.getElementById('lives').textContent = hearts || '💔';
    }

    async loadHighScore() {
        try {
            const response = await fetch('/api/game/highscore');
            const data = await response.json();
            this.highScore = data.highScore;
            this.updateUI();
        } catch (error) {
            console.error('加载最高分失败:', error);
        }
    }

    async updateHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            try {
                await fetch('/api/game/state', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        score: this.score,
                        status: 'gameover'
                    })
                });
            } catch (error) {
                console.error('更新最高分失败:', error);
            }
        }
    }

    getRandomDirection() {
        const directions = ['up', 'down', 'left', 'right'];
        return directions[Math.floor(Math.random() * directions.length)];
    }
}

const game = new PixelPacman();