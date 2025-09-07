/**
 * 细胞泡泡堂游戏主脚本
 * 结合泡泡堂游戏玩法和细胞生物学知识的教育游戏
 */

class CellBombermanGame {
    constructor() {
        // 游戏状态
        this.currentScreen = 'start';
        this.gameMode = 'single'; // single, coop, versus
        this.difficulty = 'easy';
        this.isRunning = false;
        this.isPaused = false;
        this.score = 0;
        this.level = 1;
        this.enemiesKilled = 0;
        this.itemsCollected = 0;
        
        // 游戏配置
        this.config = {
            gridSize: 32, // 网格大小
            bombRange: 2, // 默认炸弹范围
            bombCount: 1, // 默认炸弹数量
            bombTimer: 3000, // 炸弹爆炸时间(ms)
            explosionDuration: 500, // 爆炸持续时间(ms)
            playerSpeed: 4, // 玩家移动速度
            enemySpeed: 2, // 敌人移动速度
            powerUpChance: 0.6, // 道具掉落概率
            maxBombs: 5 // 最大炸弹数量
        };
        
        // 游戏地图
        this.map = null;
        this.mapWidth = 25; // 地图宽度
        this.mapHeight = 19; // 地图高度
        
        // 游戏实体
        this.players = [];
        this.enemies = [];
        this.bombs = [];
        this.explosions = [];
        this.powerUps = [];
        
        // 键盘状态
        this.keys = {};
        
        // 延迟初始化，确保DOM完全加载
        setTimeout(() => {
            // 初始化DOM元素引用
            this.initDOMReferences();
            
            // 绑定事件监听器
            this.bindEventListeners();
            
            // 初始化画布和渲染上下文
            this.initCanvas();
            
            console.log('Game initialized successfully');
        }, 100);
    }
    
    // 初始化DOM元素引用
    initDOMReferences() {
        // 初始化所有可能的undefined值为安全的默认值
        this.screens = {
            start: null,
            game: null,
            pause: null,
            help: null,
            gameOver: null,
            levelComplete: null
        };
        
        this.buttons = {
            start: null,
            pause: null,
            resume: null,
            restart: null,
            quit: null,
            help: null,
            closeHelp: null,
            changeSettings: null,
            playAgain: null,
            backToMenu: null,
            nextLevel: null
        };
        
        this.modeButtons = [];
        this.difficultyButtons = [];
        
        this.statusElements = {
            player1Health: null,
            player1HealthValue: null,
            player2Health: null,
            player2HealthValue: null,
            score: null,
            level: null,
            enemiesLeft: null
        };
        
        this.playerElements = {
            player2Stat: null,
            player2Hints: null
        };
        
        this.inventorySlots = [];
        this.messageDisplay = null;
        
        this.statsElements = {
            finalScore: null,
            finalLevel: null,
            virusesKilled: null,
            itemsCollected: null,
            levelScore: null,
            levelReward: null,
            remainingHealth: null,
            gameOverTitle: null
        };
        
        // 现在尝试获取DOM元素，但即使失败也不会导致应用崩溃
        try {
            // 屏幕元素
            this.screens.start = document.getElementById('start-screen');
            this.screens.game = document.getElementById('game-screen');
            this.screens.pause = document.getElementById('pause-screen');
            this.screens.help = document.getElementById('help-screen');
            this.screens.gameOver = document.getElementById('game-over-screen');
            this.screens.levelComplete = document.getElementById('level-complete-screen');
            
            // 按钮元素
            this.buttons.start = document.getElementById('start-button');
            this.buttons.pause = document.getElementById('pause-button');
            this.buttons.resume = document.getElementById('resume-button');
            this.buttons.restart = document.getElementById('restart-button');
            this.buttons.quit = document.getElementById('quit-button');
            this.buttons.help = document.getElementById('help-button');
            this.buttons.closeHelp = document.getElementById('close-help-button');
            this.buttons.changeSettings = document.getElementById('change-settings-button');
            this.buttons.playAgain = document.getElementById('play-again-button');
            this.buttons.backToMenu = document.getElementById('back-to-menu-button');
            this.buttons.nextLevel = document.getElementById('next-level-button');
            
            // 模式选择按钮
            const modeButtons = document.querySelectorAll('.mode-btn');
            if (modeButtons && modeButtons.length > 0) {
                this.modeButtons = Array.from(modeButtons);
            }
            
            // 难度选择按钮
            const difficultyButtons = document.querySelectorAll('.difficulty-btn');
            if (difficultyButtons && difficultyButtons.length > 0) {
                this.difficultyButtons = Array.from(difficultyButtons);
            }
            
            // 游戏状态显示元素
            this.statusElements.player1Health = document.getElementById('player1-health');
            this.statusElements.player1HealthValue = document.getElementById('player1-health-value');
            this.statusElements.player2Health = document.getElementById('player2-health');
            this.statusElements.player2HealthValue = document.getElementById('player2-health-value');
            this.statusElements.score = document.getElementById('score');
            this.statusElements.level = document.getElementById('level');
            this.statusElements.enemiesLeft = document.getElementById('enemies-left');
            
            // 玩家相关UI
            this.playerElements.player2Stat = document.querySelector('.player-stat.player-2');
            this.playerElements.player2Hints = document.querySelector('.player-2-hints');
            
            // 道具栏
            const inventorySlots = document.querySelectorAll('.inventory-slots .slot');
            if (inventorySlots && inventorySlots.length > 0) {
                this.inventorySlots = Array.from(inventorySlots);
            }
            
            // 消息显示
            this.messageDisplay = document.getElementById('message-display');
            
            // 统计信息元素
            this.statsElements.finalScore = document.getElementById('final-score');
            this.statsElements.finalLevel = document.getElementById('final-level');
            this.statsElements.virusesKilled = document.getElementById('viruses-killed');
            this.statsElements.itemsCollected = document.getElementById('items-collected');
            this.statsElements.levelScore = document.getElementById('level-score');
            this.statsElements.levelReward = document.getElementById('level-reward');
            this.statsElements.remainingHealth = document.getElementById('remaining-health');
            this.statsElements.gameOverTitle = document.getElementById('game-over-title');
        } catch (error) {
            console.error('Error initializing DOM references:', error);
        }
    }
    
    // 初始化画布和渲染上下文
    initCanvas() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // 设置画布大小
        this.canvas.width = this.mapWidth * this.config.gridSize;
        this.canvas.height = this.mapHeight * this.config.gridSize;
    }
    
    // 绑定事件监听器
    bindEventListeners() {
        // 检查并绑定按钮事件，确保元素存在
        if (this.buttons.start) this.buttons.start.addEventListener('click', () => this.startGame());
        if (this.buttons.pause) this.buttons.pause.addEventListener('click', () => this.togglePause());
        if (this.buttons.resume) this.buttons.resume.addEventListener('click', () => this.togglePause());
        if (this.buttons.quit) this.buttons.quit.addEventListener('click', () => this.resetGame());
        if (this.buttons.restart) this.buttons.restart.addEventListener('click', () => this.resetGame());
        if (this.buttons.help) this.buttons.help.addEventListener('click', () => this.showScreen('help'));
        if (this.buttons.closeHelp) this.buttons.closeHelp.addEventListener('click', () => this.showScreen('game'));
        if (this.buttons.changeSettings) this.buttons.changeSettings.addEventListener('click', () => {
            this.showScreen('start');
        });
        if (this.buttons.nextLevel) this.buttons.nextLevel.addEventListener('click', () => this.nextLevel());
        if (this.buttons.playAgain) this.buttons.playAgain.addEventListener('click', () => this.resetGame());
        if (this.buttons.backToMenu) this.buttons.backToMenu.addEventListener('click', () => this.resetGame());
        
        // 模式选择按钮事件
        if (this.modeButtons && this.modeButtons.length > 0) {
            this.modeButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    this.modeButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.gameMode = btn.dataset.mode;
                });
            });
        }
        
        // 难度选择按钮事件
        if (this.difficultyButtons && this.difficultyButtons.length > 0) {
            this.difficultyButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    this.difficultyButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.difficulty = btn.dataset.difficulty;
                });
            });
        }
        
        // 键盘事件
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // 防止空格键滚动页面
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.currentScreen === 'game') {
                e.preventDefault();
            }
        });
    }
    
    // 显示指定屏幕
    showScreen(screenName) {
        // 隐藏所有屏幕
        Object.values(this.screens).forEach(screen => {
            screen.classList.add('hidden');
        });
        
        // 显示指定屏幕
        this.screens[screenName].classList.remove('hidden');
        this.currentScreen = screenName;
        
        // 如果进入游戏屏幕，开始游戏循环
        if (screenName === 'game' && !this.isRunning) {
            this.startGameLoop();
        }
    }
    
    // 开始游戏
    startGame() {
        this.resetGameState();
        this.generateMap();
        this.spawnPlayers();
        this.spawnEnemies();
        this.showScreen('game');
        this.updateStatus();
        
        // 根据游戏模式显示/隐藏玩家2相关UI
        if (this.gameMode === 'coop' || this.gameMode === 'versus') {
            this.playerElements.player2Stat.classList.remove('hidden');
            this.playerElements.player2Hints.classList.remove('hidden');
        } else {
            this.playerElements.player2Stat.classList.add('hidden');
            this.playerElements.player2Hints.classList.add('hidden');
        }
        
        // 根据难度调整游戏设置
        this.adjustDifficulty();
    }
    
    // 重置游戏状态
    resetGameState() {
        this.isRunning = false;
        this.isPaused = false;
        this.score = 0;
        this.level = 1;
        this.enemiesKilled = 0;
        this.itemsCollected = 0;
        
        // 清空游戏实体
        this.players = [];
        this.enemies = [];
        this.bombs = [];
        this.explosions = [];
        this.powerUps = [];
        
        // 清空键盘状态
        this.keys = {};
        
        // 重置道具栏
        this.resetInventory();
        
        // 重置游戏配置
        this.config = {
            gridSize: 32,
            bombRange: 2,
            bombCount: 1,
            bombTimer: 3000,
            explosionDuration: 500,
            playerSpeed: 4,
            enemySpeed: 2,
            powerUpChance: 0.6,
            maxBombs: 5
        };
    }
    
    // 根据难度调整游戏设置
    adjustDifficulty() {
        switch (this.difficulty) {
            case 'easy':
                this.config.enemySpeed = 1.5;
                this.config.powerUpChance = 0.7;
                break;
            case 'medium':
                this.config.enemySpeed = 2.0;
                this.config.powerUpChance = 0.5;
                break;
            case 'hard':
                this.config.enemySpeed = 2.5;
                this.config.powerUpChance = 0.3;
                break;
        }
    }
    
    // 重置道具栏
    resetInventory() {
        this.inventorySlots.forEach(slot => {
            slot.className = 'slot empty';
            slot.querySelector('.slot-icon').textContent = '💠';
            slot.querySelector('.slot-name').textContent = '空';
        });
    }
    
    // 生成地图
    generateMap() {
        // 创建空白地图
        this.map = Array(this.mapHeight).fill().map(() => Array(this.mapWidth).fill(0));
        
        // 填充边界墙
        for (let y = 0; y < this.mapHeight; y++) {
            for (let x = 0; x < this.mapWidth; x++) {
                if (x === 0 || x === this.mapWidth - 1 || y === 0 || y === this.mapHeight - 1) {
                    this.map[y][x] = 1; // 1表示不可破坏的墙
                }
            }
        }
        
        // 根据关卡选择不同的地图样式
        const mapType = this.level % 5; // 每5个关卡循环一次地图样式
        
        switch (mapType) {
            case 1:
                this.generateClassicMap();
                break;
            case 2:
                this.generateMazeMap();
                break;
            case 3:
                this.generateIslandMap();
                break;
            case 4:
                this.generateTunnelMap();
                break;
            default:
                this.generateRandomMap();
        }
    }
    
    // 生成经典随机地图
    generateRandomMap() {
        // 填充内部墙
        const wallDensity = this.difficulty === 'easy' ? 0.3 : this.difficulty === 'medium' ? 0.4 : 0.5;
        
        for (let y = 1; y < this.mapHeight - 1; y++) {
            for (let x = 1; x < this.mapWidth - 1; x++) {
                // 确保玩家出生点附近没有墙
                if ((x >= 1 && x <= 4 && y >= 1 && y <= 4) || 
                    (x >= this.mapWidth - 5 && x <= this.mapWidth - 2 && y >= this.mapHeight - 5 && y <= this.mapHeight - 2) ||
                    (x % 2 === 0 && y % 2 === 0)) {
                    continue;
                }
                
                // 随机生成可破坏的墙
                if (Math.random() < wallDensity) {
                    this.map[y][x] = 2; // 2表示可破坏的墙
                }
            }
        }
    }
    
    // 生成经典泡泡堂风格地图
    generateClassicMap() {
        // 生成格子状的墙
        for (let y = 2; y < this.mapHeight - 2; y += 2) {
            for (let x = 2; x < this.mapWidth - 2; x += 2) {
                if (Math.random() < 0.8) {
                    this.map[y][x] = 1; // 不可破坏的墙
                }
            }
        }
        
        // 填充可破坏的墙
        const wallDensity = 0.6;
        
        for (let y = 1; y < this.mapHeight - 1; y++) {
            for (let x = 1; x < this.mapWidth - 1; x++) {
                // 跳过玩家出生点和已有墙的位置
                if ((x >= 1 && x <= 4 && y >= 1 && y <= 4) || 
                    (x >= this.mapWidth - 5 && x <= this.mapWidth - 2 && y >= this.mapHeight - 5 && y <= this.mapHeight - 2) ||
                    this.map[y][x] !== 0) {
                    continue;
                }
                
                if (Math.random() < wallDensity) {
                    this.map[y][x] = 2; // 可破坏的墙
                }
            }
        }
    }
    
    // 生成迷宫风格地图
    generateMazeMap() {
        // 使用深度优先搜索生成迷宫
        const stack = [];
        const visited = Array(this.mapHeight).fill().map(() => Array(this.mapWidth).fill(false));
        
        // 从中央开始
        const startX = Math.floor(this.mapWidth / 2);
        const startY = Math.floor(this.mapHeight / 2);
        stack.push({ x: startX, y: startY });
        visited[startY][startX] = true;
        
        const directions = [
            { dx: 0, dy: -2 }, // 上
            { dx: 2, dy: 0 },  // 右
            { dx: 0, dy: 2 },  // 下
            { dx: -2, dy: 0 }  // 左
        ];
        
        while (stack.length > 0) {
            const current = stack[stack.length - 1];
            let unvisitedNeighbors = [];
            
            // 检查所有方向的未访问邻居
            for (const dir of directions) {
                const newX = current.x + dir.dx;
                const newY = current.y + dir.dy;
                
                if (newX > 1 && newX < this.mapWidth - 2 && newY > 1 && newY < this.mapHeight - 2 && !visited[newY][newX]) {
                    unvisitedNeighbors.push({ x: newX, y: newY, dir });
                }
            }
            
            if (unvisitedNeighbors.length > 0) {
                // 选择一个随机的未访问邻居
                const randomIndex = Math.floor(Math.random() * unvisitedNeighbors.length);
                const next = unvisitedNeighbors[randomIndex];
                
                // 打通墙壁
                const wallX = current.x + next.dir.dx / 2;
                const wallY = current.y + next.dir.dy / 2;
                this.map[wallY][wallX] = 0;
                
                // 标记为已访问并加入栈
                visited[next.y][next.x] = true;
                stack.push(next);
            } else {
                // 回溯
                stack.pop();
            }
        }
        
        // 填充剩余的空间为墙
        for (let y = 1; y < this.mapHeight - 1; y++) {
            for (let x = 1; x < this.mapWidth - 1; x++) {
                if (this.map[y][x] === 0 && !visited[y][x] && Math.random() < 0.7) {
                    this.map[y][x] = 2; // 可破坏的墙
                }
            }
        }
        
        // 确保玩家出生点附近没有墙
        for (let y = 1; y <= 4; y++) {
            for (let x = 1; x <= 4; x++) {
                this.map[y][x] = 0;
            }
        }
        
        for (let y = this.mapHeight - 5; y <= this.mapHeight - 2; y++) {
            for (let x = this.mapWidth - 5; x <= this.mapWidth - 2; x++) {
                this.map[y][x] = 0;
            }
        }
    }
    
    // 生成岛屿风格地图
    generateIslandMap() {
        // 创建几个大的岛屿
        const islands = [
            { x: 5, y: 5, radius: 4 },
            { x: this.mapWidth - 6, y: 5, radius: 4 },
            { x: 5, y: this.mapHeight - 6, radius: 4 },
            { x: this.mapWidth - 6, y: this.mapHeight - 6, radius: 4 },
            { x: Math.floor(this.mapWidth / 2), y: Math.floor(this.mapHeight / 2), radius: 5 }
        ];
        
        // 设置岛屿为空地
        for (const island of islands) {
            for (let y = 0; y < this.mapHeight; y++) {
                for (let x = 0; x < this.mapWidth; x++) {
                    const distance = Math.sqrt(Math.pow(x - island.x, 2) + Math.pow(y - island.y, 2));
                    if (distance <= island.radius) {
                        this.map[y][x] = 0;
                    }
                }
            }
        }
        
        // 填充其他区域为可破坏的墙
        const wallDensity = 0.8;
        
        for (let y = 1; y < this.mapHeight - 1; y++) {
            for (let x = 1; x < this.mapWidth - 1; x++) {
                if (this.map[y][x] === 0) continue;
                
                if (Math.random() < wallDensity) {
                    this.map[y][x] = 2; // 可破坏的墙
                } else {
                    this.map[y][x] = 0; // 空地
                }
            }
        }
        
        // 添加一些连接岛屿的桥梁
        for (let i = 0; i < islands.length; i++) {
            for (let j = i + 1; j < islands.length; j++) {
                if (Math.random() < 0.5) {
                    this.createBridge(islands[i], islands[j]);
                }
            }
        }
    }
    
    // 创建连接两个点的桥梁
    createBridge(point1, point2) {
        const dx = point2.x - point1.x;
        const dy = point2.y - point1.y;
        const steps = Math.max(Math.abs(dx), Math.abs(dy));
        
        for (let i = 0; i <= steps; i++) {
            const x = Math.round(point1.x + dx * i / steps);
            const y = Math.round(point1.y + dy * i / steps);
            
            if (x > 0 && x < this.mapWidth - 1 && y > 0 && y < this.mapHeight - 1) {
                this.map[y][x] = 0;
                // 确保桥梁两侧有墙
                if (x > 1 && x < this.mapWidth - 2) {
                    this.map[y][x-1] = 2;
                    this.map[y][x+1] = 2;
                }
                if (y > 1 && y < this.mapHeight - 2) {
                    this.map[y-1][x] = 2;
                    this.map[y+1][x] = 2;
                }
            }
        }
    }
    
    // 生成隧道风格地图
    generateTunnelMap() {
        // 创建主隧道
        for (let y = 3; y < this.mapHeight - 3; y++) {
            this.map[y][Math.floor(this.mapWidth / 3)] = 0;
            this.map[y][Math.floor(this.mapWidth * 2 / 3)] = 0;
        }
        
        for (let x = 3; x < this.mapWidth - 3; x++) {
            this.map[Math.floor(this.mapHeight / 3)][x] = 0;
            this.map[Math.floor(this.mapHeight * 2 / 3)][x] = 0;
        }
        
        // 添加分支隧道
        const numTunnels = 8;
        
        for (let i = 0; i < numTunnels; i++) {
            const startX = Math.floor(Math.random() * (this.mapWidth - 6)) + 3;
            const startY = Math.floor(Math.random() * (this.mapHeight - 6)) + 3;
            const length = Math.floor(Math.random() * 8) + 5;
            const direction = Math.floor(Math.random() * 4); // 0: 上, 1: 右, 2: 下, 3: 左
            
            for (let j = 0; j < length; j++) {
                if (startX < 1 || startX >= this.mapWidth - 1 || startY < 1 || startY >= this.mapHeight - 1) {
                    break;
                }
                
                this.map[startY][startX] = 0;
                
                // 扩展隧道宽度
                if (direction === 0 || direction === 2) { // 垂直隧道
                    if (startX > 1) this.map[startY][startX - 1] = 0;
                    if (startX < this.mapWidth - 2) this.map[startY][startX + 1] = 0;
                } else { // 水平隧道
                    if (startY > 1) this.map[startY - 1][startX] = 0;
                    if (startY < this.mapHeight - 2) this.map[startY + 1][startX] = 0;
                }
                
                // 继续挖掘
                switch (direction) {
                    case 0: startY--; break;
                    case 1: startX++; break;
                    case 2: startY++; break;
                    case 3: startX--; break;
                }
            }
        }
        
        // 填充剩余的空间为墙
        const wallDensity = 0.9;
        
        for (let y = 1; y < this.mapHeight - 1; y++) {
            for (let x = 1; x < this.mapWidth - 1; x++) {
                if (this.map[y][x] === 0) continue;
                
                if (Math.random() < wallDensity) {
                    this.map[y][x] = 2; // 可破坏的墙
                } else {
                    this.map[y][x] = 0; // 空地
                }
            }
        }
        
        // 确保玩家出生点附近没有墙
        for (let y = 1; y <= 4; y++) {
            for (let x = 1; x <= 4; x++) {
                this.map[y][x] = 0;
            }
        }
        
        for (let y = this.mapHeight - 5; y <= this.mapHeight - 2; y++) {
            for (let x = this.mapWidth - 5; x <= this.mapWidth - 2; x++) {
                this.map[y][x] = 0;
            }
        }
    }
    
    // 生成玩家
    spawnPlayers() {
        // 玩家1
        this.players.push({
            id: 1,
            x: this.config.gridSize * 2,
            y: this.config.gridSize * 2,
            width: this.config.gridSize * 0.8,
            height: this.config.gridSize * 0.8,
            health: 200, // 增加初始生命值
            speed: this.config.playerSpeed,
            bombRange: this.config.bombRange,
            bombCount: this.config.bombCount,
            bombsPlaced: 0,
            color: '#ff69b4',
            keys: {
                up: 'ArrowUp',
                down: 'ArrowDown',
                left: 'ArrowLeft',
                right: 'ArrowRight',
                bomb: 'Space',
                item1: 'Digit1',
                item2: 'Digit2',
                item3: 'Digit3'
            },
            inventory: [],
            invulnerable: false, // 无敌状态
            invulnerableTime: 0 // 无敌剩余时间
        });
        
        // 如果是合作或对战模式，生成玩家2
        if (this.gameMode === 'coop' || this.gameMode === 'versus') {
            this.players.push({
                id: 2,
                x: this.canvas.width - this.config.gridSize * 3,
                y: this.canvas.height - this.config.gridSize * 3,
                width: this.config.gridSize * 0.8,
                height: this.config.gridSize * 0.8,
                health: 200, // 增加初始生命值
                speed: this.config.playerSpeed,
                bombRange: this.config.bombRange,
                bombCount: this.config.bombCount,
                bombsPlaced: 0,
                color: '#39ff14',
                keys: {
                    up: 'KeyW',
                    down: 'KeyS',
                    left: 'KeyA',
                    right: 'KeyD',
                    bomb: 'KeyE',
                    item1: 'KeyU',
                    item2: 'KeyI',
                    item3: 'KeyO'
                },
                inventory: [],
                invulnerable: false, // 无敌状态
                invulnerableTime: 0 // 无敌剩余时间
            });
        }
    }
    
    // 生成敌人
    spawnEnemies() {
        // 根据难度和关卡确定敌人数量
        const baseEnemies = this.difficulty === 'easy' ? 5 : this.difficulty === 'medium' ? 7 : 10;
        const enemyCount = baseEnemies + Math.floor((this.level - 1) * 2);
        
        // 敌人类型和属性
        const enemyTypes = [
            { type: 'virus', health: 30, speed: this.config.enemySpeed, color: '#ff3333', value: 100 },
            { type: 'bacteria', health: 50, speed: this.config.enemySpeed * 0.8, color: '#ff9900', value: 150 },
            { type: 'fungus', health: 40, speed: this.config.enemySpeed * 0.9, color: '#9933ff', value: 120 }
        ];
        
        let enemiesSpawned = 0;
        
        // 尝试在地图上随机位置生成敌人
        while (enemiesSpawned < enemyCount) {
            const x = Math.floor(Math.random() * (this.mapWidth - 4)) + 2;
            const y = Math.floor(Math.random() * (this.mapHeight - 4)) + 2;
            
            // 确保生成位置没有墙且离玩家出生点有一定距离
            if (this.map[y][x] === 0 && 
                !(x >= 1 && x <= 5 && y >= 1 && y <= 5) &&
                !(x >= this.mapWidth - 6 && x <= this.mapWidth - 2 && y >= this.mapHeight - 6 && y <= this.mapHeight - 2)) {
                
                // 随机选择敌人类型
                const enemyType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
                
                // 创建敌人
                this.enemies.push({
                    id: enemiesSpawned + 1,
                    x: x * this.config.gridSize,
                    y: y * this.config.gridSize,
                    width: this.config.gridSize * 0.7,
                    height: this.config.gridSize * 0.7,
                    health: enemyType.health,
                    maxHealth: enemyType.health,
                    speed: enemyType.speed,
                    type: enemyType.type,
                    color: enemyType.color,
                    value: enemyType.value,
                    direction: Math.floor(Math.random() * 4), // 0: up, 1: right, 2: down, 3: left
                    changeDirectionTimer: 0,
                    changeDirectionInterval: Math.random() * 2000 + 1000 // 随机改变方向的时间间隔
                });
                
                enemiesSpawned++;
            }
        }
    }
    
    // 开始游戏循环
    startGameLoop() {
        this.isRunning = true;
        this.lastTime = performance.now();
        
        const gameLoop = (currentTime) => {
            if (!this.isRunning) return;
            
            // 计算时间差
            const deltaTime = currentTime - this.lastTime;
            this.lastTime = currentTime;
            
            if (!this.isPaused) {
                // 更新游戏状态
                this.update(deltaTime);
                
                // 检查游戏结束条件
                this.checkGameConditions();
            }
            
            // 渲染游戏画面
            this.render();
            
            // 继续游戏循环
            requestAnimationFrame(gameLoop);
        };
        
        // 开始游戏循环
        requestAnimationFrame(gameLoop);
    }
    
    // 更新游戏状态
    update(deltaTime) {
        // 更新玩家
        this.updatePlayers(deltaTime);
        
        // 更新敌人
        this.updateEnemies(deltaTime);
        
        // 更新炸弹
        this.updateBombs(deltaTime);
        
        // 更新爆炸效果
        this.updateExplosions(deltaTime);
        
        // 检测碰撞
        this.checkCollisions();
        
        // 更新游戏状态显示
        this.updateStatus();
    }
    
    // 更新玩家
    updatePlayers(deltaTime) {
        this.players.forEach(player => {
            // 处理玩家移动
            this.handlePlayerMovement(player, deltaTime);
            
            // 处理炸弹放置
            this.handleBombPlacement(player);
            
            // 处理道具使用
            this.handleItemUsage(player);
            
            // 更新无敌状态
            if (player.invulnerable) {
                player.invulnerableTime -= deltaTime;
                if (player.invulnerableTime <= 0) {
                    player.invulnerable = false;
                    player.invulnerableTime = 0;
                }
            }
        });
    }
    
    // 处理玩家移动
    handlePlayerMovement(player, deltaTime) {
        let moveX = 0;
        let moveY = 0;
        
        // 根据按键状态计算移动方向
        if (this.keys[player.keys.up]) {
            moveY = -1;
        } else if (this.keys[player.keys.down]) {
            moveY = 1;
        }
        
        if (this.keys[player.keys.left]) {
            moveX = -1;
        } else if (this.keys[player.keys.right]) {
            moveX = 1;
        }
        
        // 归一化移动向量
        const magnitude = Math.sqrt(moveX * moveX + moveY * moveY);
        if (magnitude > 0) {
            moveX /= magnitude;
            moveY /= magnitude;
        }
        
        // 计算新位置
        const newX = player.x + moveX * player.speed * (deltaTime / 16);
        const newY = player.y + moveY * player.speed * (deltaTime / 16);
        
        // 碰撞检测
        if (this.isPositionValid(newX, player.y, player)) {
            player.x = newX;
        }
        
        if (this.isPositionValid(player.x, newY, player)) {
            player.y = newY;
        }
    }
    
    // 检查位置是否有效
    isPositionValid(x, y, entity) {
        // 计算实体的边界
        const left = x;
        const right = x + entity.width;
        const top = y;
        const bottom = y + entity.height;
        
        // 检查边界墙
        if (left < 0 || right > this.canvas.width || top < 0 || bottom > this.canvas.height) {
            return false;
        }
        
        // 检查地图上的墙
        const gridLeft = Math.floor(left / this.config.gridSize);
        const gridRight = Math.floor((right - 1) / this.config.gridSize);
        const gridTop = Math.floor(top / this.config.gridSize);
        const gridBottom = Math.floor((bottom - 1) / this.config.gridSize);
        
        for (let gy = gridTop; gy <= gridBottom; gy++) {
            for (let gx = gridLeft; gx <= gridRight; gx++) {
                if (this.map[gy][gx] === 1 || this.map[gy][gx] === 2) {
                    return false;
                }
            }
        }
        
        // 检查与炸弹的碰撞 - 允许玩家穿过自己放置的炸弹
        if (entity.id) { // 如果是玩家或敌人
            for (const bomb of this.bombs) {
                // 玩家可以穿过自己放置的炸弹
                if (entity.id === bomb.owner) continue;
                
                if (this.checkCollision(entity, bomb)) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    // 处理炸弹放置
    handleBombPlacement(player) {
        // 检查是否按下炸弹键且可以放置炸弹
        if (this.keys[player.keys.bomb] && player.keys.bombPressed !== true && 
            player.bombsPlaced < player.bombCount) {
            
            // 计算炸弹位置（对齐到网格）
            const gridX = Math.floor(player.x / this.config.gridSize) * this.config.gridSize;
            const gridY = Math.floor(player.y / this.config.gridSize) * this.config.gridSize;
            
            // 创建炸弹
            this.bombs.push({
                id: Date.now(),
                x: gridX,
                y: gridY,
                width: this.config.gridSize,
                height: this.config.gridSize,
                range: player.bombRange,
                timer: this.config.bombTimer,
                owner: player.id,
                placedTime: performance.now()
            });
            
            // 更新玩家放置的炸弹数量
            player.bombsPlaced++;
            
            // 标记炸弹键已按下
            player.keys.bombPressed = true;
            
            // 放置炸弹后给玩家1秒无敌状态
            player.invulnerable = true;
            player.invulnerableTime = 1000; // 1000毫秒
            this.showMessage('短暂无敌！', player.color);
        }
        // 移除else if条件，避免在移动的同时释放按键导致的冲突
    }
    
    // 处理道具使用
    handleItemUsage(player) {
        // 检查道具使用按键
        for (let i = 0; i < 3; i++) {
            const itemKey = i === 0 ? player.keys.item1 : i === 1 ? player.keys.item2 : player.keys.item3;
            
            if (this.keys[itemKey] && player.inventory[i]) {
                // 使用道具
                this.useItem(player, i);
                
                // 标记按键已处理
                this.keys[itemKey] = false;
            }
        }
    }
    
    // 使用道具
    useItem(player, slotIndex) {
        const item = player.inventory[slotIndex];
        
        // 根据道具类型应用效果
        switch (item.type) {
            case 'health':
                player.health = Math.min(100, player.health + 30);
                this.showMessage('+30 生命值！', player.color);
                break;
            case 'speed':
                player.speed = Math.min(6, player.speed + 1);
                this.showMessage('速度提升！', player.color);
                break;
            case 'bombRange':
                player.bombRange = Math.min(5, player.bombRange + 1);
                this.showMessage('炸弹范围扩大！', player.color);
                break;
            case 'bombCount':
                player.bombCount = Math.min(this.config.maxBombs, player.bombCount + 1);
                this.showMessage('炸弹数量+1！', player.color);
                break;
            case 'mitochondria': // 线粒体 - 特殊炸弹道具
                this.showMessage('线粒体炸弹激活！', '#ffcc00');
                // 放置一个特殊炸弹
                const gridX = Math.floor(player.x / this.config.gridSize) * this.config.gridSize;
                const gridY = Math.floor(player.y / this.config.gridSize) * this.config.gridSize;
                
                this.bombs.push({
                    id: Date.now() + 1,
                    x: gridX,
                    y: gridY,
                    width: this.config.gridSize,
                    height: this.config.gridSize,
                    range: 5, // 超大范围
                    timer: 2000, // 更快爆炸
                    owner: player.id,
                    placedTime: performance.now(),
                    type: 'special'
                });
                break;
            case 'ribosome': // 核糖体 - 临时加速
                player.speed *= 1.5;
                this.showMessage('核糖体激活！速度提升50%！', '#33ccff');
                
                // 3秒后恢复正常速度
                setTimeout(() => {
                    player.speed /= 1.5;
                    this.showMessage('核糖体效果消失', '#33ccff');
                }, 3000);
                break;
            case 'cellMembrane': // 细胞膜 - 临时护盾
                player.shield = true;
                this.showMessage('细胞膜护盾激活！', '#39ff14');
                
                // 5秒后护盾消失
                setTimeout(() => {
                    player.shield = false;
                    this.showMessage('细胞膜护盾消失', '#39ff14');
                }, 5000);
                break;
        }
        
        // 从道具栏移除道具
        player.inventory.splice(slotIndex, 1);
        
        // 更新道具栏UI
        this.updateInventoryUI();
    }
    
    // 更新敌人
    updateEnemies(deltaTime) {
        this.enemies.forEach(enemy => {
            // 更新改变方向计时器
            enemy.changeDirectionTimer += deltaTime;
            
            // 随机改变方向
            if (enemy.changeDirectionTimer >= enemy.changeDirectionInterval) {
                enemy.direction = Math.floor(Math.random() * 4);
                enemy.changeDirectionTimer = 0;
                enemy.changeDirectionInterval = Math.random() * 2000 + 1000;
            }
            
            // 计算移动方向
            let moveX = 0;
            let moveY = 0;
            
            switch (enemy.direction) {
                case 0: // 上
                    moveY = -1;
                    break;
                case 1: // 右
                    moveX = 1;
                    break;
                case 2: // 下
                    moveY = 1;
                    break;
                case 3: // 左
                    moveX = -1;
                    break;
            }
            
            // 计算新位置
            const newX = enemy.x + moveX * enemy.speed * (deltaTime / 16);
            const newY = enemy.y + moveY * enemy.speed * (deltaTime / 16);
            
            // 碰撞检测
            if (this.isPositionValid(newX, enemy.y, enemy)) {
                enemy.x = newX;
            } else {
                // 如果不能移动，改变方向
                enemy.direction = Math.floor(Math.random() * 4);
            }
            
            if (this.isPositionValid(enemy.x, newY, enemy)) {
                enemy.y = newY;
            } else {
                // 如果不能移动，改变方向
                enemy.direction = Math.floor(Math.random() * 4);
            }
        });
    }
    
    // 更新炸弹
    updateBombs(deltaTime) {
        const currentTime = performance.now();
        
        // 遍历炸弹并更新计时器
        for (let i = this.bombs.length - 1; i >= 0; i--) {
            const bomb = this.bombs[i];
            
            // 检查是否到爆炸时间
            if (currentTime - bomb.placedTime >= bomb.timer) {
                // 触发爆炸
                this.createExplosion(bomb);
                
                // 从玩家放置的炸弹计数中减去
                this.players.forEach(player => {
                    if (player.id === bomb.owner && player.bombsPlaced > 0) {
                        player.bombsPlaced--;
                    }
                });
                
                // 移除炸弹
                this.bombs.splice(i, 1);
            }
        }
    }
    
    // 创建爆炸
    createExplosion(bomb) {
        // 记录爆炸区域
        const explosionAreas = [];
        
        // 中心爆炸
        explosionAreas.push({
            x: bomb.x,
            y: bomb.y,
            width: this.config.gridSize,
            height: this.config.gridSize
        });
        
        // 向上爆炸
        for (let i = 1; i <= bomb.range; i++) {
            const x = bomb.x;
            const y = bomb.y - i * this.config.gridSize;
            const gridY = Math.floor(y / this.config.gridSize);
            const gridX = Math.floor(x / this.config.gridSize);
            
            // 检查是否超出地图边界
            if (gridY < 0) break;
            
            // 检查是否遇到不可破坏的墙
            if (this.map[gridY][gridX] === 1) break;
            
            explosionAreas.push({
                x: x,
                y: y,
                width: this.config.gridSize,
                height: this.config.gridSize
            });
            
            // 如果是可破坏的墙，停止继续爆炸
            if (this.map[gridY][gridX] === 2) {
                // 破坏墙
                this.map[gridY][gridX] = 0;
                
                // 有概率生成道具
                this.trySpawnPowerUp(x, y);
                break;
            }
        }
        
        // 向下爆炸
        for (let i = 1; i <= bomb.range; i++) {
            const x = bomb.x;
            const y = bomb.y + i * this.config.gridSize;
            const gridY = Math.floor(y / this.config.gridSize);
            const gridX = Math.floor(x / this.config.gridSize);
            
            // 检查是否超出地图边界
            if (gridY >= this.mapHeight) break;
            
            // 检查是否遇到不可破坏的墙
            if (this.map[gridY][gridX] === 1) break;
            
            explosionAreas.push({
                x: x,
                y: y,
                width: this.config.gridSize,
                height: this.config.gridSize
            });
            
            // 如果是可破坏的墙，停止继续爆炸
            if (this.map[gridY][gridX] === 2) {
                // 破坏墙
                this.map[gridY][gridX] = 0;
                
                // 有概率生成道具
                this.trySpawnPowerUp(x, y);
                break;
            }
        }
        
        // 向左爆炸
        for (let i = 1; i <= bomb.range; i++) {
            const x = bomb.x - i * this.config.gridSize;
            const y = bomb.y;
            const gridY = Math.floor(y / this.config.gridSize);
            const gridX = Math.floor(x / this.config.gridSize);
            
            // 检查是否超出地图边界
            if (gridX < 0) break;
            
            // 检查是否遇到不可破坏的墙
            if (this.map[gridY][gridX] === 1) break;
            
            explosionAreas.push({
                x: x,
                y: y,
                width: this.config.gridSize,
                height: this.config.gridSize
            });
            
            // 如果是可破坏的墙，停止继续爆炸
            if (this.map[gridY][gridX] === 2) {
                // 破坏墙
                this.map[gridY][gridX] = 0;
                
                // 有概率生成道具
                this.trySpawnPowerUp(x, y);
                break;
            }
        }
        
        // 向右爆炸
        for (let i = 1; i <= bomb.range; i++) {
            const x = bomb.x + i * this.config.gridSize;
            const y = bomb.y;
            const gridY = Math.floor(y / this.config.gridSize);
            const gridX = Math.floor(x / this.config.gridSize);
            
            // 检查是否超出地图边界
            if (gridX >= this.mapWidth) break;
            
            // 检查是否遇到不可破坏的墙
            if (this.map[gridY][gridX] === 1) break;
            
            explosionAreas.push({
                x: x,
                y: y,
                width: this.config.gridSize,
                height: this.config.gridSize
            });
            
            // 如果是可破坏的墙，停止继续爆炸
            if (this.map[gridY][gridX] === 2) {
                // 破坏墙
                this.map[gridY][gridX] = 0;
                
                // 有概率生成道具
                this.trySpawnPowerUp(x, y);
                break;
            }
        }
        
        // 创建爆炸效果
        for (const area of explosionAreas) {
            this.explosions.push({
                x: area.x,
                y: area.y,
                width: area.width,
                height: area.height,
                timer: this.config.explosionDuration,
                createdTime: performance.now(),
                owner: bomb.owner // 记录爆炸的所有者
            });
        }
    }
    
    // 尝试生成道具
    trySpawnPowerUp(x, y) {
        if (Math.random() < this.config.powerUpChance) {
            // 道具类型和属性
            const powerUpTypes = [
                { type: 'health', name: '生命恢复', icon: '❤️', color: '#39ff14' },
                { type: 'speed', name: '速度提升', icon: '⚡', color: '#33ccff' },
                { type: 'bombRange', name: '炸弹范围', icon: '📏', color: '#ff9900' },
                { type: 'bombCount', name: '炸弹数量', icon: '💣', color: '#ff6600' },
                { type: 'mitochondria', name: '线粒体炸弹', icon: '🔋', color: '#ffcc00' },
                { type: 'ribosome', name: '核糖体加速', icon: '🧬', color: '#33ccff' },
                { type: 'cellMembrane', name: '细胞膜护盾', icon: '🛡️', color: '#39ff14' }
            ];
            
            // 随机选择道具类型
            const powerUpType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
            
            // 创建道具
            this.powerUps.push({
                id: Date.now(),
                x: x,
                y: y,
                width: this.config.gridSize * 0.8,
                height: this.config.gridSize * 0.8,
                type: powerUpType.type,
                name: powerUpType.name,
                icon: powerUpType.icon,
                color: powerUpType.color
            });
        }
    }
    
    // 更新爆炸效果
    updateExplosions(deltaTime) {
        const currentTime = performance.now();
        
        // 遍历爆炸效果并更新计时器
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const explosion = this.explosions[i];
            
            // 检查是否到消失时间
            if (currentTime - explosion.createdTime >= explosion.timer) {
                // 移除爆炸效果
                this.explosions.splice(i, 1);
            }
        }
    }
    
    // 检查碰撞
    checkCollisions() {
        // 检查玩家与爆炸的碰撞
        this.players.forEach(player => {
            for (const explosion of this.explosions) {
                // 调试日志：打印爆炸的owner属性和玩家ID
                // console.log(`爆炸owner: ${explosion.owner}, 玩家ID: ${player.id}`);
                
                // 玩家不会被自己放置的炸弹伤害
                if (explosion.owner === player.id) {
                    // console.log(`玩家 ${player.id} 不会被自己的炸弹伤害`);
                    continue;
                }
                
                // 如果玩家处于无敌状态，不受到伤害
                if (player.invulnerable) {
                    continue;
                }
                
                if (this.checkCollision(player, explosion)) {
                    // 玩家受到伤害
                    if (!player.shield) { // 如果没有护盾
                        player.health -= 20;
                        this.showMessage('-20 生命值！', '#ff3333');
                        // console.log(`玩家 ${player.id} 受到爆炸伤害，当前生命值: ${player.health}`);
                    } else {
                        this.showMessage('护盾吸收伤害！', '#39ff14');
                    }
                }
            }
        });
        
        // 检查敌人与爆炸的碰撞
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            let enemyHit = false;
            
            for (const explosion of this.explosions) {
                if (this.checkCollision(enemy, explosion)) {
                    // 敌人受到伤害
                    enemy.health -= 25;
                    enemyHit = true;
                    
                    // 如果敌人生命值为0，消灭敌人
                    if (enemy.health <= 0) {
                        // 增加分数
                        this.score += enemy.value;
                        this.enemiesKilled++;
                        
                        // 显示得分信息
                        this.showMessage(`+${enemy.value} 分！`, '#ffcc00');
                        
                        // 移除敌人
                        this.enemies.splice(i, 1);
                        break;
                    }
                }
            }
        }
        
        // 检查玩家与道具的碰撞
        this.players.forEach(player => {
            for (let i = this.powerUps.length - 1; i >= 0; i--) {
                const powerUp = this.powerUps[i];
                
                if (this.checkCollision(player, powerUp)) {
                    // 拾取道具
                    if (player.inventory.length < 3) {
                        player.inventory.push(powerUp);
                        this.itemsCollected++;
                        
                        // 显示拾取信息
                        this.showMessage(`获得 ${powerUp.name}！`, powerUp.color);
                        
                        // 更新道具栏UI
                        this.updateInventoryUI();
                    } else {
                        // 道具栏已满
                        this.showMessage('道具栏已满！', '#ff9900');
                    }
                    
                    // 移除道具
                    this.powerUps.splice(i, 1);
                }
            }
        });
        
        // 检查玩家与敌人的碰撞
        this.players.forEach(player => {
            for (const enemy of this.enemies) {
                if (this.checkCollision(player, enemy)) {
                    // 玩家受到伤害
                    if (!player.shield) { // 如果没有护盾
                        player.health -= 10;
                        this.showMessage('-10 生命值！', '#ff3333');
                    } else {
                        this.showMessage('护盾吸收伤害！', '#39ff14');
                    }
                }
            }
        });
        
        // 检查对战模式中玩家之间的碰撞
        if (this.gameMode === 'versus' && this.players.length >= 2) {
            if (this.checkCollision(this.players[0], this.players[1])) {
                // 简单处理：玩家互相造成伤害
                if (!this.players[0].shield) {
                    this.players[0].health -= 5;
                    this.showMessage('玩家2攻击了你！', '#ff3333');
                }
                if (!this.players[1].shield) {
                    this.players[1].health -= 5;
                    this.showMessage('你攻击了玩家1！', '#39ff14');
                }
            }
        }
    }
    
    // 检查两个实体是否碰撞
    checkCollision(entity1, entity2) {
        return entity1.x < entity2.x + entity2.width &&
               entity1.x + entity1.width > entity2.x &&
               entity1.y < entity2.y + entity2.height &&
               entity1.y + entity1.height > entity2.y;
    }
    
    // 更新游戏状态显示
    updateStatus() {
        // 更新玩家生命值
        if (this.players.length > 0) {
            this.statusElements.player1Health.style.width = `${this.players[0].health}%`;
            this.statusElements.player1HealthValue.textContent = Math.max(0, this.players[0].health);
        }
        
        if (this.players.length > 1) {
            this.statusElements.player2Health.style.width = `${this.players[1].health}%`;
            this.statusElements.player2HealthValue.textContent = Math.max(0, this.players[1].health);
        }
        
        // 更新分数、关卡和剩余敌人
        this.statusElements.score.textContent = this.score;
        this.statusElements.level.textContent = this.level;
        this.statusElements.enemiesLeft.textContent = this.enemies.length;
    }
    
    // 更新道具栏UI
    updateInventoryUI() {
        // 假设只更新第一个玩家的道具栏
        if (this.players.length === 0) return;
        
        const player = this.players[0];
        
        // 清空道具栏
        this.inventorySlots.forEach(slot => {
            slot.className = 'slot empty';
            slot.querySelector('.slot-icon').textContent = '💠';
            slot.querySelector('.slot-name').textContent = '空';
        });
        
        // 填充道具栏
        for (let i = 0; i < player.inventory.length; i++) {
            const item = player.inventory[i];
            const slot = this.inventorySlots[i];
            
            slot.className = 'slot';
            slot.querySelector('.slot-icon').textContent = item.icon;
            slot.querySelector('.slot-name').textContent = item.name;
        }
    }
    
    // 显示消息
    showMessage(message, color) {
        this.messageDisplay.textContent = message;
        this.messageDisplay.style.color = color;
        
        // 2秒后清除消息
        setTimeout(() => {
            if (this.messageDisplay.textContent === message) {
                this.messageDisplay.textContent = '';
            }
        }, 2000);
    }
    
    // 检查游戏条件
    checkGameConditions() {
        // 检查所有玩家是否死亡
        let allPlayersDead = true;
        
        for (const player of this.players) {
            if (player.health > 0) {
                allPlayersDead = false;
                break;
            }
        }
        
        if (allPlayersDead) {
            // 游戏结束
            this.gameOver(false);
            return;
        }
        
        // 检查是否消灭了所有敌人
        if (this.enemies.length === 0) {
            // 关卡完成
            this.levelComplete();
        }
    }
    
    // 关卡完成
    levelComplete() {
        this.isRunning = false;
        
        // 计算关卡奖励
        const levelReward = 100 * this.level;
        this.score += levelReward;
        
        // 更新统计信息
        this.statsElements.levelScore.textContent = this.score;
        this.statsElements.levelReward.textContent = levelReward;
        this.statsElements.remainingHealth.textContent = Math.max(...this.players.map(p => p.health));
        
        // 显示关卡完成界面
        this.showScreen('levelComplete');
    }
    
    // 下一关
    nextLevel() {
        this.level++;
        
        // 清空游戏实体（保留玩家）
        this.enemies = [];
        this.bombs = [];
        this.explosions = [];
        this.powerUps = [];
        
        // 生成新地图和敌人
        this.generateMap();
        this.spawnEnemies();
        
        // 恢复玩家状态
        this.players.forEach(player => {
            // 小幅度恢复生命值
            player.health = Math.min(100, player.health + 20);
            player.bombsPlaced = 0;
        });
        
        // 显示游戏界面
        this.showScreen('game');
        this.isRunning = true;
        
        // 根据关卡调整难度
        this.adjustDifficultyForLevel();
        
        // 显示关卡开始消息
        this.showMessage(`第 ${this.level} 关！`, '#ffcc00');
    }
    
    // 根据关卡调整难度
    adjustDifficultyForLevel() {
        // 每3关增加敌人速度
        if (this.level % 3 === 0) {
            this.config.enemySpeed += 0.2;
        }
        
        // 每5关增加道具掉落难度
        if (this.level % 5 === 0) {
            this.config.powerUpChance = Math.max(0.2, this.config.powerUpChance - 0.05);
        }
    }
    
    // 游戏结束
    gameOver(isVictory) {
        this.isRunning = false;
        
        // 更新统计信息
        this.statsElements.finalScore.textContent = this.score;
        this.statsElements.finalLevel.textContent = this.level;
        this.statsElements.virusesKilled.textContent = this.enemiesKilled;
        this.statsElements.itemsCollected.textContent = this.itemsCollected;
        
        // 更新游戏结束标题
        if (isVictory) {
            this.statsElements.gameOverTitle.textContent = '游戏胜利！';
            this.statsElements.gameOverTitle.className = 'menu-title victory-animation';
        } else {
            this.statsElements.gameOverTitle.textContent = '游戏结束';
            this.statsElements.gameOverTitle.className = 'menu-title defeat-animation';
        }
        
        // 显示游戏结束界面
        this.showScreen('gameOver');
    }
    
    // 暂停/继续游戏
    togglePause() {
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this.showScreen('pause');
        } else {
            this.showScreen('game');
            this.lastTime = performance.now(); // 重置最后时间，避免暂停期间的时间累积
        }
    }
    
    // 完全重置游戏
    resetGame() {
        this.resetGameState();
        this.showScreen('start');
    }
    
    // 处理键盘按下事件
    handleKeyDown(e) {
        this.keys[e.code] = true;
        
        // ESC键暂停游戏
        if (e.code === 'Escape' && this.currentScreen === 'game') {
            this.togglePause();
        }
    }
    
    // 处理键盘释放事件
    handleKeyUp(e) {
        this.keys[e.code] = false;
        
        // 当释放炸弹键时，重置所有玩家的炸弹键按下状态
        this.players.forEach(player => {
            if (e.code === player.keys.bomb) {
                player.keys.bombPressed = false;
            }
        });
    }
    
    // 渲染游戏画面
    render() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制背景
        this.renderBackground();
        
        // 绘制地图
        this.renderMap();
        
        // 绘制道具
        this.renderPowerUps();
        
        // 绘制炸弹
        this.renderBombs();
        
        // 绘制爆炸效果
        this.renderExplosions();
        
        // 绘制敌人
        this.renderEnemies();
        
        // 绘制玩家
        this.renderPlayers();
    }
    
    // 绘制背景
    renderBackground() {
        this.ctx.fillStyle = '#1e3c72';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.canvas.width; x += this.config.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.canvas.height; y += this.config.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }
    
    // 绘制地图
    renderMap() {
        for (let y = 0; y < this.mapHeight; y++) {
            for (let x = 0; x < this.mapWidth; x++) {
                const cellType = this.map[y][x];
                
                if (cellType === 1) { // 不可破坏的墙
                    this.ctx.fillStyle = '#666699';
                    this.ctx.fillRect(x * this.config.gridSize, y * this.config.gridSize, this.config.gridSize, this.config.gridSize);
                    
                    // 绘制边框
                    this.ctx.strokeStyle = '#333366';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeRect(x * this.config.gridSize, y * this.config.gridSize, this.config.gridSize, this.config.gridSize);
                } else if (cellType === 2) { // 可破坏的墙
                    this.ctx.fillStyle = '#996633';
                    this.ctx.fillRect(x * this.config.gridSize, y * this.config.gridSize, this.config.gridSize, this.config.gridSize);
                    
                    // 绘制边框
                    this.ctx.strokeStyle = '#663300';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeRect(x * this.config.gridSize, y * this.config.gridSize, this.config.gridSize, this.config.gridSize);
                }
            }
        }
    }
    
    // 绘制道具
    renderPowerUps() {
        this.powerUps.forEach(powerUp => {
            // 绘制道具背景
            this.ctx.fillStyle = powerUp.color;
            this.ctx.beginPath();
            this.ctx.arc(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, powerUp.width / 2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 绘制道具边框
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, powerUp.width / 2, 0, Math.PI * 2);
            this.ctx.stroke();
            
            // 绘制道具图标（使用简单的几何形状代替字体图标）
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            
            // 根据道具类型绘制不同的图标
            switch (powerUp.type) {
                case 'health':
                    this.ctx.fillText('+', powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2 + 3);
                    break;
                case 'speed':
                    this.ctx.fillText('⚡', powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2 + 3);
                    break;
                case 'bombRange':
                    this.ctx.fillText('📏', powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2 + 3);
                    break;
                case 'bombCount':
                    this.ctx.fillText('💣', powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2 + 3);
                    break;
                case 'mitochondria':
                    this.ctx.fillText('🔋', powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2 + 3);
                    break;
                case 'ribosome':
                    this.ctx.fillText('🧬', powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2 + 3);
                    break;
                case 'cellMembrane':
                    this.ctx.fillText('🛡️', powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2 + 3);
                    break;
            }
        });
    }
    
    // 绘制炸弹
    renderBombs() {
        this.bombs.forEach(bomb => {
            // 绘制炸弹主体
            this.ctx.fillStyle = '#ffcc00';
            this.ctx.beginPath();
            this.ctx.arc(bomb.x + bomb.width / 2, bomb.y + bomb.height / 2, bomb.width / 2 * 0.8, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 绘制炸弹边框
            this.ctx.strokeStyle = '#cc9900';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(bomb.x + bomb.width / 2, bomb.y + bomb.height / 2, bomb.width / 2 * 0.8, 0, Math.PI * 2);
            this.ctx.stroke();
            
            // 绘制炸弹引线
            this.ctx.strokeStyle = '#663300';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.moveTo(bomb.x + bomb.width / 2, bomb.y + bomb.height / 2 - bomb.width / 2 * 0.8);
            this.ctx.lineTo(bomb.x + bomb.width / 2 + 5, bomb.y + bomb.height / 2 - bomb.width / 2 * 0.8 - 10);
            this.ctx.stroke();
            
            // 绘制炸弹倒计时指示器
            const remainingTime = Math.max(0, (bomb.timer - (performance.now() - bomb.placedTime)) / 1000);
            const blinkRate = 2; // 每秒闪烁次数
            
            if (Math.floor(remainingTime * blinkRate) % 2 === 0) {
                this.ctx.fillStyle = '#ff3333';
                this.ctx.beginPath();
                this.ctx.arc(bomb.x + bomb.width / 2 + 5, bomb.y + bomb.height / 2 - bomb.width / 2 * 0.8 - 15, 3, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            // 如果是特殊炸弹，绘制特殊标记
            if (bomb.type === 'special') {
                this.ctx.strokeStyle = '#ff6600';
                this.ctx.lineWidth = 3;
                this.ctx.setLineDash([5, 3]);
                this.ctx.beginPath();
                this.ctx.arc(bomb.x + bomb.width / 2, bomb.y + bomb.height / 2, bomb.width / 2 * 1.2, 0, Math.PI * 2);
                this.ctx.stroke();
                this.ctx.setLineDash([]);
            }
        });
    }
    
    // 绘制爆炸效果
    renderExplosions() {
        this.explosions.forEach(explosion => {
            // 计算爆炸的生命周期比例
            const lifeRatio = (performance.now() - explosion.createdTime) / explosion.timer;
            
            // 绘制爆炸的中心
            this.ctx.fillStyle = `rgba(255, 102, 0, ${1 - lifeRatio})`;
            this.ctx.beginPath();
            this.ctx.arc(explosion.x + explosion.width / 2, explosion.y + explosion.height / 2, explosion.width / 2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 绘制爆炸的外圈
            this.ctx.fillStyle = `rgba(255, 165, 0, ${0.7 - lifeRatio * 0.7})`;
            this.ctx.beginPath();
            this.ctx.arc(explosion.x + explosion.width / 2, explosion.y + explosion.height / 2, explosion.width / 2 * 1.2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 绘制爆炸的光芒
            this.ctx.fillStyle = `rgba(255, 255, 0, ${0.5 - lifeRatio * 0.5})`;
            this.ctx.beginPath();
            this.ctx.arc(explosion.x + explosion.width / 2, explosion.y + explosion.height / 2, explosion.width / 2 * 1.5, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }
    
    // 绘制敌人
    renderEnemies() {
        this.enemies.forEach(enemy => {
            // 绘制敌人主体
            this.ctx.fillStyle = enemy.color;
            this.ctx.beginPath();
            this.ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 绘制敌人边框
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
            this.ctx.stroke();
            
            // 根据敌人类型绘制不同的特征
            switch (enemy.type) {
                case 'virus':
                    // 绘制病毒的突起
                    this.ctx.strokeStyle = enemy.color;
                    this.ctx.lineWidth = 3;
                    
                    for (let i = 0; i < 8; i++) {
                        const angle = (i * Math.PI) / 4;
                        const startX = enemy.x + enemy.width / 2 + Math.cos(angle) * enemy.width / 2;
                        const startY = enemy.y + enemy.height / 2 + Math.sin(angle) * enemy.width / 2;
                        const endX = startX + Math.cos(angle) * enemy.width / 4;
                        const endY = startY + Math.sin(angle) * enemy.width / 4;
                        
                        this.ctx.beginPath();
                        this.ctx.moveTo(startX, startY);
                        this.ctx.lineTo(endX, endY);
                        this.ctx.stroke();
                    }
                    break;
                case 'bacteria':
                    // 绘制细菌的鞭毛
                    this.ctx.strokeStyle = enemy.color;
                    this.ctx.lineWidth = 2;
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(enemy.x + enemy.width / 2 + enemy.width / 2, enemy.y + enemy.height / 2);
                    this.ctx.bezierCurveTo(
                        enemy.x + enemy.width / 2 + enemy.width, enemy.y + enemy.height / 2 - enemy.height / 3,
                        enemy.x + enemy.width / 2 + enemy.width * 1.2, enemy.y + enemy.height / 2 + enemy.height / 3,
                        enemy.x + enemy.width / 2 + enemy.width * 1.5, enemy.y + enemy.height / 2
                    );
                    this.ctx.stroke();
                    break;
                case 'fungus':
                    // 绘制真菌的菌丝
                    this.ctx.strokeStyle = enemy.color;
                    this.ctx.lineWidth = 2;
                    
                    for (let i = 0; i < 3; i++) {
                        const offsetY = (i - 1) * enemy.height / 4;
                        
                        this.ctx.beginPath();
                        this.ctx.moveTo(enemy.x + enemy.width / 2 - enemy.width / 2, enemy.y + enemy.height / 2 + offsetY);
                        this.ctx.bezierCurveTo(
                            enemy.x + enemy.width / 2 - enemy.width * 0.7, enemy.y + enemy.height / 2 + offsetY - enemy.height / 5,
                            enemy.x + enemy.width / 2 - enemy.width, enemy.y + enemy.height / 2 + offsetY + enemy.height / 5,
                            enemy.x + enemy.width / 2 - enemy.width * 1.2, enemy.y + enemy.height / 2 + offsetY
                        );
                        this.ctx.stroke();
                    }
                    break;
            }
            
            // 绘制敌人生命值条
            const healthBarWidth = enemy.width * 0.8;
            const healthBarHeight = 4;
            const healthBarX = enemy.x + (enemy.width - healthBarWidth) / 2;
            const healthBarY = enemy.y - 10;
            
            // 背景
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);
            
            // 生命值
            const healthRatio = enemy.health / enemy.maxHealth;
            this.ctx.fillStyle = healthRatio > 0.5 ? '#39ff14' : healthRatio > 0.2 ? '#ffcc00' : '#ff3333';
            this.ctx.fillRect(healthBarX, healthBarY, healthBarWidth * healthRatio, healthBarHeight);
        });
    }
    
    // 绘制玩家
    renderPlayers() {
        this.players.forEach(player => {
            // 如果玩家处于无敌状态，添加无敌效果
            if (player.invulnerable) {
                // 绘制无敌状态的发光效果
                this.ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
                this.ctx.beginPath();
                this.ctx.arc(player.x + player.width / 2, player.y + player.height / 2, player.width / 2 * 1.5, 0, Math.PI * 2);
                this.ctx.fill();
                
                // 闪烁效果：每100毫秒切换一次透明度
                const blinkRate = 100; // 闪烁频率
                const isVisible = Math.floor(Date.now() / blinkRate) % 2 === 0;
                
                if (isVisible) {
                    // 绘制玩家主体
                    this.ctx.fillStyle = player.color;
                    this.ctx.beginPath();
                    this.ctx.arc(player.x + player.width / 2, player.y + player.height / 2, player.width / 2, 0, Math.PI * 2);
                    this.ctx.fill();
                    
                    // 绘制玩家边框
                    this.ctx.strokeStyle = '#ffff00';
                    this.ctx.lineWidth = 3;
                    this.ctx.beginPath();
                    this.ctx.arc(player.x + player.width / 2, player.y + player.height / 2, player.width / 2, 0, Math.PI * 2);
                    this.ctx.stroke();
                }
            } else {
                // 如果有护盾，绘制护盾效果
                if (player.shield) {
                    this.ctx.fillStyle = 'rgba(57, 255, 20, 0.3)';
                    this.ctx.beginPath();
                    this.ctx.arc(player.x + player.width / 2, player.y + player.height / 2, player.width / 2 * 1.3, 0, Math.PI * 2);
                    this.ctx.fill();
                    
                    this.ctx.strokeStyle = '#39ff14';
                    this.ctx.lineWidth = 2;
                    this.ctx.beginPath();
                    this.ctx.arc(player.x + player.width / 2, player.y + player.height / 2, player.width / 2 * 1.3, 0, Math.PI * 2);
                    this.ctx.stroke();
                }
                
                // 绘制玩家主体
                this.ctx.fillStyle = player.color;
                this.ctx.beginPath();
                this.ctx.arc(player.x + player.width / 2, player.y + player.height / 2, player.width / 2, 0, Math.PI * 2);
                this.ctx.fill();
                
                // 绘制玩家边框
                this.ctx.strokeStyle = '#ffffff';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(player.x + player.width / 2, player.y + player.height / 2, player.width / 2, 0, Math.PI * 2);
                this.ctx.stroke();
            }
            
            // 绘制玩家标识（数字1或2）
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(player.id.toString(), player.x + player.width / 2, player.y + player.height / 2 + 2);
            
            // 绘制玩家生命值条
            const healthBarWidth = player.width;
            const healthBarHeight = 4;
            const healthBarX = player.x;
            const healthBarY = player.y - 10;
            
            // 背景
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);
            
            // 生命值
            const healthRatio = Math.max(0, player.health / 200); // 因为我们将生命值增加到了200
            this.ctx.fillStyle = healthRatio > 0.5 ? player.color : healthRatio > 0.2 ? '#ffcc00' : '#ff3333';
            this.ctx.fillRect(healthBarX, healthBarY, healthBarWidth * healthRatio, healthBarHeight);
        });
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    // 创建游戏实例
    const game = new CellBombermanGame();
    
    // 为了方便调试，将游戏实例挂载到window对象上
    window.cellBomberman = game;
});