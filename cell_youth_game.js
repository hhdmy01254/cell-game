// 细胞青春守护战 - 核心游戏逻辑

// 游戏状态
const gameState = {
    age: 20,
    level: 1,
    exp: 0,
    maxExp: 100,
    youthValue: 100,
    // 健康指标 (0-100)
    healthIndicators: {
        collagen: 75,
        antioxidant: 60,
        moisture: 70,
        energy: 80
    },
    // 资源
    resources: {
        vitalityPoints: 100,
        dailyTasksCompleted: 0
    },
    // 任务状态
    tasks: {
        task1: false,
        task2: false,
        task3: false
    },
    // 成就状态
    achievements: {
        firstCare: false,
        dailyLogin: false,
        fullHealth: false,
        // 穴位相关成就
        acupointExpert: false,
        continuousCare: false
    },
    // 穴位护理状态
    acupointCare: {
        acupoints: {
            '足三里': {
                lastUsed: 0,
                cooldown: 60 // 60秒冷却
            },
            '太溪': {
                lastUsed: 0,
                cooldown: 60
            },
            '关元': {
                lastUsed: 0,
                cooldown: 60
            },
            '涌泉': {
                lastUsed: 0,
                cooldown: 60
            }
        },
        totalUses: 0,
        consecutiveDays: 0,
        lastCareDay: null
    }
};

// DOM 元素缓存
const dom = {
    // 状态显示
    levelDisplay: document.getElementById('levelDisplay'),
    expBar: document.getElementById('expBar'),
    expText: document.getElementById('expText'),
    ageDisplay: document.getElementById('ageDisplay'),
    youthValue: document.getElementById('youthValue'),
    dailyRecord: document.getElementById('dailyRecord'),
    // 健康指标
    collagenValue: document.getElementById('collagenValue'),
    antioxidantValue: document.getElementById('antioxidantValue'),
    moistureValue: document.getElementById('moistureValue'),
    energyValue: document.getElementById('energyValue'),
    collagenProgress: document.getElementById('collagenProgress'),
    antioxidantProgress: document.getElementById('antioxidantProgress'),
    moistureProgress: document.getElementById('moistureProgress'),
    energyProgress: document.getElementById('energyProgress'),
    // Canvas
    cellCanvas: document.getElementById('cellCanvas'),
    // 按钮
    collagenBoost: document.getElementById('collagenBoost'),
    antioxidantBoost: document.getElementById('antioxidantBoost'),
    moistureBoost: document.getElementById('moistureBoost'),
    energyBoost: document.getElementById('energyBoost'),
    shareBtn: document.getElementById('shareBtn'),
    leaderboardBtn: document.getElementById('leaderboardBtn'),
    // 任务
    taskList: document.getElementById('taskList'),
    // 弹窗
    achievementModal: document.getElementById('achievementModal'),
    achievementTitle: document.getElementById('achievementTitle'),
    achievementDesc: document.getElementById('achievementDesc'),
    closeAchievement: document.getElementById('closeAchievement'),
    // 穴位相关
    acupointItems: document.querySelectorAll('.acupoint-item')
};

// Canvas 初始化
const ctx = dom.cellCanvas.getContext('2d');
const CANVAS_WIDTH = dom.cellCanvas.width;
const CANVAS_HEIGHT = dom.cellCanvas.height;

// 细胞数据
let cells = [];

// 初始化游戏
function initGame() {
    // 创建初始细胞
    createInitialCells();
    
    // 绑定事件监听
    bindEvents();
    
    // 启动游戏循环
    gameLoop();
    
    // 更新UI显示
    updateUI();
    
    // 检查初始成就
    checkAchievement('dailyLogin', '每日登录', '连续登录游戏，保持细胞健康！');
}

// 创建初始细胞
function createInitialCells() {
    cells = [];
    const initialCellCount = 20;
    
    for (let i = 0; i < initialCellCount; i++) {
        cells.push({
            x: Math.random() * (CANVAS_WIDTH - 100) + 50,
            y: Math.random() * (CANVAS_HEIGHT - 100) + 50,
            size: Math.random() * 10 + 15,
            color: getCellColor(),
            health: Math.random() * 30 + 70, // 70-100健康值
            velocityX: (Math.random() - 0.5) * 0.5,
            velocityY: (Math.random() - 0.5) * 0.5,
            type: getRandomCellType()
        });
    }
}

// 获取细胞颜色
function getCellColor() {
    const baseHue = 340; // 粉红色基调
    const hue = baseHue + (Math.random() - 0.5) * 40;
    const saturation = 70 + Math.random() * 20;
    const lightness = 70 + Math.random() * 15;
    
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

// 获取随机细胞类型
function getRandomCellType() {
    const types = ['normal', 'collagen', 'antioxidant', 'moisture', 'energy'];
    const rand = Math.random();
    
    // 80%概率普通细胞，其他类型各5%
    if (rand < 0.8) return 'normal';
    if (rand < 0.85) return 'collagen';
    if (rand < 0.9) return 'antioxidant';
    if (rand < 0.95) return 'moisture';
    return 'energy';
}

// 绑定事件监听
function bindEvents() {
    // 抗衰老措施按钮
    dom.collagenBoost.addEventListener('click', () => applyAntiAging('collagen'));
    dom.antioxidantBoost.addEventListener('click', () => applyAntiAging('antioxidant'));
    dom.moistureBoost.addEventListener('click', () => applyAntiAging('moisture'));
    dom.energyBoost.addEventListener('click', () => applyAntiAging('energy'));
    
    // 社交分享按钮
    dom.shareBtn.addEventListener('click', shareAchievement);
    dom.leaderboardBtn.addEventListener('click', showLeaderboard);
    
    // 任务点击
    document.querySelectorAll('.task-item input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const taskId = e.target.id;
            handleTaskCompletion(taskId);
        });
    });
    
    // 成就弹窗关闭
    dom.closeAchievement.addEventListener('click', () => {
        dom.achievementModal.classList.remove('active');
    });
    
    // 绑定穴位点击事件
    bindAcupointEvents();
    
    // 启动穴位冷却时间更新循环
    setInterval(updateAcupointCooldowns, 1000);
}

// 应用抗衰老措施
function applyAntiAging(type) {
    const cost = 20; // 每种措施消耗20活力点
    
    if (gameState.resources.vitalityPoints < cost) {
        showNotification('活力点不足！请休息一下恢复活力。');
        return;
    }
    
    // 扣除活力点
    gameState.resources.vitalityPoints -= cost;
    
    // 根据类型提升对应指标
    const boostAmount = 10 + Math.random() * 5; // 10-15的提升值
    gameState.healthIndicators[type] = Math.min(100, gameState.healthIndicators[type] + boostAmount);
    
    // 更新细胞状态
    boostCells(type, boostAmount);
    
    // 增加经验值
    gainExperience(10);
    
    // 更新日常记录
    gameState.resources.dailyTasksCompleted++;
    dom.dailyRecord.textContent = gameState.resources.dailyTasksCompleted;
    
    // 检查任务完成情况
    checkTasks();
    
    // 检查成就
    if (!gameState.achievements.firstCare) {
        checkAchievement('firstCare', '第一次护理', '开始了你的细胞抗衰老之旅！');
    }
    
    // 检查全满健康指标成就
    checkFullHealthAchievement();
    
    // 显示效果动画
    showEffectAnimation(type);
    
    // 更新UI
    updateUI();
}

// 提升细胞状态
function boostCells(type, amount) {
    cells.forEach(cell => {
        // 提升细胞健康值
        cell.health = Math.min(100, cell.health + amount * 0.5);
        
        // 对应类型的细胞获得额外提升
        if (cell.type === type) {
            cell.health = Math.min(100, cell.health + amount * 0.5);
            // 增大细胞尺寸
            cell.size = Math.min(35, cell.size + 1);
        }
    });
}

// 显示效果动画
function showEffectAnimation(type) {
    const centerX = CANVAS_WIDTH / 2;
    const centerY = CANVAS_HEIGHT / 2;
    
    // 创建一个临时效果对象
    const effect = {
        x: centerX,
        y: centerY,
        radius: 10,
        maxRadius: 100,
        opacity: 1,
        color: getTypeColor(type)
    };
    
    // 动画函数
    function animate() {
        if (effect.radius >= effect.maxRadius) return;
        
        ctx.save();
        ctx.globalAlpha = effect.opacity;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
        ctx.strokeStyle = effect.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
        
        // 更新效果参数
        effect.radius += 5;
        effect.opacity = 1 - (effect.radius / effect.maxRadius);
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// 获取类型对应的颜色
function getTypeColor(type) {
    const colors = {
        collagen: '#ff80ab',
        antioxidant: '#66bb6a',
        moisture: '#42a5f5',
        energy: '#ffca28',
        normal: '#90caf9'
    };
    
    return colors[type] || '#90caf9';
}

// 获得经验值
function gainExperience(amount) {
    gameState.exp += amount;
    
    // 检查是否升级
    while (gameState.exp >= gameState.maxExp) {
        levelUp();
    }
}

// 升级
function levelUp() {
    gameState.exp -= gameState.maxExp;
    gameState.level++;
    gameState.maxExp = Math.floor(gameState.maxExp * 1.2);
    
    // 升级奖励
    gameState.resources.vitalityPoints += 50;
    gameState.youthValue = Math.min(100, gameState.youthValue + 10);
    
    // 显示升级提示
    showNotification(`🎉 升级了！现在是${gameState.level}级！`);
    
    // 升级时为所有指标增加一点
    for (let key in gameState.healthIndicators) {
        gameState.healthIndicators[key] = Math.min(100, gameState.healthIndicators[key] + 2);
    }
}

// 检查任务完成情况
function checkTasks() {
    // 检查任务1：完成3次抗衰老措施
    if (gameState.resources.dailyTasksCompleted >= 3 && !gameState.tasks.task1) {
        document.getElementById('task1').checked = true;
        gainExperience(20);
        showNotification('获得任务奖励：20经验值！');
    }
    
    // 检查任务2：保持水分含量80%以上
    if (gameState.healthIndicators.moisture >= 80 && !gameState.tasks.task2) {
        document.getElementById('task2').checked = true;
        gainExperience(15);
        showNotification('获得任务奖励：15经验值！');
    }
}

// 处理任务完成
function handleTaskCompletion(taskId) {
    // 这里可以添加任务完成逻辑
    // 实际游戏中，任务应该是自动完成的，而不是手动勾选
}

// 检查全满健康指标成就
function checkFullHealthAchievement() {
    const allFull = Object.values(gameState.healthIndicators).every(value => value >= 90);
    
    if (allFull && !gameState.achievements.fullHealth) {
        checkAchievement('fullHealth', '健康达人', '所有细胞健康指标都达到了90%以上！');
    }
}

// 检查成就
function checkAchievement(id, title, description) {
    if (gameState.achievements[id]) return;
    
    gameState.achievements[id] = true;
    
    // 显示成就弹窗
    dom.achievementTitle.textContent = title;
    dom.achievementDesc.textContent = description;
    dom.achievementModal.classList.add('active');
    
    // 获得成就奖励
    gainExperience(50);
    gameState.resources.vitalityPoints += 30;
}

// 绑定穴位点击事件
function bindAcupointEvents() {
    dom.acupointItems.forEach(item => {
        item.addEventListener('click', () => handleAcupointClick(item));
    });
}

// 处理穴位点击
function handleAcupointClick(element) {
    const acupointName = element.getAttribute('data-acupoint');
    const effectType = element.getAttribute('data-effect');
    const boostValue = parseInt(element.getAttribute('data-value'));
    
    const currentTime = Date.now() / 1000; // 转换为秒
    const acupointData = gameState.acupointCare.acupoints[acupointName];
    
    // 检查冷却时间
    if (currentTime - acupointData.lastUsed < acupointData.cooldown) {
        showNotification(`穴位冷却中，请等待${Math.ceil(acupointData.cooldown - (currentTime - acupointData.lastUsed))}秒`);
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
    
    // 显示成功信息
    showNotification(`${acupointName}护理成功！${getEffectDescription(effectType, boostValue)}`);
    
    // 添加临时视觉效果
    addVisualFeedback(element);
}

// 应用穴位效果
function applyAcupointEffect(effectType, value) {
    // 提升对应健康指标
    if (gameState.healthIndicators[effectType] !== undefined) {
        gameState.healthIndicators[effectType] = Math.min(100, gameState.healthIndicators[effectType] + value);
        
        // 略微提升青春值
        gameState.youthValue = Math.min(100, gameState.youthValue + Math.floor(value / 2));
        
        // 增加经验值
        gainExperience(value);
    }
}

// 获取效果描述
function getEffectDescription(effectType, value) {
    const descriptions = {
        collagen: `胶原蛋白 +${value}%`,
        antioxidant: `抗氧化力 +${value}%`,
        moisture: `水分含量 +${value}%`,
        energy: `细胞活力 +${value}%`
    };
    
    return descriptions[effectType] || '';
}

// 更新穴位冷却时间显示
function updateAcupointCooldowns() {
    const currentTime = Date.now() / 1000; // 转换为秒
    
    dom.acupointItems.forEach(item => {
        const acupointName = item.getAttribute('data-acupoint');
        const acupointData = gameState.acupointCare.acupoints[acupointName];
        const cooldownElement = document.getElementById(`cooldown-${acupointName}`);
        const cooldownTimeElement = cooldownElement ? cooldownElement.querySelector('span') : null;
        
        if (!cooldownTimeElement) return;
        
        const timeRemaining = Math.ceil(acupointData.cooldown - (currentTime - acupointData.lastUsed));
        
        if (timeRemaining > 0) {
            cooldownTimeElement.textContent = timeRemaining;
            item.style.opacity = '0.5';
            item.style.cursor = 'not-allowed';
        } else {
            cooldownTimeElement.textContent = '0';
            item.style.opacity = '1';
            item.style.cursor = 'pointer';
        }
    });
}

// 检查连续护理天数
function checkConsecutiveDays() {
    const today = new Date().toDateString();
    const lastDay = gameState.acupointCare.lastCareDay;
    
    if (!lastDay) {
        // 首次护理
        gameState.acupointCare.consecutiveDays = 1;
        gameState.acupointCare.lastCareDay = today;
    } else if (lastDay === today) {
        // 同一天内重复护理
        return;
    } else {
        // 检查是否是连续的下一天
        const lastDate = new Date(lastDay);
        const todayDate = new Date(today);
        const dayDiff = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));
        
        if (dayDiff === 1) {
            gameState.acupointCare.consecutiveDays++;
        } else {
            gameState.acupointCare.consecutiveDays = 1;
        }
        
        gameState.acupointCare.lastCareDay = today;
    }
}

// 检查穴位相关成就
function checkAcupointAchievements() {
    // 检查穴位专家成就（使用穴位护理10次）
    if (gameState.acupointCare.totalUses >= 10 && !gameState.achievements.acupointExpert) {
        checkAchievement('acupointExpert', '穴位护理专家', '完成10次穴位护理，掌握了青春守护的秘诀！');
    }
    
    // 检查连续护理成就（连续3天护理）
    if (gameState.acupointCare.consecutiveDays >= 3 && !gameState.achievements.continuousCare) {
        checkAchievement('continuousCare', '持之以恒', '连续3天进行穴位护理，保持青春的关键在于坚持！');
    }
}

// 添加视觉反馈
function addVisualFeedback(element) {
    // 创建粒子效果
    const particleCount = 10;
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.pointerEvents = 'none';
    container.style.zIndex = '10';
    
    element.appendChild(container);
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        const size = Math.random() * 10 + 5;
        const color = `rgba(255, 64, 129, ${Math.random() * 0.5 + 0.5})`;
        
        particle.style.position = 'absolute';
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.background = color;
        particle.style.borderRadius = '50%';
        particle.style.top = '50%';
        particle.style.left = '50%';
        particle.style.transform = 'translate(-50%, -50%)';
        particle.style.opacity = '0';
        particle.style.transition = 'all 0.8s ease';
        
        container.appendChild(particle);
        
        // 触发动画
        setTimeout(() => {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 50 + 20;
            const finalX = Math.cos(angle) * distance;
            const finalY = Math.sin(angle) * distance;
            
            particle.style.transform = `translate(${finalX}px, ${finalY}px)`;
            particle.style.opacity = '1';
            
            // 淡出效果
            setTimeout(() => {
                particle.style.opacity = '0';
            }, 400);
        }, 10);
    }
    
    // 移除容器
    setTimeout(() => {
        element.removeChild(container);
    }, 1000);
}

// 分享成就
function shareAchievement() {
    showNotification('分享功能开发中...');
}

// 显示排行榜
function showLeaderboard() {
    showNotification('排行榜功能开发中...');
}

// 显示通知
function showNotification(message) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.classList.add('notification');
    notification.textContent = message;
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 设置样式
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: 'linear-gradient(135deg, #ff80ab, #ff4081)',
        color: 'white',
        padding: '15px 25px',
        borderRadius: '30px',
        boxShadow: '0 5px 15px rgba(0, 0, 0, 0.2)',
        zIndex: '2000',
        fontWeight: 'bold',
        opacity: '0',
        transform: 'translateX(100%)',
        transition: 'all 0.3s ease'
    });
    
    // 显示通知
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // 3秒后隐藏通知
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        
        // 移除元素
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 更新UI显示
function updateUI() {
    // 更新等级和经验
    dom.levelDisplay.textContent = `Lv.${gameState.level}`;
    dom.expBar.style.width = `${(gameState.exp / gameState.maxExp) * 100}%`;
    dom.expText.textContent = `${gameState.exp}/${gameState.maxExp} EXP`;
    
    // 更新年龄和青春值
    dom.ageDisplay.textContent = `${gameState.age}岁`;
    dom.youthValue.textContent = gameState.youthValue;
    
    // 更新健康指标
    dom.collagenValue.textContent = `${Math.round(gameState.healthIndicators.collagen)}%`;
    dom.antioxidantValue.textContent = `${Math.round(gameState.healthIndicators.antioxidant)}%`;
    dom.moistureValue.textContent = `${Math.round(gameState.healthIndicators.moisture)}%`;
    dom.energyValue.textContent = `${Math.round(gameState.healthIndicators.energy)}%`;
    
    // 更新进度环
    updateProgressRing(dom.collagenProgress, gameState.healthIndicators.collagen);
    updateProgressRing(dom.antioxidantProgress, gameState.healthIndicators.antioxidant);
    updateProgressRing(dom.moistureProgress, gameState.healthIndicators.moisture);
    updateProgressRing(dom.energyProgress, gameState.healthIndicators.energy);
}

// 更新进度环
function updateProgressRing(ring, value) {
    const radius = 35;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;
    
    ring.style.strokeDasharray = `${circumference} ${circumference}`;
    ring.style.strokeDashoffset = offset;
}

// 游戏主循环
function gameLoop() {
    // 绘制细胞
    drawCells();
    
    // 更新细胞状态
    updateCells();
    
    // 缓慢衰老过程
    if (Math.random() < 0.01) {
        ageCells();
    }
    
    // 定期恢复活力点
    if (Math.random() < 0.005) {
        gameState.resources.vitalityPoints = Math.min(200, gameState.resources.vitalityPoints + 1);
    }
    
    // 继续循环
    requestAnimationFrame(gameLoop);
}

// 绘制细胞
function drawCells() {
    // 清空画布
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 绘制背景
    drawBackground();
    
    // 绘制每个细胞
    cells.forEach(cell => {
        drawCell(cell);
    });
}

// 绘制背景
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#f1f8e9');
    gradient.addColorStop(1, '#e8f5e9');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 绘制网格
    drawGrid();
}

// 绘制网格
function drawGrid() {
    ctx.strokeStyle = 'rgba(144, 202, 249, 0.2)';
    ctx.lineWidth = 1;
    
    const gridSize = 30;
    
    // 绘制垂直线
    for (let x = 0; x <= CANVAS_WIDTH; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
        ctx.stroke();
    }
    
    // 绘制水平线
    for (let y = 0; y <= CANVAS_HEIGHT; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
    }
}

// 绘制单个细胞
function drawCell(cell) {
    // 根据健康值调整透明度
    const alpha = Math.max(0.5, cell.health / 100);
    
    // 创建渐变
    const gradient = ctx.createRadialGradient(
        cell.x - cell.size * 0.3, cell.y - cell.size * 0.3, 0,
        cell.x, cell.y, cell.size
    );
    
    // 为不同类型的细胞设置不同的渐变颜色
    const baseColor = getTypeColor(cell.type);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, baseColor);
    
    // 绘制细胞主体
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(cell.x, cell.y, cell.size, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // 绘制细胞边框
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    
    // 绘制细胞内部结构
    drawCellStructure(cell);
}

// 绘制细胞内部结构
function drawCellStructure(cell) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    
    // 绘制细胞核
    const nucleusSize = cell.size * 0.4;
    ctx.beginPath();
    ctx.arc(cell.x, cell.y, nucleusSize, 0, Math.PI * 2);
    ctx.fill();
    
    // 为不同类型的细胞添加特殊标记
    if (cell.type !== 'normal') {
        drawCellTypeMark(cell);
    }
    
    ctx.restore();
}

// 绘制细胞类型标记
function drawCellTypeMark(cell) {
    ctx.globalAlpha = 0.5;
    
    switch (cell.type) {
        case 'collagen':
            // 绘制胶原蛋白标记（三条线）
            ctx.strokeStyle = '#ff80ab';
            ctx.lineWidth = 2;
            for (let i = 0; i < 3; i++) {
                const angle = (i * Math.PI * 2) / 3;
                const x1 = cell.x + Math.cos(angle) * (cell.size * 0.6);
                const y1 = cell.y + Math.sin(angle) * (cell.size * 0.6);
                const x2 = cell.x + Math.cos(angle) * (cell.size * 0.8);
                const y2 = cell.y + Math.sin(angle) * (cell.size * 0.8);
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }
            break;
        
        case 'antioxidant':
            // 绘制抗氧化标记（六边形）
            ctx.strokeStyle = '#66bb6a';
            ctx.lineWidth = 2;
            drawHexagon(cell.x, cell.y, cell.size * 0.7);
            break;
        
        case 'moisture':
            // 绘制水分标记（水滴）
            ctx.strokeStyle = '#42a5f5';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cell.x, cell.y - cell.size * 0.2, cell.size * 0.4, 0, Math.PI, true);
            ctx.lineTo(cell.x, cell.y + cell.size * 0.3);
            ctx.closePath();
            ctx.stroke();
            break;
        
        case 'energy':
            // 绘制能量标记（星形）
            ctx.strokeStyle = '#ffca28';
            ctx.lineWidth = 2;
            drawStar(cell.x, cell.y, cell.size * 0.7, 5);
            break;
    }
}

// 绘制六边形
function drawHexagon(x, y, radius) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI * 2) / 6 - Math.PI / 2;
        const x1 = x + Math.cos(angle) * radius;
        const y1 = y + Math.sin(angle) * radius;
        
        if (i === 0) {
            ctx.moveTo(x1, y1);
        } else {
            ctx.lineTo(x1, y1);
        }
    }
    ctx.closePath();
    ctx.stroke();
}

// 绘制星形
function drawStar(x, y, radius, points) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
        const angle = (i * Math.PI) / points - Math.PI / 2;
        const r = i % 2 === 0 ? radius : radius * 0.5;
        const x1 = x + Math.cos(angle) * r;
        const y1 = y + Math.sin(angle) * r;
        
        if (i === 0) {
            ctx.moveTo(x1, y1);
        } else {
            ctx.lineTo(x1, y1);
        }
    }
    ctx.closePath();
    ctx.stroke();
}

// 更新细胞状态
function updateCells() {
    cells.forEach(cell => {
        // 更新位置
        cell.x += cell.velocityX;
        cell.y += cell.velocityY;
        
        // 边界检测
        if (cell.x - cell.size < 0 || cell.x + cell.size > CANVAS_WIDTH) {
            cell.velocityX = -cell.velocityX;
            cell.x = Math.max(cell.size, Math.min(CANVAS_WIDTH - cell.size, cell.x));
        }
        
        if (cell.y - cell.size < 0 || cell.y + cell.size > CANVAS_HEIGHT) {
            cell.velocityY = -cell.velocityY;
            cell.y = Math.max(cell.size, Math.min(CANVAS_HEIGHT - cell.size, cell.y));
        }
        
        // 随机改变方向（微小）
        cell.velocityX += (Math.random() - 0.5) * 0.1;
        cell.velocityY += (Math.random() - 0.5) * 0.1;
        
        // 限制速度
        const maxSpeed = 0.8;
        const speed = Math.sqrt(cell.velocityX * cell.velocityX + cell.velocityY * cell.velocityY);
        if (speed > maxSpeed) {
            cell.velocityX = (cell.velocityX / speed) * maxSpeed;
            cell.velocityY = (cell.velocityY / speed) * maxSpeed;
        }
        
        // 根据健康指标调整细胞健康值
        adjustCellHealth(cell);
    });
}

// 根据健康指标调整细胞健康值
function adjustCellHealth(cell) {
    // 基础健康衰减
    cell.health = Math.max(10, cell.health - 0.005);
    
    // 根据对应指标提升健康值
    if (cell.type === 'collagen') {
        cell.health = Math.min(100, cell.health + gameState.healthIndicators.collagen * 0.001);
    } else if (cell.type === 'antioxidant') {
        cell.health = Math.min(100, cell.health + gameState.healthIndicators.antioxidant * 0.001);
    } else if (cell.type === 'moisture') {
        cell.health = Math.min(100, cell.health + gameState.healthIndicators.moisture * 0.001);
    } else if (cell.type === 'energy') {
        cell.health = Math.min(100, cell.health + gameState.healthIndicators.energy * 0.001);
    } else {
        // 普通细胞综合所有指标
        const avgHealth = (gameState.healthIndicators.collagen + 
                          gameState.healthIndicators.antioxidant + 
                          gameState.healthIndicators.moisture + 
                          gameState.healthIndicators.energy) / 4;
        cell.health = Math.min(100, cell.health + avgHealth * 0.001);
    }
}

// 细胞衰老过程
function ageCells() {
    // 随机选择一些细胞进行衰老
    const cellsToAge = Math.floor(cells.length * 0.1);
    
    for (let i = 0; i < cellsToAge; i++) {
        const randomIndex = Math.floor(Math.random() * cells.length);
        const cell = cells[randomIndex];
        
        // 健康值下降
        cell.health = Math.max(10, cell.health - 2);
        
        // 细胞尺寸略微缩小
        cell.size = Math.max(10, cell.size - 0.2);
    }
    
    // 整体年龄缓慢增长
    if (Math.random() < 0.001) {
        gameState.age += 0.1;
        dom.ageDisplay.textContent = `${gameState.age.toFixed(1)}岁`;
        
        // 年龄增长导致青春值下降
        gameState.youthValue = Math.max(0, gameState.youthValue - 0.1);
        dom.youthValue.textContent = Math.round(gameState.youthValue);
    }
}

// 启动游戏
window.addEventListener('load', initGame);