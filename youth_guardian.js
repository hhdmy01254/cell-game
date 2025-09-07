// 青春守护者游戏核心逻辑
// 专为女性用户设计的细胞抗衰老养成游戏

// 游戏状态管理
const gameState = {
    level: 1,
    experience: 0,
    skillPoints: 3,  // 初始给予3个技能点，让玩家可以立即体验技能升级
    nickname: "我的细胞乐园",
    age: 20,
    maxAge: 120,
    vitality: 90,
    collagen: 85,
    antioxidant: 80,
    dnaRepair: 75,
    metabolism: 88,
    youthEnergy: 100,
    moisture: 200,
    essence: 50,
    diamonds: 10,
    cellCount: 100,
    healthyPercentage: 95,
    ageSpeed: 0.5,
    cells: [],
    onlineFriends: 0,
    tasks: [
        {id: 1, text: "完成3次细胞护理", reward: "20青春能量", completed: false, progress: 0},
        {id: 2, text: "收集10个水分因子", reward: "5植物精华", completed: false, progress: 0},
        {id: 3, text: "进行1次深度修复", reward: "2美丽钻石", completed: false, progress: 0},
        {id: 4, text: "升级1次技能", reward: "1美丽钻石", completed: false, progress: 0},
        {id: 5, text: "与细胞互动5次", reward: "15水分", completed: false, progress: 0},
        {id: 6, text: "进行1次穴位护理", reward: "1美丽钻石", completed: false, progress: 0}
    ],
    evolutionLevel: 0,
    skills: {
        vitalityBoost: 0,  // 活力增强
        collagenBoost: 0,  // 胶原蛋白增强
        antioxidantBoost: 0,  // 抗氧化增强
        dnaRepairBoost: 0,  // DNA修复增强
        metabolismBoost: 0,  // 代谢增强
        resourceGeneration: 0,  // 资源生成增强
        cellProduction: 0  // 细胞生产增强
    },
    events: [],
    lastUpdate: Date.now(),
    // 穴位护理状态
    acupointCare: {
        acupoints: {
            'zusanli': {
                lastUsed: 0,
                cooldown: 120 // 120秒冷却时间
            },
            'taixi': {
                lastUsed: 0,
                cooldown: 120
            },
            'guanyuan': {
                lastUsed: 0,
                cooldown: 120
            },
            'yongquan': {
                lastUsed: 0,
                cooldown: 120
            }
        },
        totalUses: 0,
        consecutiveDays: 0,
        lastUsedDate: new Date().toDateString()
    }
};

// 进化节点配置
const evolutionNodes = [
    {level: 1, name: "基础细胞", icon: "🥚", unlocked: true},
    {level: 5, name: "活力细胞", icon: "🌱", unlocked: false},
    {level: 10, name: "青春细胞", icon: "🌸", unlocked: false},
    {level: 20, name: "钻石细胞", icon: "💎", unlocked: false}
];

// DOM元素引用
const elements = {
    canvas: null,
    ctx: null,
    ageDisplay: null,
    vitalityBar: null,
    collagenBar: null,
    antioxidantBar: null,
    dnaBar: null,
    metabolismBar: null,
    vitalityValue: null,
    collagenValue: null,
    antioxidantValue: null,
    dnaValue: null,
    metabolismValue: null,
    youthEnergy: null,
    moisture: null,
    essence: null,
    diamonds: null,
    levelDisplay: null,
    nickname: null,
    onlineFriends: null,
    cellCount: null,
    healthyPercentage: null,
    ageSpeed: null,
    messageModal: null,
    modalTitle: null,
    modalMessage: null,
    modalClose: null,
    rewardModal: null,
    rewardContent: null,
    rewardClose: null,
    hydrateBtn: null,
    nourishBtn: null,
    protectBtn: null,
    repairBtn: null,
    collagenBoostBtn: null,
    detoxBtn: null,
    regenerationBtn: null,
    homeTab: null,
    wardrobeTab: null,
    socialTab: null,
    shopTab: null,
    settingsTab: null
};

// 细胞类型定义
const cellTypes = {
    basic: {color: '#ffb6c1', size: 15, health: 100, vitality: 80},
    vital: {color: '#90caf9', size: 18, health: 120, vitality: 90},
    youth: {color: '#f48fb1', size: 20, health: 150, vitality: 100},
    diamond: {color: '#b39ddb', size: 22, health: 200, vitality: 120}
};

// 初始化游戏
function initGame() {
    // 获取DOM元素
    elements.canvas = document.getElementById('cellCanvas');
    elements.ctx = elements.canvas.getContext('2d');
    elements.ageDisplay = document.getElementById('current-age');
    elements.vitalityBar = document.getElementById('vitality-bar');
    elements.collagenBar = document.getElementById('collagen-bar');
    elements.antioxidantBar = document.getElementById('antioxidant-bar');
    elements.dnaBar = document.getElementById('dna-bar');
    elements.metabolismBar = document.getElementById('metabolism-bar');
    elements.vitalityValue = document.getElementById('vitality-value');
    elements.collagenValue = document.getElementById('collagen-value');
    elements.antioxidantValue = document.getElementById('antioxidant-value');
    elements.dnaValue = document.getElementById('dna-value');
    elements.metabolismValue = document.getElementById('metabolism-value');
    elements.youthEnergy = document.getElementById('youth-energy');
    elements.moisture = document.getElementById('moisture');
    elements.essence = document.getElementById('essence');
    elements.diamonds = document.getElementById('diamonds');
    elements.levelDisplay = document.getElementById('level-display');
    elements.nickname = document.getElementById('nickname');
    elements.onlineFriends = document.getElementById('online-friends');
    elements.cellCount = document.getElementById('cell-count');
    elements.healthyPercentage = document.getElementById('healthy-percentage');
    elements.ageSpeed = document.getElementById('age-speed');
    elements.messageModal = document.getElementById('message-modal');
    elements.modalTitle = document.getElementById('modal-title');
    elements.modalMessage = document.getElementById('modal-message');
    elements.modalClose = document.getElementById('modal-close');
    elements.rewardModal = document.getElementById('reward-modal');
    elements.rewardContent = document.getElementById('reward-content');
    elements.rewardClose = document.getElementById('reward-close');
    elements.hydrateBtn = document.getElementById('hydrate-btn');
    elements.nourishBtn = document.getElementById('nourish-btn');
    elements.protectBtn = document.getElementById('protect-btn');
    elements.repairBtn = document.getElementById('repair-btn');
    elements.collagenBoostBtn = document.getElementById('collagen-boost-btn');
    elements.detoxBtn = document.getElementById('detox-btn');
    elements.regenerationBtn = document.getElementById('regeneration-btn');
    elements.homeTab = document.getElementById('home-tab');
    elements.wardrobeTab = document.getElementById('wardrobe-tab');
    elements.socialTab = document.getElementById('social-tab');
    elements.shopTab = document.getElementById('shop-tab');
    elements.settingsTab = document.getElementById('settings-tab');
    
    // 技能升级面板元素
    elements.skillPointsDisplay = document.getElementById('skill-points');
    elements.skillUpgradeBtns = document.querySelectorAll('.skill-upgrade-btn');
    elements.vitalitySkillLevel = document.getElementById('vitality-skill-level');
    elements.collagenSkillLevel = document.getElementById('collagen-skill-level');
    elements.antioxidantSkillLevel = document.getElementById('antioxidant-skill-level');
    elements.dnaSkillLevel = document.getElementById('dna-skill-level');
    elements.metabolismSkillLevel = document.getElementById('metabolism-skill-level');
    elements.resourceSkillLevel = document.getElementById('resource-skill-level');
    elements.cellSkillLevel = document.getElementById('cell-skill-level');
    
    // 穴位护理面板元素
    elements.acupointItems = document.querySelectorAll('.acupoint-item');
    elements.cooldownZusanli = document.getElementById('cooldown-zusanli').querySelector('span');
    elements.cooldownTaixi = document.getElementById('cooldown-taixi').querySelector('span');
    elements.cooldownGuanyuan = document.getElementById('cooldown-guanyuan').querySelector('span');
    elements.cooldownYongquan = document.getElementById('cooldown-yongquan').querySelector('span');

    // 初始化细胞
    initializeCells();

    // 添加事件监听器
    addEventListeners();

    // 启动游戏循环
    gameLoop();

    // 定期增加资源
    setInterval(generateResources, 5000);

    // 定期检查任务完成情况
    setInterval(checkTasks, 2000);

    // 定期更新细胞状态
    setInterval(updateCellStates, 8000);

    // 显示欢迎消息
    showMessage("欢迎来到青春守护者", "让我们一起守护细胞健康，延缓衰老吧！现在你可以点击单个细胞进行互动了！");

    // 初始化技能升级面板
    updateSkillsPanel();
}

// 初始化细胞
function initializeCells() {
    gameState.cells = [];
    for (let i = 0; i < gameState.cellCount; i++) {
        gameState.cells.push({
            id: i,
            type: 'basic',
            health: cellTypes.basic.health,
            x: Math.random() * (elements.canvas.width - 40) + 20,
            y: Math.random() * (elements.canvas.height - 40) + 20,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            lastHealthUpdate: Date.now()
        });
    }
}

// 添加事件监听器
function addEventListeners() {
    // 护理按钮事件
    elements.hydrateBtn.addEventListener('click', handleHydrate);
    elements.nourishBtn.addEventListener('click', handleNourish);
    elements.protectBtn.addEventListener('click', handleProtect);
    elements.repairBtn.addEventListener('click', handleRepair);

    // 高级护理按钮事件
    elements.collagenBoostBtn.addEventListener('click', handleCollagenBoost);
    elements.detoxBtn.addEventListener('click', handleDetox);
    elements.regenerationBtn.addEventListener('click', handleRegeneration);

    // 模态框关闭按钮事件
    elements.modalClose.addEventListener('click', hideMessage);
    elements.rewardClose.addEventListener('click', hideReward);

    // 导航标签事件
    elements.homeTab.addEventListener('click', () => switchTab('home'));
    elements.wardrobeTab.addEventListener('click', () => switchTab('wardrobe'));
    elements.socialTab.addEventListener('click', () => switchTab('social'));
    elements.shopTab.addEventListener('click', () => switchTab('shop'));
    elements.settingsTab.addEventListener('click', () => switchTab('settings'));
    
    // 技能升级按钮事件
    elements.skillUpgradeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const skill = btn.dataset.skill;
            upgradeSkill(skill);
        });
    });
    
    // 画布点击事件 - 细胞互动功能
    elements.canvas.addEventListener('click', handleCellClick);
    
    // 穴位点击事件 - 穴位护理功能
    elements.acupointItems.forEach(item => {
        item.addEventListener('click', () => {
            handleAcupointClick(item);
        });
    });
}

// 游戏主循环
function gameLoop() {
    const now = Date.now();
    const deltaTime = (now - gameState.lastUpdate) / 1000;
    gameState.lastUpdate = now;

    // 更新游戏状态
    updateGameState(deltaTime);

    // 更新细胞状态
    updateCells(deltaTime);

    // 渲染游戏画面
    render();

    // 更新UI显示
    updateDisplay();

    // 请求下一帧
    requestAnimationFrame(gameLoop);
}

// 更新游戏状态
function updateGameState(deltaTime) {
    // 随着时间衰老
    const ageIncrease = deltaTime * gameState.ageSpeed * 0.001;
    gameState.age = Math.min(gameState.age + ageIncrease, gameState.maxAge);

    // 随着年龄降低各项指标
    const ageFactor = gameState.age / gameState.maxAge;
    const decayRate = deltaTime * 0.01;

    gameState.vitality = Math.max(0, gameState.vitality - decayRate * ageFactor * 2);
    gameState.collagen = Math.max(0, gameState.collagen - decayRate * ageFactor * 2.5);
    gameState.antioxidant = Math.max(0, gameState.antioxidant - decayRate * ageFactor * 1.5);
    gameState.dnaRepair = Math.max(0, gameState.dnaRepair - decayRate * ageFactor * 2);
    gameState.metabolism = Math.max(0, gameState.metabolism - decayRate * ageFactor * 1.8);

    // 计算健康细胞百分比
    const healthyCells = gameState.cells.filter(cell => cell.health > 50).length;
    gameState.healthyPercentage = Math.round((healthyCells / gameState.cells.length) * 100);

    // 检查游戏结束条件
    if (gameState.vitality <= 0 || gameState.age >= gameState.maxAge) {
        // 这里可以添加游戏结束逻辑
    }
}

// 更新细胞状态
function updateCells(deltaTime) {
    const now = Date.now();
    
    gameState.cells.forEach(cell => {
        // 移动细胞
        cell.x += cell.vx;
        cell.y += cell.vy;

        // 边界碰撞检测
        if (cell.x < cellTypes[cell.type].size || cell.x > elements.canvas.width - cellTypes[cell.type].size) {
            cell.vx = -cell.vx;
        }
        if (cell.y < cellTypes[cell.type].size || cell.y > elements.canvas.height - cellTypes[cell.type].size) {
            cell.vy = -cell.vy;
        }

        // 随机改变方向
        if (Math.random() < 0.01) {
            cell.vx = (Math.random() - 0.5) * 0.5;
            cell.vy = (Math.random() - 0.5) * 0.5;
        }

        // 根据游戏状态影响细胞健康
        const cellType = cellTypes[cell.type];
        const healthFactor = (gameState.vitality + gameState.collagen + gameState.antioxidant + 
                              gameState.dnaRepair + gameState.metabolism) / 500;
        
        // 每5秒更新一次细胞健康
        if (now - cell.lastHealthUpdate > 5000) {
            if (healthFactor < 0.5) {
                cell.health = Math.max(0, cell.health - 5);
            } else if (healthFactor > 0.8) {
                cell.health = Math.min(cellType.health, cell.health + 3);
            }
            cell.lastHealthUpdate = now;
        }
    });
}

// 渲染游戏画面
function render() {
    // 清空画布
    elements.ctx.clearRect(0, 0, elements.canvas.width, elements.canvas.height);

    // 绘制背景
    drawBackground();

    // 绘制细胞
    drawCells();

    // 绘制光晕效果
    drawGlowEffects();
}

// 绘制背景
function drawBackground() {
    // 创建渐变背景
    const gradient = elements.ctx.createRadialGradient(
        elements.canvas.width / 2, elements.canvas.height / 2,
        0, elements.canvas.width / 2, elements.canvas.height / 2,
        elements.canvas.width
    );
    gradient.addColorStop(0, '#fafafa');
    gradient.addColorStop(1, '#f0f0f0');
    elements.ctx.fillStyle = gradient;
    elements.ctx.fillRect(0, 0, elements.canvas.width, elements.canvas.height);

    // 绘制装饰性网格
    elements.ctx.strokeStyle = 'rgba(255, 182, 193, 0.1)';
    elements.ctx.lineWidth = 1;
    const gridSize = 40;
    
    for (let x = 0; x <= elements.canvas.width; x += gridSize) {
        elements.ctx.beginPath();
        elements.ctx.moveTo(x, 0);
        elements.ctx.lineTo(x, elements.canvas.height);
        elements.ctx.stroke();
    }
    
    for (let y = 0; y <= elements.canvas.height; y += gridSize) {
        elements.ctx.beginPath();
        elements.ctx.moveTo(0, y);
        elements.ctx.lineTo(elements.canvas.width, y);
        elements.ctx.stroke();
    }
}

// 绘制细胞
function drawCells() {
    gameState.cells.forEach(cell => {
        const cellType = cellTypes[cell.type];
        const healthFactor = cell.health / cellType.health;
        
        // 根据健康值调整透明度和大小
        const alpha = Math.max(0.3, healthFactor);
        const size = cellType.size * healthFactor;
        
        // 如果细胞被点击，添加特殊的脉冲光晕效果
        if (cell.isClicked) {
            // 脉冲光晕效果
            const pulseSize = size * 2.5;
            elements.ctx.beginPath();
            elements.ctx.arc(cell.x, cell.y, pulseSize, 0, Math.PI * 2);
            const pulseGradient = elements.ctx.createRadialGradient(
                cell.x, cell.y, 0,
                cell.x, cell.y, pulseSize
            );
            pulseGradient.addColorStop(0, `rgba(255, 255, 255, 0.8)`);
            pulseGradient.addColorStop(0.5, `rgba(255, 105, 180, 0.5)`);
            pulseGradient.addColorStop(1, `rgba(255, 105, 180, 0)`);
            elements.ctx.fillStyle = pulseGradient;
            elements.ctx.fill();
        }
        
        // 绘制细胞光晕
        elements.ctx.beginPath();
        elements.ctx.arc(cell.x, cell.y, size * 1.5, 0, Math.PI * 2);
        const glowGradient = elements.ctx.createRadialGradient(
            cell.x, cell.y, 0,
            cell.x, cell.y, size * 1.5
        );
        glowGradient.addColorStop(0, `${cellType.color}60`);
        glowGradient.addColorStop(1, `${cellType.color}00`);
        elements.ctx.fillStyle = glowGradient;
        elements.ctx.fill();
        
        // 绘制细胞本体
        elements.ctx.beginPath();
        elements.ctx.arc(cell.x, cell.y, size, 0, Math.PI * 2);
        const cellGradient = elements.ctx.createRadialGradient(
            cell.x - size * 0.3, cell.y - size * 0.3, 0,
            cell.x, cell.y, size
        );
        
        // 被点击的细胞颜色略微变亮
        const clickBrightness = cell.isClicked ? 0.2 : 0;
        const adjustedColor = cell.isClicked ? '#ffffff' : `rgba(255, 255, 255, ${alpha})`;
        
        cellGradient.addColorStop(0, adjustedColor);
        cellGradient.addColorStop(1, `${cellType.color}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`);
        elements.ctx.fillStyle = cellGradient;
        elements.ctx.fill();
        
        // 绘制细胞边框
        elements.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
        elements.ctx.lineWidth = 2;
        elements.ctx.stroke();
        
        // 如果细胞健康不佳，绘制警告标志
        if (healthFactor < 0.5) {
            elements.ctx.fillStyle = `rgba(244, 67, 54, ${alpha})`;
            elements.ctx.beginPath();
            elements.ctx.arc(cell.x, cell.y, size * 0.4, 0, Math.PI * 2);
            elements.ctx.fill();
        }
        
        // 根据细胞类型添加不同的视觉标记
        if (cell.type === 'vital') {
            // 活力细胞添加一个小点
            elements.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            elements.ctx.beginPath();
            elements.ctx.arc(cell.x + size * 0.3, cell.y - size * 0.3, size * 0.2, 0, Math.PI * 2);
            elements.ctx.fill();
        } else if (cell.type === 'youth') {
            // 青春细胞添加两个小点
            elements.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            elements.ctx.beginPath();
            elements.ctx.arc(cell.x + size * 0.3, cell.y - size * 0.2, size * 0.15, 0, Math.PI * 2);
            elements.ctx.fill();
            elements.ctx.beginPath();
            elements.ctx.arc(cell.x - size * 0.2, cell.y + size * 0.3, size * 0.15, 0, Math.PI * 2);
            elements.ctx.fill();
        } else if (cell.type === 'diamond') {
            // 钻石细胞添加星形标记（简化为四个点）
            elements.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            const points = [
                {x: 0, y: -size * 0.3},
                {x: size * 0.3, y: 0},
                {x: 0, y: size * 0.3},
                {x: -size * 0.3, y: 0}
            ];
            points.forEach(point => {
                elements.ctx.beginPath();
                elements.ctx.arc(cell.x + point.x, cell.y + point.y, size * 0.15, 0, Math.PI * 2);
                elements.ctx.fill();
            });
        }
    });
}

// 绘制光晕效果
function drawGlowEffects() {
    // 中心大光晕
    elements.ctx.beginPath();
    elements.ctx.arc(
        elements.canvas.width / 2,
        elements.canvas.height / 2,
        elements.canvas.width / 3,
        0, Math.PI * 2
    );
    const centerGradient = elements.ctx.createRadialGradient(
        elements.canvas.width / 2, elements.canvas.height / 2, 0,
        elements.canvas.width / 2, elements.canvas.height / 2, elements.canvas.width / 3
    );
    centerGradient.addColorStop(0, 'rgba(255, 182, 193, 0.2)');
    centerGradient.addColorStop(1, 'rgba(255, 182, 193, 0)');
    elements.ctx.fillStyle = centerGradient;
    elements.ctx.fill();
}

// 更新UI显示
function updateDisplay() {
    // 更新年龄显示
    elements.ageDisplay.textContent = `${gameState.age.toFixed(1)}岁`;
    
    // 更新健康条
    updateBar(elements.vitalityBar, elements.vitalityValue, gameState.vitality);
    updateBar(elements.collagenBar, elements.collagenValue, gameState.collagen);
    updateBar(elements.antioxidantBar, elements.antioxidantValue, gameState.antioxidant);
    updateBar(elements.dnaBar, elements.dnaValue, gameState.dnaRepair);
    updateBar(elements.metabolismBar, elements.metabolismValue, gameState.metabolism);
    
    // 更新资源显示
    elements.youthEnergy.textContent = gameState.youthEnergy;
    elements.moisture.textContent = gameState.moisture;
    elements.essence.textContent = gameState.essence;
    elements.diamonds.textContent = gameState.diamonds;
    
    // 更新等级和用户信息
    elements.levelDisplay.textContent = `等级: ${gameState.level}`;
    elements.nickname.textContent = gameState.nickname;
    elements.onlineFriends.textContent = `好友: ${gameState.onlineFriends}`;
    
    // 更新细胞统计
    elements.cellCount.textContent = `细胞数量: ${gameState.cellCount}`;
    elements.healthyPercentage.textContent = `健康度: ${gameState.healthyPercentage}%`;
    elements.ageSpeed.textContent = `衰老速度: ${gameState.ageSpeed}x`;
    
    // 更新按钮状态
    updateButtonStates();
    
    // 更新技能升级面板
    updateSkillsPanel();
    
    // 更新穴位冷却时间显示
    updateAcupointCooldowns();
}

// 更新进度条
function updateBar(barElement, valueElement, value) {
    const percentage = Math.max(0, Math.min(100, value));
    barElement.style.width = `${percentage}%`;
    valueElement.textContent = `${Math.round(value)}/100`;
}

// 更新按钮状态
function updateButtonStates() {
    // 检查资源是否足够，更新按钮可用状态
    elements.hydrateBtn.disabled = gameState.moisture < 10;
    elements.hydrateBtn.style.opacity = gameState.moisture < 10 ? 0.5 : 1;
    
    elements.nourishBtn.disabled = gameState.essence < 5;
    elements.nourishBtn.style.opacity = gameState.essence < 5 ? 0.5 : 1;
    
    elements.protectBtn.disabled = gameState.youthEnergy < 15;
    elements.protectBtn.style.opacity = gameState.youthEnergy < 15 ? 0.5 : 1;
    
    elements.repairBtn.disabled = gameState.youthEnergy < 20;
    elements.repairBtn.style.opacity = gameState.youthEnergy < 20 ? 0.5 : 1;
    
    elements.collagenBoostBtn.disabled = gameState.diamonds < 3;
    elements.collagenBoostBtn.style.opacity = gameState.diamonds < 3 ? 0.5 : 1;
    
    elements.detoxBtn.disabled = gameState.youthEnergy < 25;
    elements.detoxBtn.style.opacity = gameState.youthEnergy < 25 ? 0.5 : 1;
    
    elements.regenerationBtn.disabled = gameState.diamonds < 5;
    elements.regenerationBtn.style.opacity = gameState.diamonds < 5 ? 0.5 : 1;
}

// 生成资源
function generateResources() {
    // 根据细胞数量和健康度生成资源
    const resourceMultiplier = (gameState.healthyPercentage / 100) * 0.5;
    
    gameState.youthEnergy = Math.min(500, gameState.youthEnergy + Math.floor(10 * resourceMultiplier));
    gameState.moisture = Math.min(1000, gameState.moisture + Math.floor(15 * resourceMultiplier));
    
    // 随机获得植物精华
    if (Math.random() < 0.3) {
        gameState.essence = Math.min(200, gameState.essence + 1);
    }
    
    // 极低概率获得钻石
    if (Math.random() < 0.05) {
        gameState.diamonds += 1;
        showReward([{icon: '💎', text: '+1 美丽钻石'}]);
    }
}

// 检查任务完成情况
function checkTasks() {
    gameState.tasks.forEach(task => {
        if (!task.completed) {
            // 这里可以根据实际游戏进度更新任务进度
            // 例如，如果完成了3次细胞护理，更新任务1的进度
            
            // 示例：检查是否应该完成任务
            if (task.progress >= 100) {
                completeTask(task.id);
            }
        }
    });
}

// 完成任务
function completeTask(taskId) {
    const task = gameState.tasks.find(t => t.id === taskId);
    if (task && !task.completed) {
        task.completed = true;
        
        // 给予任务奖励
        let rewards = [];
        if (task.reward.includes('青春能量')) {
            const amount = parseInt(task.reward);
            gameState.youthEnergy = Math.min(500, gameState.youthEnergy + amount);
            rewards.push({icon: '✨', text: `+${amount} 青春能量`});
        } else if (task.reward.includes('植物精华')) {
            const amount = parseInt(task.reward);
            gameState.essence = Math.min(200, gameState.essence + amount);
            rewards.push({icon: '🌿', text: `+${amount} 植物精华`});
        } else if (task.reward.includes('美丽钻石')) {
            const amount = parseInt(task.reward);
            gameState.diamonds += amount;
            rewards.push({icon: '💎', text: `+${amount} 美丽钻石`});
        }
        
        // 显示奖励
        showReward(rewards);
        
        // 增加经验值，可能升级
        gainExperience(20);
    }
}

// 获得经验值
function gainExperience(amount) {
    const oldLevel = gameState.level;
    
    // 添加经验值
    gameState.experience += amount;
    
    // 简单的升级逻辑：每100经验升1级
    const experienceToNextLevel = gameState.level * 100;
    
    // 检查是否升级
    if (gameState.experience >= experienceToNextLevel) {
        // 升级处理
        gameState.level += 1;
        gameState.experience -= experienceToNextLevel;
        
        // 升级奖励
        gameState.diamonds += 5;
        gameState.youthEnergy = Math.min(500, gameState.youthEnergy + 100);
        gameState.moisture = Math.min(1000, gameState.moisture + 200);
        
        // 获得技能点（每升1级获得1个技能点）
        gameState.skillPoints = (gameState.skillPoints || 0) + 1;
        
        showMessage("升级啦！", `恭喜你升级到${gameState.level}级！获得5个美丽钻石、100点青春能量和1个技能点！`);
        
        // 检查是否解锁新的细胞类型
        checkEvolutionUnlock();
        
        // 更新UI显示
        updateDisplay();
    }
}

// 检查进化解锁
function checkEvolutionUnlock() {
    evolutionNodes.forEach(node => {
        if (!node.unlocked && gameState.level >= node.level) {
            node.unlocked = true;
            gameState.evolutionLevel = Math.max(gameState.evolutionLevel, node.level);
            
            // 解锁新的细胞类型
            let cellType = 'basic';
            if (node.level === 5) cellType = 'vital';
            else if (node.level === 10) cellType = 'youth';
            else if (node.level === 20) cellType = 'diamond';
            
            // 转换一部分细胞为新类型
            transformCells(cellType, 10);
            
            showMessage("细胞进化！", `恭喜解锁${node.name}！细胞能力大幅提升！`);
        }
    });
}

// 升级技能
function upgradeSkill(skillName) {
    // 检查是否有足够的技能点
    if (!gameState.skillPoints || gameState.skillPoints <= 0) {
        showMessage("技能点不足", "请先升级获得技能点！");
        return false;
    }
    
    // 检查技能是否存在且可以升级
    if (!gameState.skills[skillName] || gameState.skills[skillName] >= 5) {
        showMessage("无法升级", "该技能已达到最高等级！");
        return false;
    }
    
    // 消耗技能点
    gameState.skillPoints--;
    
    // 升级技能
    gameState.skills[skillName]++;
    
    // 根据技能类型应用不同的效果
    let skillEffect = '';
    switch(skillName) {
        case 'vitalityBoost':
            // 活力上限提升，每次升级+5
            gameState.vitality = Math.min(100 + gameState.skills.vitalityBoost * 5, gameState.vitality + 5);
            skillEffect = "活力上限永久提升5点！";
            break;
        case 'collagenBoost':
            // 胶原蛋白上限提升，每次升级+5
            gameState.collagen = Math.min(100 + gameState.skills.collagenBoost * 5, gameState.collagen + 5);
            skillEffect = "胶原蛋白上限永久提升5点！";
            break;
        case 'antioxidantBoost':
            // 抗氧化力上限提升，每次升级+5
            gameState.antioxidant = Math.min(100 + gameState.skills.antioxidantBoost * 5, gameState.antioxidant + 5);
            skillEffect = "抗氧化力上限永久提升5点！";
            break;
        case 'dnaRepairBoost':
            // DNA修复力上限提升，每次升级+5
            gameState.dnaRepair = Math.min(100 + gameState.skills.dnaRepairBoost * 5, gameState.dnaRepair + 5);
            skillEffect = "DNA修复力上限永久提升5点！";
            break;
        case 'metabolismBoost':
            // 代谢水平上限提升，每次升级+5
            gameState.metabolism = Math.min(100 + gameState.skills.metabolismBoost * 5, gameState.metabolism + 5);
            skillEffect = "代谢水平上限永久提升5点！";
            break;
        case 'resourceGeneration':
            // 资源生成速度提升，每次升级+10%
            skillEffect = "资源生成速度提升10%！";
            break;
        case 'cellProduction':
            // 细胞最大数量提升，每次升级+20
            gameState.cellCount = Math.min(500, gameState.cellCount + 20);
            // 补充新细胞
            generateNewCells(20);
            skillEffect = "细胞最大数量提升20个，并补充新细胞！";
            break;
    }
    
    // 显示升级成功消息
    showMessage("技能升级成功！", `已将${getSkillName(skillName)}升级至${gameState.skills[skillName]}级！${skillEffect}`);
    
    // 更新任务进度（升级技能任务）
    updateTaskProgress(4, 100);  // 升级一次技能即可完成任务4
    
    // 更新UI显示
    updateDisplay();
    
    return true;
}

// 获取技能名称
function getSkillName(skillKey) {
    const skillNames = {
        vitalityBoost: "活力增强",
        collagenBoost: "胶原蛋白增强",
        antioxidantBoost: "抗氧化增强",
        dnaRepairBoost: "DNA修复增强",
        metabolismBoost: "代谢增强",
        resourceGeneration: "资源生成增强",
        cellProduction: "细胞生产增强"
    };
    return skillNames[skillKey] || skillKey;
}

// 生成新细胞
function generateNewCells(count) {
    const currentCells = gameState.cells.length;
    const maxNewCells = Math.min(count, gameState.cellCount - currentCells);
    
    for (let i = 0; i < maxNewCells; i++) {
        // 根据当前进化等级决定细胞类型
        let cellType = 'basic';
        if (gameState.evolutionLevel >= 5) cellType = 'vital';
        if (gameState.evolutionLevel >= 10) cellType = 'youth';
        if (gameState.evolutionLevel >= 20) cellType = 'diamond';
        
        gameState.cells.push({
            id: Date.now() + i,
            type: cellType,
            health: cellTypes[cellType].health,
            x: Math.random() * (elements.canvas.width - 40) + 20,
            y: Math.random() * (elements.canvas.height - 40) + 20,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            lastHealthUpdate: Date.now()
        });
    }
}

// 转换细胞类型
function transformCells(newType, count) {
    const basicCells = gameState.cells.filter(cell => cell.type === 'basic');
    const transformCount = Math.min(count, basicCells.length);
    
    for (let i = 0; i < transformCount; i++) {
        basicCells[i].type = newType;
        basicCells[i].health = cellTypes[newType].health;
    }
}

// 护理操作处理函数
function handleHydrate() {
    if (gameState.moisture >= 10) {
        gameState.moisture -= 10;
        
        // 增加胶原蛋白和细胞活力
        gameState.collagen = Math.min(100, gameState.collagen + 5);
        
        // 给所有细胞增加水分
        gameState.cells.forEach(cell => {
            cell.health = Math.min(cellTypes[cell.type].health, cell.health + 5);
        });
        
        // 更新任务进度
        updateTaskProgress(1, 33);
        
        showMessage("补水保湿完成", "细胞得到了充分的水分，胶原蛋白水平提升了！");
    }
}

function handleNourish() {
    if (gameState.essence >= 5) {
        gameState.essence -= 5;
        
        // 增加代谢水平和DNA修复能力
        gameState.metabolism = Math.min(100, gameState.metabolism + 4);
        gameState.dnaRepair = Math.min(100, gameState.dnaRepair + 3);
        
        // 给所有细胞增加营养
        gameState.cells.forEach(cell => {
            cell.health = Math.min(cellTypes[cell.type].health, cell.health + 4);
        });
        
        // 更新任务进度
        updateTaskProgress(1, 33);
        
        showMessage("营养滋养完成", "细胞获得了丰富的营养，代谢能力增强了！");
    }
}

function handleProtect() {
    if (gameState.youthEnergy >= 15) {
        gameState.youthEnergy -= 15;
        
        // 增加抗氧化能力和活力
        gameState.antioxidant = Math.min(100, gameState.antioxidant + 6);
        gameState.vitality = Math.min(100, gameState.vitality + 3);
        
        // 给细胞添加保护层，减少伤害
        gameState.cells.forEach(cell => {
            if (cell.health < cellTypes[cell.type].health) {
                cell.health = Math.min(cellTypes[cell.type].health, cell.health + 3);
            }
        });
        
        // 更新任务进度
        updateTaskProgress(1, 33);
        
        showMessage("抗氧化保护完成", "细胞获得了抗氧化保护，抵抗自由基伤害！");
    }
}

function handleRepair() {
    if (gameState.youthEnergy >= 20) {
        gameState.youthEnergy -= 20;
        
        // 大幅增加DNA修复能力
        gameState.dnaRepair = Math.min(100, gameState.dnaRepair + 10);
        
        // 修复受损细胞
        const damagedCells = gameState.cells.filter(cell => cell.health < 70);
        damagedCells.forEach(cell => {
            cell.health = Math.min(cellTypes[cell.type].health, cell.health + 15);
        });
        
        // 更新任务进度
        updateTaskProgress(3, 100);
        
        showMessage("DNA修复完成", "受损的DNA得到修复，细胞恢复健康状态！");
    }
}

// 高级护理操作处理函数
function handleCollagenBoost() {
    if (gameState.diamonds >= 3) {
        gameState.diamonds -= 3;
        
        // 大幅提升胶原蛋白水平
        gameState.collagen = Math.min(100, gameState.collagen + 20);
        gameState.vitality = Math.min(100, gameState.vitality + 10);
        
        // 所有细胞获得胶原蛋白提升
        gameState.cells.forEach(cell => {
            cell.health = Math.min(cellTypes[cell.type].health, cell.health + 10);
        });
        
        showMessage("胶原蛋白注入完成", "细胞充满了胶原蛋白，皮肤弹性大幅提升！");
    }
}

function handleDetox() {
    if (gameState.youthEnergy >= 25) {
        gameState.youthEnergy -= 25;
        
        // 清除毒素，提升所有指标
        gameState.vitality = Math.min(100, gameState.vitality + 5);
        gameState.collagen = Math.min(100, gameState.collagen + 5);
        gameState.antioxidant = Math.min(100, gameState.antioxidant + 8);
        gameState.dnaRepair = Math.min(100, gameState.dnaRepair + 5);
        gameState.metabolism = Math.min(100, gameState.metabolism + 8);
        
        // 清除受损严重的细胞，促进新细胞生成
        const healthyCells = gameState.cells.filter(cell => cell.health > 30);
        const newCellsCount = gameState.cells.length - healthyCells.length;
        
        gameState.cells = healthyCells;
        
        // 生成新细胞
        for (let i = 0; i < newCellsCount; i++) {
            gameState.cells.push({
                id: Date.now() + i,
                type: 'basic',
                health: cellTypes.basic.health,
                x: Math.random() * (elements.canvas.width - 40) + 20,
                y: Math.random() * (elements.canvas.height - 40) + 20,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                lastHealthUpdate: Date.now()
            });
        }
        
        showMessage("细胞排毒完成", "清除了受损细胞，促进了新细胞生成！");
    }
}

function handleRegeneration() {
    if (gameState.diamonds >= 5) {
        gameState.diamonds -= 5;
        
        // 全面提升所有指标
        gameState.vitality = Math.min(100, gameState.vitality + 15);
        gameState.collagen = Math.min(100, gameState.collagen + 15);
        gameState.antioxidant = Math.min(100, gameState.antioxidant + 15);
        gameState.dnaRepair = Math.min(100, gameState.dnaRepair + 15);
        gameState.metabolism = Math.min(100, gameState.metabolism + 15);
        
        // 重置所有细胞健康
        gameState.cells.forEach(cell => {
            cell.health = cellTypes[cell.type].health;
        });
        
        // 减缓衰老速度
        gameState.ageSpeed = Math.max(0.1, gameState.ageSpeed - 0.1);
        
        showMessage("细胞再生完成", "细胞焕发新生，衰老速度减缓！");
    }
}

// 更新任务进度
function updateTaskProgress(taskId, progressIncrease) {
    const task = gameState.tasks.find(t => t.id === taskId);
    if (task && !task.completed) {
        task.progress = Math.min(100, task.progress + progressIncrease);
        
        // 如果进度达到100%，完成任务
        if (task.progress >= 100) {
            completeTask(taskId);
        }
    }
}

// 切换标签页
function switchTab(tabName) {
    // 重置所有标签样式
    const tabs = [elements.homeTab, elements.wardrobeTab, elements.socialTab, elements.shopTab, elements.settingsTab];
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // 激活选中的标签
    if (tabName === 'home') elements.homeTab.classList.add('active');
    else if (tabName === 'wardrobe') elements.wardrobeTab.classList.add('active');
    else if (tabName === 'social') elements.socialTab.classList.add('active');
    else if (tabName === 'shop') elements.shopTab.classList.add('active');
    else if (tabName === 'settings') elements.settingsTab.classList.add('active');
    
    // 显示对应内容（这里简化处理）
    if (tabName !== 'home') {
        showMessage(`${tabName === 'wardrobe' ? '细胞衣橱' : 
                     tabName === 'social' ? '好友圈' : 
                     tabName === 'shop' ? '美丽商店' : '设置'}`, 
                    "该功能正在开发中，敬请期待！");
    }
}

// 显示消息模态框
function showMessage(title, message) {
    elements.modalTitle.textContent = title;
    elements.modalMessage.textContent = message;
    elements.messageModal.classList.add('show');
}

// 隐藏消息模态框
function hideMessage() {
    elements.messageModal.classList.remove('show');
}

// 显示奖励模态框
function showReward(rewards) {
    // 清空奖励内容
    elements.rewardContent.innerHTML = '';
    
    // 添加奖励项
    rewards.forEach(reward => {
        const rewardElement = document.createElement('div');
        rewardElement.className = 'reward-item';
        rewardElement.innerHTML = `
            <span class="reward-icon">${reward.icon}</span>
            <span class="reward-text">${reward.text}</span>
        `;
        elements.rewardContent.appendChild(rewardElement);
    });
    
    // 显示奖励模态框
    elements.rewardModal.classList.add('show');
}

// 隐藏奖励模态框
function hideReward() {
    elements.rewardModal.classList.remove('show');
}

// 处理细胞点击事件 - 玩家可以与单个细胞互动
function handleCellClick(event) {
    // 获取鼠标在画布上的位置
    const rect = elements.canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;
    
    // 检查是否点击了某个细胞
    let clickedCell = null;
    let minDistance = Infinity;
    
    gameState.cells.forEach(cell => {
        const cellType = cellTypes[cell.type];
        const healthFactor = cell.health / cellType.health;
        const size = cellType.size * healthFactor;
        
        // 计算点击位置到细胞中心的距离
        const dx = clickX - cell.x;
        const dy = clickY - cell.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // 如果点击在细胞范围内
        if (distance <= size && distance < minDistance) {
            minDistance = distance;
            clickedCell = cell;
        }
    });
    
    // 如果点击了细胞，执行互动操作
    if (clickedCell) {
        interactWithCell(clickedCell);
    }
}

// 与单个细胞互动
function interactWithCell(cell) {
    const cellType = cellTypes[cell.type];
    const healthFactor = cell.health / cellType.health;
    
    // 根据细胞的健康状态执行不同的互动
    if (healthFactor < 0.5) {
        // 细胞健康不佳，使用少量资源进行修复
        if (gameState.moisture >= 10) {
            gameState.moisture -= 10;
            cell.health = Math.min(cellType.health, cell.health + 15);
            showMessage("细胞修复", `成功修复一个${getCellTypeName(cell.type)}！`);
            gainExperience(5);
        } else {
            showMessage("资源不足", "需要10点水分来修复这个细胞！");
        }
    } else if (healthFactor > 0.8 && Math.random() < 0.3) {
        // 细胞健康良好，有几率产生小奖励
        const rewards = [];
        const rand = Math.random();
        
        if (rand < 0.4 && gameState.moisture < 1000) {
            gameState.moisture += 5;
            rewards.push({icon: '💧', text: '+5 水分'});
        } else if (rand < 0.7 && gameState.youthEnergy < 500) {
            gameState.youthEnergy += 3;
            rewards.push({icon: '✨', text: '+3 青春能量'});
        } else if (rand < 0.9 && gameState.essence < 200) {
            gameState.essence += 1;
            rewards.push({icon: '🌿', text: '+1 植物精华'});
        }
        
        if (rewards.length > 0) {
            showReward(rewards);
        }
    }
    
    // 为被点击的细胞添加一个临时的视觉效果
    cell.isClicked = true;
    setTimeout(() => {
        if (cell) cell.isClicked = false;
    }, 1000);
    
    // 更新UI显示
    updateDisplay();
    
    // 更新与细胞互动任务的进度
    updateTaskProgress(5, 20);  // 每次互动增加20%的进度（5次完成）
}

// 获取细胞类型名称
function getCellTypeName(cellType) {
    const names = {
        basic: "基础细胞",
        vital: "活力细胞",
        youth: "青春细胞",
        diamond: "钻石细胞"
    };
    return names[cellType] || cellType;
}

// 定期更新细胞状态，增加游戏变化
function updateCellStates() {
    gameState.cells.forEach(cell => {
        // 随机给细胞一些小变化
        const rand = Math.random();
        const cellType = cellTypes[cell.type];
        
        // 5%几率细胞状态变好
        if (rand < 0.05 && cell.health < cellType.health) {
            cell.health = Math.min(cellType.health, cell.health + 5);
        }
        // 3%几率细胞状态变差
        else if (rand < 0.08 && cell.health > 20) {
            cell.health = Math.max(0, cell.health - 3);
        }
        // 2%几率改变细胞移动方向
        else if (rand < 0.1) {
            cell.vx = (Math.random() - 0.5) * 0.5;
            cell.vy = (Math.random() - 0.5) * 0.5;
        }
    });
    
    // 有小几率出现特殊事件
    if (Math.random() < 0.1) {
        triggerRandomEvent();
    }
}

// 处理穴位点击事件 - 穴位护理功能
function handleAcupointClick(element) {
    const acupointName = element.getAttribute('data-acupoint');
    const effectType = element.getAttribute('data-effect');
    const boostValue = parseInt(element.getAttribute('data-value'));
    
    const currentTime = Date.now() / 1000; // 转换为秒
    const acupointData = gameState.acupointCare.acupoints[acupointName];
    
    // 检查冷却时间
    if (currentTime - acupointData.lastUsed < acupointData.cooldown) {
        const remainingCooldown = Math.ceil(acupointData.cooldown - (currentTime - acupointData.lastUsed));
        showMessage("穴位冷却中", `${getAcupointFullName(acupointName)}穴位还在冷却中，请等待${remainingCooldown}秒！`);
        return;
    }
    
    // 应用穴位效果
    applyAcupointEffect(effectType, boostValue);
    
    // 更新使用时间
    acupointData.lastUsed = currentTime;
    
    // 更新总使用次数
    gameState.acupointCare.totalUses++;
    
    // 检查连续护理天数
    checkConsecutiveDays();
    
    // 检查穴位相关成就
    checkAcupointAchievements();
    
    // 更新穴位护理任务进度
    updateTaskProgress(6, 100);  // 每次穴位护理完成任务6
    
    // 显示成功信息
    showMessage("穴位护理成功", `${getAcupointFullName(acupointName)}穴位护理成功！${getEffectDescription(effectType, boostValue)}`);
    
    // 添加临时视觉效果
    addAcupointVisualFeedback(element);
    
    // 更新UI显示
    updateDisplay();
}

// 获取穴位全称
function getAcupointFullName(acupointKey) {
    const names = {
        'zusanli': '足三里',
        'taixi': '太溪穴',
        'guanyuan': '关元穴',
        'yongquan': '涌泉穴'
    };
    return names[acupointKey] || acupointKey;
}

// 应用穴位效果
function applyAcupointEffect(effectType, value) {
    // 提升对应健康指标
    if (effectType === 'moisture') {
        // 对于水分，我们直接增加资源而不是指标
        gameState.moisture = Math.min(1000, gameState.moisture + value * 5);
    } else if (gameState[effectType] !== undefined) {
        gameState[effectType] = Math.min(100, gameState[effectType] + value);
    }
    
    // 略微提升青春能量
    gameState.youthEnergy = Math.min(500, gameState.youthEnergy + Math.floor(value / 2));
    
    // 增加经验值
    gainExperience(value);
    
    // 略微降低衰老速度
    gameState.ageSpeed = Math.max(0.1, gameState.ageSpeed - 0.01);
}

// 获取效果描述
function getEffectDescription(effectType, value) {
    const descriptions = {
        vitality: `细胞活力 +${value}%`,
        collagen: `胶原蛋白 +${value}%`,
        antioxidant: `抗氧化力 +${value}%`,
        moisture: `水分 +${value * 5}点`
    };
    return descriptions[effectType] || '';
}

// 添加穴位护理的视觉反馈
function addAcupointVisualFeedback(element) {
    // 添加闪烁效果
    element.classList.add('on-cooldown');
    
    // 添加脉冲效果
    const pulseEffect = document.createElement('div');
    pulseEffect.className = 'acupoint-pulse';
    element.appendChild(pulseEffect);
    
    // 1秒后移除脉冲效果
    setTimeout(() => {
        if (pulseEffect && pulseEffect.parentNode) {
            pulseEffect.parentNode.removeChild(pulseEffect);
        }
    }, 1000);
}

// 检查连续护理天数
function checkConsecutiveDays() {
    const today = new Date().toDateString();
    
    // 如果今天已经使用过，不增加连续天数
    if (today === gameState.acupointCare.lastUsedDate) {
        return;
    }
    
    // 更新最后使用日期
    gameState.acupointCare.lastUsedDate = today;
    
    // 增加连续天数
    gameState.acupointCare.consecutiveDays++;
    
    // 如果连续护理7天，给予特别奖励
    if (gameState.acupointCare.consecutiveDays % 7 === 0) {
        gameState.diamonds += 5;
        gameState.youthEnergy = Math.min(500, gameState.youthEnergy + 100);
        showMessage("连续护理奖励", `恭喜您连续护理细胞${gameState.acupointCare.consecutiveDays}天！获得5个美丽钻石和100点青春能量！`);
    }
}

// 检查穴位护理成就
function checkAcupointAchievements() {
    // 检查穴位护理专家成就（使用穴位护理10次）
    if (gameState.acupointCare.totalUses >= 10) {
        showMessage("成就达成！", "获得称号：穴位护理专家 - 掌握了青春守护的秘诀！");
    }
    
    // 检查持之以恒成就（连续3天进行穴位护理）
    if (gameState.acupointCare.consecutiveDays >= 3) {
        showMessage("成就达成！", "获得称号：持之以恒 - 保持青春的关键在于坚持！");
    }
}

// 更新穴位冷却时间显示
function updateAcupointCooldowns() {
    const currentTime = Date.now() / 1000;
    
    // 更新足三里冷却时间
    updateSingleAcupointCooldown('zusanli', currentTime, elements.cooldownZusanli);
    
    // 更新太溪冷却时间
    updateSingleAcupointCooldown('taixi', currentTime, elements.cooldownTaixi);
    
    // 更新关元冷却时间
    updateSingleAcupointCooldown('guanyuan', currentTime, elements.cooldownGuanyuan);
    
    // 更新涌泉冷却时间
    updateSingleAcupointCooldown('yongquan', currentTime, elements.cooldownYongquan);
}

// 更新单个穴位的冷却时间显示
function updateSingleAcupointCooldown(acupointName, currentTime, cooldownElement) {
    const acupointData = gameState.acupointCare.acupoints[acupointName];
    const timeSinceUse = currentTime - acupointData.lastUsed;
    
    // 查找对应的穴位元素
    const acupointElement = document.querySelector(`.acupoint-item[data-acupoint="${acupointName}"]`);
    
    if (timeSinceUse < acupointData.cooldown) {
        const remainingCooldown = Math.ceil(acupointData.cooldown - timeSinceUse);
        cooldownElement.textContent = remainingCooldown;
        
        // 添加冷却中样式
        if (acupointElement) {
            acupointElement.classList.add('on-cooldown');
        }
    } else {
        cooldownElement.textContent = 0;
        
        // 移除冷却中样式
        if (acupointElement) {
            acupointElement.classList.remove('on-cooldown');
        }
    }
}

// 触发随机事件
function triggerRandomEvent() {
    const events = [
        // 正面事件
        {name: "能量波动", description: "细胞吸收了环境中的能量，全体细胞健康提升！", type: "positive"},
        {name: "营养风暴", description: "获得了额外的营养补给，水分和青春能量增加！", type: "positive"},
        {name: "细胞觉醒", description: "一个细胞觉醒了新的能力，进化为更高等级！", type: "positive"},
        // 负面事件
        {name: "氧化压力", description: "环境中的氧化因子增加，部分细胞受到影响！", type: "negative"},
        {name: "水分流失", description: "保湿不足，部分水分蒸发流失了！", type: "negative"}
    ];
    
    // 随机选择一个事件
    const event = events[Math.floor(Math.random() * events.length)];
    
    // 应用事件效果
    if (event.type === "positive") {
        if (event.name === "能量波动") {
            gameState.cells.forEach(cell => {
                const cellType = cellTypes[cell.type];
                cell.health = Math.min(cellType.health, cell.health + 8);
            });
        } else if (event.name === "营养风暴") {
            gameState.moisture = Math.min(1000, gameState.moisture + 30);
            gameState.youthEnergy = Math.min(500, gameState.youthEnergy + 20);
        } else if (event.name === "细胞觉醒") {
            // 随机选择一个基础细胞进化
            const basicCells = gameState.cells.filter(cell => cell.type === 'basic');
            if (basicCells.length > 0) {
                const cell = basicCells[Math.floor(Math.random() * basicCells.length)];
                cell.type = 'vital';
                cell.health = cellTypes.vital.health;
            }
        }
        showMessage(`🎉 ${event.name}`, event.description);
    } else {
        if (event.name === "氧化压力") {
            // 50%的细胞健康略微下降
            gameState.cells.forEach(cell => {
                if (Math.random() < 0.5 && cell.health > 10) {
                    cell.health = Math.max(0, cell.health - 5);
                }
            });
        } else if (event.name === "水分流失") {
            gameState.moisture = Math.max(0, gameState.moisture - 20);
        }
        showMessage(`⚠️ ${event.name}`, event.description);
    }
    
    // 记录事件
    gameState.events.push({
        name: event.name,
        description: event.description,
        time: Date.now()
    });
}

// 更新技能升级面板UI显示
function updateSkillsPanel() {
    // 更新可用技能点显示
    if (elements.skillPointsDisplay) {
        elements.skillPointsDisplay.textContent = `可用技能点: ${gameState.skillPoints}`;
    }
    
    // 更新各个技能的等级显示
    if (elements.vitalitySkillLevel) {
        elements.vitalitySkillLevel.textContent = `等级: ${gameState.skills.vitalityBoost}`;
    }
    if (elements.collagenSkillLevel) {
        elements.collagenSkillLevel.textContent = `等级: ${gameState.skills.collagenBoost}`;
    }
    if (elements.antioxidantSkillLevel) {
        elements.antioxidantSkillLevel.textContent = `等级: ${gameState.skills.antioxidantBoost}`;
    }
    if (elements.dnaSkillLevel) {
        elements.dnaSkillLevel.textContent = `等级: ${gameState.skills.dnaRepairBoost}`;
    }
    if (elements.metabolismSkillLevel) {
        elements.metabolismSkillLevel.textContent = `等级: ${gameState.skills.metabolismBoost}`;
    }
    if (elements.resourceSkillLevel) {
        elements.resourceSkillLevel.textContent = `等级: ${gameState.skills.resourceGeneration}`;
    }
    if (elements.cellSkillLevel) {
        elements.cellSkillLevel.textContent = `等级: ${gameState.skills.cellProduction}`;
    }
    
    // 更新升级按钮状态
    if (elements.skillUpgradeBtns) {
        elements.skillUpgradeBtns.forEach(btn => {
            const skill = btn.dataset.skill;
            const currentLevel = gameState.skills[skill] || 0;
            
            // 检查是否有足够的技能点且等级未达到上限
            if (gameState.skillPoints > 0 && currentLevel < 10) {
                btn.disabled = false;
            } else {
                btn.disabled = true;
            }
        });
    }
}

// 页面加载完成后初始化游戏
window.addEventListener('load', initGame);