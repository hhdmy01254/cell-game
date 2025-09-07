// 细胞器连连看游戏 - 核心逻辑

// 游戏状态
const gameState = {
    board: [],
    selectedCards: [],
    matchedPairs: 0,
    totalPairs: 18,
    score: 0,
    timeLeft: 60,
    level: 1,
    timerInterval: null,
    isPaused: false,
    isMuted: false,
    hintsUsed: 0,
    gameStarted: false,
    // 艾宾浩斯记忆相关状态
    memoryData: {}, // 存储每个细胞器的记忆数据
    currentSessionStartTime: null,
    reviewReminders: [] // 记录需要复习的细胞器和时间
};

// 细胞器数据（使用SVG图标）
const organelles = [
    {
        id: 'nucleus',
        name: '细胞核',
        description: '细胞的控制中心，包含遗传物质DNA，控制细胞的生长、代谢和繁殖。',
        icon: `<svg viewBox="0 0 100 100" width="80" height="80">
            <circle cx="50" cy="50" r="40" fill="#4361ee" />
            <circle cx="50" cy="50" r="15" fill="#3a0ca3" />
            <path d="M50 35 L50 65 M35 50 L65 50" stroke="#7209b7" stroke-width="5" stroke-linecap="round" />
        </svg>`
    },
    {
        id: 'mitochondria',
        name: '线粒体',
        description: '细胞的能量工厂，通过呼吸作用将食物转化为能量（ATP）。',
        icon: `<svg viewBox="0 0 100 100" width="80" height="80">
            <path d="M30 50 Q50 20 70 50 Q50 80 30 50" fill="#f94144" stroke="#d90429" stroke-width="3" />
            <path d="M35 50 Q50 30 65 50 Q50 70 35 50" fill="none" stroke="#ff7b25" stroke-width="2" />
            <path d="M40 50 Q50 40 60 50 Q50 60 40 50" fill="none" stroke="#f9c74f" stroke-width="2" />
        </svg>`
    },
    {
        id: 'ribosome',
        name: '核糖体',
        description: '蛋白质合成的场所，将mRNA翻译成蛋白质。',
        icon: `<svg viewBox="0 0 100 100" width="80" height="80">
            <circle cx="50" cy="50" r="35" fill="#2a9d8f" />
            <circle cx="50" cy="50" r="20" fill="#264653" />
            <circle cx="35" cy="35" r="8" fill="#e9c46a" />
            <circle cx="65" cy="35" r="8" fill="#e9c46a" />
            <circle cx="35" cy="65" r="8" fill="#e9c46a" />
            <circle cx="65" cy="65" r="8" fill="#e9c46a" />
        </svg>`
    },
    {
        id: 'endoplasmic_reticulum',
        name: '内质网',
        description: '参与蛋白质和脂质的合成与运输，有粗面和滑面两种类型。',
        icon: `<svg viewBox="0 0 100 100" width="80" height="80">
            <path d="M20 30 L80 30 L80 70 L20 70 Z" fill="#f72585" stroke="#b5179e" stroke-width="3" stroke-dasharray="5,3" />
            <path d="M30 40 L70 40 M30 50 L70 50 M30 60 L70 60" stroke="#4cc9f0" stroke-width="2" />
            <circle cx="35" cy="30" r="5" fill="#4cc9f0" />
            <circle cx="65" cy="30" r="5" fill="#4cc9f0" />
            <circle cx="35" cy="70" r="5" fill="#4cc9f0" />
            <circle cx="65" cy="70" r="5" fill="#4cc9f0" />
        </svg>`
    },
    {
        id: 'golgi_apparatus',
        name: '高尔基体',
        description: '对蛋白质进行加工、分类和包装，然后运送到细胞的特定位置。',
        icon: `<svg viewBox="0 0 100 100" width="80" height="80">
            <rect x="25" y="25" width="50" height="15" rx="3" fill="#7209b7" />
            <rect x="30" y="45" width="40" height="15" rx="3" fill="#7209b7" />
            <rect x="35" y="65" width="30" height="15" rx="3" fill="#7209b7" />
            <path d="M50 40 L50 45 M50 60 L50 65" stroke="#f72585" stroke-width="3" />
            <circle cx="75" cy="32" r="5" fill="#f72585" />
            <circle cx="5" cy="72" r="5" fill="#f72585" />
        </svg>`
    },
    {
        id: 'lysosome',
        name: '溶酶体',
        description: '含有消化酶，分解多余或受损的细胞器，以及吞噬的病毒和细菌。',
        icon: `<svg viewBox="0 0 100 100" width="80" height="80">
            <circle cx="50" cy="50" r="35" fill="#f8961e" stroke="#d62828" stroke-width="3" />
            <path d="M30 30 L70 70 M30 70 L70 30" stroke="#d62828" stroke-width="4" stroke-linecap="round" />
            <circle cx="40" cy="40" r="5" fill="#d62828" />
            <circle cx="60" cy="60" r="5" fill="#d62828" />
        </svg>`
    },
    {
        id: 'chloroplast',
        name: '叶绿体',
        description: '植物细胞中进行光合作用的场所，将光能转化为化学能。',
        icon: `<svg viewBox="0 0 100 100" width="80" height="80">
            <polygon points="50 15, 85 50, 50 85, 15 50" fill="#43aa8b" stroke="#277da1" stroke-width="3" />
            <path d="M30 50 L70 50 M50 30 L50 70 M25 35 L75 65 M25 65 L75 35" stroke="#277da1" stroke-width="2" />
            <circle cx="50" cy="50" r="10" fill="#f9c74f" />
        </svg>`
    },
    {
        id: 'vacuole',
        name: '液泡',
        description: '储存水分、营养物质和废物，维持细胞的渗透压和形状。',
        icon: `<svg viewBox="0 0 100 100" width="80" height="80">
            <rect x="20" y="20" width="60" height="60" rx="10" fill="#48cae4" stroke="#023e8a" stroke-width="3" />
            <path d="M20 40 L80 40 M20 60 L80 60" stroke="#023e8a" stroke-width="2" stroke-dasharray="4,2" />
            <path d="M40 20 L40 80 M60 20 L60 80" stroke="#023e8a" stroke-width="2" stroke-dasharray="4,2" />
        </svg>`
    },
    {
        id: 'cytoskeleton',
        name: '细胞骨架',
        description: '由蛋白质纤维组成的网络，维持细胞形状并参与细胞运动。',
        icon: `<svg viewBox="0 0 100 100" width="80" height="80">
            <path d="M20 20 L80 80" stroke="#90be6d" stroke-width="3" stroke-linecap="round" />
            <path d="M20 50 L80 50" stroke="#90be6d" stroke-width="3" stroke-linecap="round" />
            <path d="M20 80 L80 20" stroke="#90be6d" stroke-width="3" stroke-linecap="round" />
            <path d="M50 20 L50 80" stroke="#90be6d" stroke-width="3" stroke-linecap="round" />
            <circle cx="20" cy="20" r="5" fill="#43aa8b" />
            <circle cx="80" cy="80" r="5" fill="#43aa8b" />
            <circle cx="20" cy="80" r="5" fill="#43aa8b" />
            <circle cx="80" cy="20" r="5" fill="#43aa8b" />
            <circle cx="50" cy="50" r="5" fill="#43aa8b" />
        </svg>`
    }
];

// DOM元素引用
const elements = {
    board: null,
    timer: null,
    score: null,
    level: null,
    remaining: null,
    organelleInfo: null,
    restartBtn: null,
    hintBtn: null,
    pauseBtn: null,
    muteBtn: null,
    resultModal: null,
    resultTitle: null,
    resultScore: null,
    resultTime: null,
    resultLevel: null,
    nextLevelBtn: null,
    restartGameBtn: null,
    pauseModal: null,
    resumeBtn: null,
    // 艾宾浩斯记忆相关UI元素
    memoryReport: null,
    reviewReminder: null
};

// 艾宾浩斯记忆曲线的复习时间间隔（分钟）
const EBBINGHAUS_INTERVALS = [1, 5, 30, 120, 240, 480, 720, 1440]; // 1分钟, 5分钟, 30分钟, 2小时, 4小时, 8小时, 12小时, 24小时

// 初始化游戏
function initGame() {
    // 获取DOM元素
    elements.board = document.getElementById('board');
    elements.timer = document.getElementById('timer');
    elements.score = document.getElementById('score');
    elements.level = document.getElementById('level');
    elements.remaining = document.getElementById('remaining');
    elements.organelleInfo = document.getElementById('organelle-info');
    elements.restartBtn = document.getElementById('restart-btn');
    elements.hintBtn = document.getElementById('hint-btn');
    elements.pauseBtn = document.getElementById('pause-btn');
    elements.muteBtn = document.getElementById('mute-btn');
    elements.resultModal = document.getElementById('result-modal');
    elements.resultTitle = document.getElementById('result-title');
    elements.resultScore = document.getElementById('result-score');
    elements.resultTime = document.getElementById('result-time');
    elements.resultLevel = document.getElementById('result-level');
    elements.nextLevelBtn = document.getElementById('next-level-btn');
    elements.restartGameBtn = document.getElementById('restart-game-btn');
    elements.pauseModal = document.getElementById('pause-modal');
    elements.resumeBtn = document.getElementById('resume-btn');
    
    // 创建并添加艾宾浩斯记忆相关UI元素
    createMemoryUIElements();

    // 添加事件监听器
    elements.restartBtn.addEventListener('click', restartGame);
    elements.hintBtn.addEventListener('click', showHint);
    elements.pauseBtn.addEventListener('click', togglePause);
    elements.muteBtn.addEventListener('click', toggleMute);
    elements.nextLevelBtn.addEventListener('click', nextLevel);
    elements.restartGameBtn.addEventListener('click', restartGame);
    elements.resumeBtn.addEventListener('click', togglePause);

    // 调整游戏板大小
    resizeBoard();
    window.addEventListener('resize', resizeBoard);

    // 初始化游戏状态
    resetGameState();
    initializeMemoryData();
    createBoard();

    // 显示初始细胞器信息
    updateOrganelleInfo(null);
    
    // 加载保存的记忆数据
    loadMemoryData();
    
    // 检查需要复习的细胞器
    checkReviewReminders();
}

// 创建艾宾浩斯记忆相关UI元素
function createMemoryUIElements() {
    const gameContainer = document.querySelector('.game-container');
    
    // 创建记忆报告区域
    const memorySection = document.createElement('div');
    memorySection.className = 'memory-section';
    
    const memoryTitle = document.createElement('h3');
    memoryTitle.textContent = '🧠 记忆进度';
    
    elements.memoryReport = document.createElement('div');
    elements.memoryReport.className = 'memory-report';
    elements.memoryReport.innerHTML = '<p>游戏开始后将显示您的记忆进度...</p>';
    
    elements.reviewReminder = document.createElement('div');
    elements.reviewReminder.className = 'review-reminder';
    
    memorySection.appendChild(memoryTitle);
    memorySection.appendChild(elements.memoryReport);
    memorySection.appendChild(elements.reviewReminder);
    
    // 将记忆区域添加到游戏容器中
    gameContainer.appendChild(memorySection);
}

// 初始化记忆数据
function initializeMemoryData() {
    organelles.forEach(organelle => {
        if (!gameState.memoryData[organelle.id]) {
            gameState.memoryData[organelle.id] = {
                id: organelle.id,
                name: organelle.name,
                familiarity: 0, // 熟悉度 (0-100)
                lastReviewed: null,
                reviewCount: 0,
                correctMatches: 0,
                totalAttempts: 0,
                lastMatchTime: null, // 上次匹配成功所需时间
                nextReviewTime: null
            };
        }
    });
}

// 保存记忆数据到本地存储
function saveMemoryData() {
    try {
        localStorage.setItem('cellOrganelleMemoryData', JSON.stringify(gameState.memoryData));
    } catch (e) {
        console.error('无法保存记忆数据:', e);
    }
}

// 从本地存储加载记忆数据
function loadMemoryData() {
    try {
        const savedData = localStorage.getItem('cellOrganelleMemoryData');
        if (savedData) {
            const parsedData = JSON.parse(savedData);
            // 合并保存的数据，确保所有细胞器都有数据
            organelles.forEach(organelle => {
                if (parsedData[organelle.id]) {
                    gameState.memoryData[organelle.id] = parsedData[organelle.id];
                }
            });
            updateMemoryReport();
        }
    } catch (e) {
        console.error('无法加载记忆数据:', e);
    }
}

// 根据艾宾浩斯曲线计算下一次复习时间
function calculateNextReviewTime(reviewCount) {
    const now = new Date();
    const intervalIndex = Math.min(reviewCount, EBBINGHAUS_INTERVALS.length - 1);
    const minutesToAdd = EBBINGHAUS_INTERVALS[intervalIndex];
    const nextReview = new Date(now.getTime() + minutesToAdd * 60000);
    return nextReview;
}

// 检查需要复习的细胞器
function checkReviewReminders() {
    const now = new Date();
    const dueForReview = [];
    
    Object.values(gameState.memoryData).forEach(data => {
        if (data.nextReviewTime && new Date(data.nextReviewTime) <= now) {
            dueForReview.push(data);
        }
    });
    
    if (dueForReview.length > 0) {
        const reminderText = `⏰ 您有 ${dueForReview.length} 个细胞器需要复习：\n${dueForReview.map(item => item.name).join('、')}`;
        showReviewReminder(reminderText);
    }
}

// 显示复习提醒
function showReviewReminder(message) {
    elements.reviewReminder.textContent = message;
    elements.reviewReminder.classList.add('active');
    
    setTimeout(() => {
        elements.reviewReminder.classList.remove('active');
    }, 5000);
}

// 更新记忆报告
function updateMemoryReport() {
    let reportHTML = '<div class="memory-stats">';
    let totalFamiliarity = 0;
    let masteredCount = 0;
    
    // 按熟悉度排序细胞器
    const sortedOrganelles = Object.values(gameState.memoryData)
        .sort((a, b) => b.familiarity - a.familiarity);
    
    sortedOrganelles.forEach(data => {
        totalFamiliarity += data.familiarity;
        if (data.familiarity >= 90) masteredCount++;
        
        reportHTML += `
            <div class="memory-item">
                <span class="organelle-name">${data.name}</span>
                <div class="familiarity-bar">
                    <div class="familiarity-fill" style="width: ${data.familiarity}%" data-familiarity="${data.familiarity}"></div>
                </div>
                <span class="familiarity-percentage">${Math.round(data.familiarity)}%</span>
            </div>
        `;
    });
    
    const averageFamiliarity = organelles.length > 0 ? totalFamiliarity / organelles.length : 0;
    
    reportHTML += `</div>
    <div class="memory-summary">
        <p>📊 平均熟悉度：${Math.round(averageFamiliarity)}%</p>
        <p>🏆 已掌握：${masteredCount}/${organelles.length}</p>
    </div>`;
    
    elements.memoryReport.innerHTML = reportHTML;
}

// 更新细胞器记忆数据
function updateOrganelleMemory(organelleId, isCorrect, matchTime = 0) {
    const memoryData = gameState.memoryData[organelleId];
    if (!memoryData) return;
    
    memoryData.totalAttempts++;
    if (isCorrect) {
        memoryData.correctMatches++;
        memoryData.lastMatchTime = matchTime;
        memoryData.reviewCount++;
        memoryData.lastReviewed = new Date().toISOString();
        
        // 根据匹配速度和复习次数更新熟悉度
        const accuracyBonus = (memoryData.correctMatches / memoryData.totalAttempts) * 50;
        const speedBonus = Math.max(0, 30 - Math.min(30, matchTime / 1000)); // 匹配速度越快，加分越多
        const reviewBonus = Math.min(20, memoryData.reviewCount * 2.5); // 复习次数越多，加分越多
        
        memoryData.familiarity = Math.min(100, accuracyBonus + speedBonus + reviewBonus);
        
        // 计算下一次复习时间
        if (memoryData.familiarity < 90) {
            memoryData.nextReviewTime = calculateNextReviewTime(memoryData.reviewCount).toISOString();
        } else {
            memoryData.nextReviewTime = null; // 熟悉度达到90%以上，视为已掌握
        }
    } else {
        // 匹配错误，降低熟悉度
        memoryData.familiarity = Math.max(0, memoryData.familiarity - 5);
    }
    
    // 保存数据并更新报告
    saveMemoryData();
    updateMemoryReport();
}

// 根据记忆数据获取细胞器权重（用于生成游戏板）
function getOrganelleWeights() {
    const weights = {};
    
    organelles.forEach(organelle => {
        const memoryData = gameState.memoryData[organelle.id];
        // 熟悉度越低，权重越高，越容易出现在游戏板上
        const familiarityFactor = 1 - (memoryData.familiarity / 100);
        
        // 检查是否需要复习
        let reviewFactor = 1;
        if (memoryData.nextReviewTime && new Date(memoryData.nextReviewTime) <= new Date()) {
            reviewFactor = 2; // 需要复习的细胞器权重翻倍
        }
        
        weights[organelle.id] = familiarityFactor * reviewFactor;
    });
    
    return weights;
}

// 重置游戏状态
function resetGameState() {
    gameState.board = [];
    gameState.selectedCards = [];
    gameState.matchedPairs = 0;
    gameState.score = 0;
    gameState.timeLeft = 60 + (gameState.level - 1) * 10;
    gameState.isPaused = false;
    gameState.isMuted = false;
    gameState.hintsUsed = 0;
    gameState.gameStarted = false;
    gameState.currentSessionStartTime = null;

    // 更新UI显示
    updateGameStats();

    // 清除定时器
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }

    // 隐藏模态框
    elements.resultModal.classList.remove('active');
    elements.pauseModal.classList.remove('active');
}

// 创建游戏板
function createBoard() {
    elements.board.innerHTML = '';
    gameState.board = [];

    // 获取细胞器权重
    const organelleWeights = getOrganelleWeights();
    
    // 为每种细胞器创建两个副本，根据权重调整出现频率
    let organellePairs = [];
    
    // 确保每个细胞器至少出现一次
    organelles.forEach(organelle => {
        organellePairs.push({...organelle, pairId: 1});
        organellePairs.push({...organelle, pairId: 2});
    });

    // 随机打乱细胞器
    organellePairs = shuffleArray(organellePairs);

    // 创建游戏板单元格
    for (let i = 0; i < 36; i++) {
        const cell = document.createElement('div');
        cell.className = 'card';
        cell.dataset.index = i;
        
        // 设置细胞器数据
        const organelle = organellePairs[i];
        cell.dataset.organelleId = organelle.id;
        
        // 创建细胞器图标
        const iconContainer = document.createElement('div');
        iconContainer.className = 'card-icon';
        iconContainer.innerHTML = organelle.icon;
        
        cell.appendChild(iconContainer);
        elements.board.appendChild(cell);
        
        // 添加点击事件
        cell.addEventListener('click', () => handleCardClick(cell, i));
        
        // 添加到游戏板数据
        gameState.board.push({
            element: cell,
            organelle: organelle,
            matched: false,
            selected: false,
            row: Math.floor(i / 6),
            col: i % 6
        });
    }
}

// 处理卡牌点击
function handleCardClick(cell, index) {
    // 如果游戏未开始，启动计时器
    if (!gameState.gameStarted) {
        startTimer();
        gameState.gameStarted = true;
        gameState.currentSessionStartTime = new Date();
    }

    // 如果游戏暂停，忽略点击
    if (gameState.isPaused) return;

    const card = gameState.board[index];
    
    // 忽略已匹配或已选中的卡牌
    if (card.matched || card.selected) return;

    // 如果已经选择了两张卡牌，忽略点击
    if (gameState.selectedCards.length >= 2) return;

    // 选中当前卡牌
    selectCard(card, index);
    
    // 更新细胞器信息
    updateOrganelleInfo(card.organelle);

    // 如果选择了两张卡牌，检查是否匹配
    if (gameState.selectedCards.length === 2) {
        setTimeout(() => checkMatch(), 500);
    }
}

function selectCard(card, index) {
    card.selected = true;
    card.element.classList.add('selected');
    gameState.selectedCards.push({card, index});
}

// 取消选中卡牌
function deselectCards() {
    gameState.selectedCards.forEach(({card}) => {
        card.selected = false;
        card.element.classList.remove('selected');
    });
    gameState.selectedCards = [];
    
    // 恢复细胞器信息显示
    updateOrganelleInfo(null);
}

// 检查是否匹配
function checkMatch() {
    const [card1, card2] = gameState.selectedCards.map(item => item.card);
    const [index1, index2] = gameState.selectedCards.map(item => item.index);
    
    // 检查是否是相同的细胞器
    if (card1.organelle.id === card2.organelle.id) {
        // 检查连接路径是否有效
        if (isPathValid(index1, index2)) {
            // 匹配成功
            const matchTime = new Date() - gameState.currentSessionStartTime;
            matchCards(card1, card2, matchTime);
        } else {
            // 路径无效，取消选中
            showInvalidPathAnimation(card1.element, card2.element);
            setTimeout(deselectCards, 1000);
        }
    } else {
        // 不匹配，取消选中
        showMismatchAnimation(card1.element, card2.element);
        // 更新记忆数据（匹配错误）
        updateOrganelleMemory(card1.organelle.id, false);
        updateOrganelleMemory(card2.organelle.id, false);
        setTimeout(deselectCards, 1000);
    }
}

// 检查连接路径是否有效
function isPathValid(index1, index2) {
    const card1 = gameState.board[index1];
    const card2 = gameState.board[index2];
    
    // 直接相连（横向或纵向相邻）
    if (isAdjacent(card1.row, card1.col, card2.row, card2.col)) {
        return true;
    }
    
    // 一条直线连接
    if (hasDirectLine(card1.row, card1.col, card2.row, card2.col)) {
        return true;
    }
    
    // 两条直线连接（一个拐角）
    if (hasOneCornerPath(card1.row, card1.col, card2.row, card2.col)) {
        return true;
    }
    
    // 三条直线连接（两个拐角）
    if (hasTwoCornerPath(card1.row, card1.col, card2.row, card2.col)) {
        return true;
    }
    
    return false;
}

// 检查两个位置是否相邻
function isAdjacent(row1, col1, row2, col2) {
    const rowDiff = Math.abs(row1 - row2);
    const colDiff = Math.abs(col1 - col2);
    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
}

// 检查是否有直接直线连接
function hasDirectLine(row1, col1, row2, col2) {
    // 如果不在同一行或同一列，不能直接连接
    if (row1 !== row2 && col1 !== col2) {
        return false;
    }
    
    // 检查路径上的所有卡牌是否都已匹配
    if (row1 === row2) {
        // 同一行
        const minCol = Math.min(col1, col2);
        const maxCol = Math.max(col1, col2);
        for (let col = minCol + 1; col < maxCol; col++) {
            const index = row1 * 6 + col;
            if (!gameState.board[index].matched) {
                return false;
            }
        }
    } else {
        // 同一列
        const minRow = Math.min(row1, row2);
        const maxRow = Math.max(row1, row2);
        for (let row = minRow + 1; row < maxRow; row++) {
            const index = row * 6 + col1;
            if (!gameState.board[index].matched) {
                return false;
            }
        }
    }
    
    return true;
}

// 检查是否有一个拐角的路径
function hasOneCornerPath(row1, col1, row2, col2) {
    // 尝试在两个位置之间寻找一个中间点
    // 中间点1：(row1, col2)
    if (isPathClear(row1, col1, row1, col2) && isPathClear(row1, col2, row2, col2)) {
        return true;
    }
    
    // 中间点2：(row2, col1)
    if (isPathClear(row1, col1, row2, col1) && isPathClear(row2, col1, row2, col2)) {
        return true;
    }
    
    return false;
}

// 检查是否有两个拐角的路径
function hasTwoCornerPath(row1, col1, row2, col2) {
    // 尝试所有可能的中间点
    for (let row = 0; row < 6; row++) {
        if (row !== row1 && row !== row2) {
            // 路径：(row1, col1) -> (row, col1) -> (row, col2) -> (row2, col2)
            if (isPathClear(row1, col1, row, col1) && isPathClear(row, col1, row, col2) && isPathClear(row, col2, row2, col2)) {
                return true;
            }
        }
    }
    
    for (let col = 0; col < 6; col++) {
        if (col !== col1 && col !== col2) {
            // 路径：(row1, col1) -> (row1, col) -> (row2, col) -> (row2, col2)
            if (isPathClear(row1, col1, row1, col) && isPathClear(row1, col, row2, col) && isPathClear(row2, col, row2, col2)) {
                return true;
            }
        }
    }
    
    return false;
}

function isPathClear(row1, col1, row2, col2) {
    if (row1 === row2 && col1 === col2) {
        return true;
    }
    
    if (row1 === row2) {
        // 同一行
        const minCol = Math.min(col1, col2);
        const maxCol = Math.max(col1, col2);
        for (let col = minCol; col <= maxCol; col++) {
            const index = row1 * 6 + col;
            // 跳过起点和终点
            if ((row1 === row2 && col === col1) || (row1 === row2 && col === col2)) {
                continue;
            }
            if (!gameState.board[index].matched) {
                return false;
            }
        }
    } else {
        // 同一列
        const minRow = Math.min(row1, row2);
        const maxRow = Math.max(row1, row2);
        for (let row = minRow; row <= maxRow; row++) {
            const index = row * 6 + col1;
            // 跳过起点和终点
            if ((row === row1 && col1 === col1) || (row === row2 && col1 === col1)) {
                continue;
            }
            if (!gameState.board[index].matched) {
                return false;
            }
        }
    }
    
    return true;
}

// 匹配卡牌
function matchCards(card1, card2, matchTime) {
    // 标记为已匹配
    card1.matched = true;
    card2.matched = true;
    
    // 添加匹配动画
    card1.element.classList.add('matched', 'match-animation');
    card2.element.classList.add('matched', 'match-animation');
    
    // 移除选中状态
    card1.element.classList.remove('selected');
    card2.element.classList.remove('selected');
    
    // 清空选中的卡牌
    gameState.selectedCards = [];
    
    // 增加匹配对数量
    gameState.matchedPairs++;
    
    // 增加分数
    const baseScore = 100;
    const timeBonus = Math.floor(gameState.timeLeft / 10) * 10;
    const levelBonus = (gameState.level - 1) * 50;
    const totalScore = baseScore + timeBonus + levelBonus;
    gameState.score += totalScore;
    
    // 更新游戏统计
    updateGameStats();
    
    // 显示匹配特效
    showMatchEffect(card1.element, card2.element);
    
    // 更新记忆数据
    updateOrganelleMemory(card1.organelle.id, true, matchTime);
    
    // 检查是否完成关卡
    if (gameState.matchedPairs === gameState.totalPairs) {
        finishLevel(true);
    }
    
    // 恢复细胞器信息显示
    updateOrganelleInfo(null);
}

// 开始计时器
function startTimer() {
    gameState.timerInterval = setInterval(() => {
        if (!gameState.isPaused) {
            gameState.timeLeft--;
            updateGameStats();
            
            // 检查时间是否用完
            if (gameState.timeLeft <= 0) {
                finishLevel(false);
            }
        }
    }, 1000);
}

// 更新游戏统计
function updateGameStats() {
    elements.timer.textContent = gameState.timeLeft;
    elements.score.textContent = gameState.score;
    elements.level.textContent = gameState.level;
    elements.remaining.textContent = gameState.totalPairs * 2 - gameState.matchedPairs * 2;
}

// 显示提示
function showHint() {
    if (gameState.isPaused || gameState.matchedPairs === gameState.totalPairs) {
        return;
    }
    
    // 增加提示使用次数
    gameState.hintsUsed++;
    
    // 寻找可匹配的卡牌对
    for (let i = 0; i < gameState.board.length; i++) {
        const card1 = gameState.board[i];
        if (card1.matched) continue;
        
        for (let j = i + 1; j < gameState.board.length; j++) {
            const card2 = gameState.board[j];
            if (card2.matched) continue;
            
            if (card1.organelle.id === card2.organelle.id && isPathValid(i, j)) {
                // 为这对卡牌添加提示动画
                card1.element.classList.add('hint-animation');
                card2.element.classList.add('hint-animation');
                
                // 3秒后移除提示动画
                setTimeout(() => {
                    card1.element.classList.remove('hint-animation');
                    card2.element.classList.remove('hint-animation');
                }, 3000);
                
                // 扣除提示分数
                gameState.score = Math.max(0, gameState.score - 20);
                updateGameStats();
                
                return;
            }
        }
    }
}

// 暂停/继续游戏
function togglePause() {
    if (!gameState.gameStarted) return;
    
    gameState.isPaused = !gameState.isPaused;
    
    if (gameState.isPaused) {
        elements.pauseModal.classList.add('active');
        elements.pauseBtn.textContent = '继续';
    } else {
        elements.pauseModal.classList.remove('active');
        elements.pauseBtn.textContent = '暂停';
    }
}

// 静音/取消静音
function toggleMute() {
    gameState.isMuted = !gameState.isMuted;
    elements.muteBtn.textContent = gameState.isMuted ? '取消静音' : '静音';
    
    // 这里可以添加音效控制逻辑
}

// 完成关卡
function finishLevel(isSuccess) {
    // 停止计时器
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
    
    // 更新结果信息
    elements.resultTitle.textContent = isSuccess ? '🎉 恭喜过关！' : '⏱️ 时间到！';
    elements.resultScore.textContent = gameState.score;
    elements.resultTime.textContent = 60 + (gameState.level - 1) * 10 - gameState.timeLeft;
    elements.resultLevel.textContent = gameState.level;
    
    // 显示结果模态框
    elements.resultModal.classList.add('active');
    
    // 如果成功，启用下一关按钮
    elements.nextLevelBtn.disabled = !isSuccess;
}

// 下一关
function nextLevel() {
    gameState.level++;
    resetGameState();
    createBoard();
}

// 重新开始游戏
function restartGame() {
    gameState.level = 1;
    resetGameState();
    createBoard();
}

// 更新细胞器信息显示
function updateOrganelleInfo(organelle) {
    if (!organelle) {
        elements.organelleInfo.innerHTML = `
            <div class="info-icon">🧬</div>
            <h4>选择一个细胞器</h4>
            <p>点击游戏板上的细胞器查看详细信息。</p>
        `;
        return;
    }
    
    // 获取该细胞器的记忆数据
    const memoryData = gameState.memoryData[organelle.id];
    const familiarityStatus = memoryData ? 
        `<div class="familiarity-status">
            <p>熟悉度: ${Math.round(memoryData.familiarity)}%</p>
            <p>复习次数: ${memoryData.reviewCount}次</p>
            ${memoryData.nextReviewTime ? 
                `<p>下次复习: ${new Date(memoryData.nextReviewTime).toLocaleTimeString()}</p>` : 
                '<p>状态: ✅ 已掌握</p>'}
        </div>` : '';
    
    elements.organelleInfo.innerHTML = `
        <div class="info-icon">${organelle.icon}</div>
        <h4>${organelle.name}</h4>
        <p>${organelle.description}</p>
        ${familiarityStatus}
    `;
}

// 调整游戏板大小
function resizeBoard() {
    const boardContainer = document.querySelector('.game-board');
    const containerWidth = boardContainer.clientWidth;
    const containerHeight = boardContainer.clientHeight;
    const minDimension = Math.min(containerWidth, containerHeight);
    
    // 设置游戏板大小
    elements.board.style.width = `${minDimension}px`;
    elements.board.style.height = `${minDimension}px`;
}

// 随机打乱数组
function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

// 显示匹配特效
function showMatchEffect(element1, element2) {
    // 获取元素位置
    const rect1 = element1.getBoundingClientRect();
    const rect2 = element2.getBoundingClientRect();
    const boardRect = elements.board.getBoundingClientRect();
    
    // 创建连接线
    const line = document.createElement('div');
    line.className = 'connection-line';
    
    // 计算线条位置和尺寸
    const centerX1 = rect1.left - boardRect.left + rect1.width / 2;
    const centerY1 = rect1.top - boardRect.top + rect1.height / 2;
    const centerX2 = rect2.left - boardRect.left + rect2.width / 2;
    const centerY2 = rect2.top - boardRect.top + rect2.height / 2;
    
    // 计算线条角度和长度
    const dx = centerX2 - centerX1;
    const dy = centerY2 - centerY1;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    
    // 设置线条样式
    Object.assign(line.style, {
        left: `${centerX1}px`,
        top: `${centerY1}px`,
        width: `${length}px`,
        height: '4px',
        transform: `rotate(${angle}deg)`,
        transformOrigin: '0 50%',
        borderRadius: '2px',
        background: 'linear-gradient(90deg, #4CAF50, #8BC34A)',
        zIndex: '10'
    });
    
    // 添加到游戏板
    elements.board.appendChild(line);
    
    // 1秒后移除线条
    setTimeout(() => {
        line.style.opacity = '0';
        setTimeout(() => {
            if (line.parentNode) {
                line.parentNode.removeChild(line);
            }
        }, 300);
    }, 700);
}

// 显示不匹配动画
function showMismatchAnimation(element1, element2) {
    element1.style.backgroundColor = '#ff4d4f';
    element2.style.backgroundColor = '#ff4d4f';
    
    setTimeout(() => {
        element1.style.backgroundColor = '';
        element2.style.backgroundColor = '';
    }, 500);
}

// 显示无效路径动画
function showInvalidPathAnimation(element1, element2) {
    element1.style.borderColor = '#ff4d4f';
    element2.style.borderColor = '#ff4d4f';
    
    setTimeout(() => {
        element1.style.borderColor = '';
        element2.style.borderColor = '';
    }, 500);
}

// 页面加载完成后初始化游戏
window.addEventListener('load', initGame);