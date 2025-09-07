// 抗衰老细胞游戏核心逻辑

// 游戏状态管理
const gameState = {
  age: 0,              // 年龄（年）
  health: 100,         // 健康值（0-100）
  vitality: 100,       // 活力值（0-100）
  cellularDamage: 0,   // 细胞损伤（0-100）
  antioxidant: 50,     // 抗氧化剂水平（0-100）
  energy: 100,         // 能量值（0-100）
  mentalWellness: 100, // 心理健康（0-100）
  geneticFactor: 70,   // 遗传因素（影响衰老速度）
  lifestyle: {         // 生活方式因素
    diet: 80,          // 饮食质量
    exercise: 70,      // 运动水平
    sleep: 75,         // 睡眠质量
    stress: 30         // 压力水平（低好）
  },
  supplements: [],     // 补充剂列表
  achievements: [],    // 成就列表
  ageStage: '婴儿期',  // 当前年龄阶段
  gameSpeed: 1,        // 游戏速度倍率
  isPaused: false      // 是否暂停
};

// 年龄阶段定义
const ageStages = [
  { min: 0, max: 1, name: '婴儿期', color: '#ffd700' },
  { min: 1, max: 3, name: '幼儿期', color: '#ffcc80' },
  { min: 3, max: 6, name: '学龄前期', color: '#ffe0b2' },
  { min: 6, max: 12, name: '童年期', color: '#ffecb3' },
  { min: 12, max: 18, name: '青春期', color: '#ffab91' },
  { min: 18, max: 30, name: '青年期', color: '#a5d6a7' },
  { min: 30, max: 45, name: '壮年期', color: '#ffcc80' },
  { min: 45, max: 60, name: '中年期', color: '#ffb74d' },
  { min: 60, max: 75, name: '老年前期', color: '#ef9a9a' },
  { min: 75, max: 120, name: '老年期', color: '#ce93d8' }
];

// 游戏初始化
function initGame() {
  // 创建细胞元素
  createCellComponents();
  
  // 更新UI显示
  updateDisplay();
  
  // 启动游戏循环
  gameLoop();
  
  // 绑定事件监听
  bindEventListeners();
  
  // 显示欢迎信息
  showMessage('欢迎来到细胞抗衰老模拟器！你的生命之旅即将开始...');
}

// 创建细胞组件
function createCellComponents() {
  const cellEnv = document.querySelector('.cell-environment');
  
  // 创建细胞器
  const organelles = ['mitochondria', 'ribosomes', 'lysosomes', 'golgi', 'endoplasmicReticulum'];
  
  organelles.forEach(type => {
    for (let i = 0; i < 3; i++) {
      const organelle = document.createElement('div');
      organelle.className = `organelle ${type}`;
      organelle.style.position = 'absolute';
      organelle.style.width = `${20 + Math.random() * 30}px`;
      organelle.style.height = `${20 + Math.random() * 30}px`;
      organelle.style.left = `${20 + Math.random() * 60}%`;
      organelle.style.top = `${20 + Math.random() * 60}%`;
      organelle.style.borderRadius = '50%';
      organelle.style.animation = `float ${5 + Math.random() * 10}s infinite ease-in-out`;
      
      // 根据细胞器类型设置颜色
      switch(type) {
        case 'mitochondria':
          organelle.style.background = '#ff5252';
          break;
        case 'ribosomes':
          organelle.style.background = '#4caf50';
          break;
        case 'lysosomes':
          organelle.style.background = '#ffeb3b';
          break;
        case 'golgi':
          organelle.style.background = '#2196f3';
          break;
        case 'endoplasmicReticulum':
          organelle.style.background = '#9c27b0';
          break;
      }
      
      cellEnv.appendChild(organelle);
    }
  });
  
  // 创建DNA结构
  const dna = document.createElement('div');
  dna.className = 'dna';
  dna.style.position = 'absolute';
  dna.style.width = '60%';
  dna.style.height = '20px';
  dna.style.left = '20%';
  dna.style.top = '50%';
  dna.style.transform = 'translateY(-50%)';
  dna.style.background = 'linear-gradient(90deg, #4caf50 50%, #8bc34a 50%)';
  dna.style.backgroundSize = '20px 100%';
  
  cellEnv.appendChild(dna);
}

// 游戏主循环
function gameLoop() {
  if (!gameState.isPaused) {
    // 增加年龄（游戏中1秒≈现实中1年）
    gameState.age += 0.01 * gameState.gameSpeed;
    
    // 更新年龄阶段
    updateAgeStage();
    
    // 计算衰老因素
    calculateAgingFactors();
    
    // 更新UI
    updateDisplay();
    
    // 检查游戏结束条件
    checkGameOver();
    
    // 检查成就
    checkAchievements();
  }
  
  // 继续游戏循环
  requestAnimationFrame(gameLoop);
}

// 更新年龄阶段
function updateAgeStage() {
  for (const stage of ageStages) {
    if (gameState.age >= stage.min && gameState.age < stage.max) {
      gameState.ageStage = stage.name;
      document.querySelector('.age-stage').style.color = stage.color;
      break;
    }
  }
}

// 计算衰老因素
function calculateAgingFactors() {
  // 基础衰老速率
  const baseAgingRate = 0.05;
  
  // 遗传因素影响
  const geneticModifier = gameState.geneticFactor / 100;
  
  // 生活方式综合影响
  const lifestyleScore = (gameState.lifestyle.diet + gameState.lifestyle.exercise + 
                         gameState.lifestyle.sleep + (100 - gameState.lifestyle.stress)) / 4;
  const lifestyleModifier = lifestyleScore / 100;
  
  // 抗氧化剂影响
  const antioxidantModifier = 1 - (gameState.cellularDamage - gameState.antioxidant) / 200;
  
  // 综合衰老速率
  const agingRate = baseAgingRate * geneticModifier * lifestyleModifier * antioxidantModifier;
  
  // 更新健康值
  gameState.health = Math.max(0, gameState.health - agingRate * 0.5);
  
  // 更新活力值
  gameState.vitality = Math.max(0, gameState.vitality - agingRate * 0.8);
  
  // 更新细胞损伤
  gameState.cellularDamage = Math.min(100, gameState.cellularDamage + agingRate * 2);
  
  // 更新能量值（随时间自然消耗）
  gameState.energy = Math.max(0, gameState.energy - 0.02);
  
  // 更新心理健康
  gameState.mentalWellness = Math.max(0, gameState.mentalWellness - agingRate * 0.3);
  
  // 抗氧化剂随时间减少
  gameState.antioxidant = Math.max(0, gameState.antioxidant - 0.01);
  
  // SCV影响（如果有）
  if (gameState.supplements.includes('SCV')) {
    gameState.cellularDamage = Math.max(0, gameState.cellularDamage - 0.005);
  }
}

// 更新显示
function updateDisplay() {
  // 更新年龄显示
  document.getElementById('age-display').textContent = gameState.age.toFixed(1);
  document.querySelector('.age-stage').textContent = gameState.ageStage;
  
  // 更新健康值显示
  updateStatBar('health-bar', gameState.health);
  document.getElementById('health-value').textContent = Math.round(gameState.health);
  
  // 更新活力值显示
  updateStatBar('vitality-bar', gameState.vitality);
  document.getElementById('vitality-value').textContent = Math.round(gameState.vitality);
  
  // 更新细胞损伤显示
  updateStatBar('damage-bar', gameState.cellularDamage);
  document.getElementById('damage-value').textContent = Math.round(gameState.cellularDamage);
  
  // 更新抗氧化剂显示
  updateStatBar('antioxidant-bar', gameState.antioxidant);
  document.getElementById('antioxidant-value').textContent = Math.round(gameState.antioxidant);
  
  // 更新能量显示
  updateStatBar('energy-bar', gameState.energy);
  document.getElementById('energy-value').textContent = Math.round(gameState.energy);
  
  // 更新心理健康显示
  updateStatBar('mental-bar', gameState.mentalWellness);
  document.getElementById('mental-value').textContent = Math.round(gameState.mentalWellness);
  
  // 更新细胞颜色（反映健康状态）
  updateCellAppearance();
  
  // 更新生活方式指标
  updateLifestyleIndicators();
  
  // 更新补充剂列表
  updateSupplementsList();
}

// 更新状态条
function updateStatBar(barId, value) {
  const bar = document.getElementById(barId);
  bar.style.width = `${value}%`;
  
  // 根据值改变颜色
  if (value > 70) {
    bar.style.background = '#4caf50';
  } else if (value > 40) {
    bar.style.background = '#ff9800';
  } else {
    bar.style.background = '#f44336';
  }
}

// 更新细胞外观
function updateCellAppearance() {
  const cellMembrane = document.querySelector('.cell-membrane');
  
  // 根据健康值改变透明度
  const opacity = 0.4 + (gameState.health / 100) * 0.4;
  cellMembrane.style.background = `rgba(30, 58, 138, ${opacity})`;
  
  // 根据细胞损伤改变边框颜色
  const damageColor = `rgba(244, 67, 54, ${gameState.cellularDamage / 100})`;
  cellMembrane.style.boxShadow = `0 0 30px ${damageColor}`;
  
  // 根据活力值改变动画速度
  const animationSpeed = 5 + (gameState.vitality / 100) * 10;
  document.querySelectorAll('.organelle').forEach(organelle => {
    organelle.style.animationDuration = `${animationSpeed}s`;
  });
}

// 更新生活方式指标
function updateLifestyleIndicators() {
  document.getElementById('diet-value').textContent = gameState.lifestyle.diet;
  document.getElementById('exercise-value').textContent = gameState.lifestyle.exercise;
  document.getElementById('sleep-value').textContent = gameState.lifestyle.sleep;
  document.getElementById('stress-value').textContent = gameState.lifestyle.stress;
}

// 更新补充剂列表
function updateSupplementsList() {
  const supplementsList = document.getElementById('supplements-list');
  supplementsList.innerHTML = '';
  
  if (gameState.supplements.length === 0) {
    supplementsList.textContent = '暂无补充剂';
  } else {
    gameState.supplements.forEach(supplement => {
      const li = document.createElement('li');
      li.textContent = supplement;
      supplementsList.appendChild(li);
    });
  }
}

// 绑定事件监听器
function bindEventListeners() {
  // 生活方式选择按钮
  document.getElementById('btn-healthy-diet').addEventListener('click', () => {
    if (gameState.energy >= 10) {
      gameState.lifestyle.diet = Math.min(100, gameState.lifestyle.diet + 5);
      gameState.energy -= 10;
      showMessage('健康饮食有助于延缓衰老！');
    } else {
      showMessage('能量不足，无法执行此操作！');
    }
  });
  
  document.getElementById('btn-exercise').addEventListener('click', () => {
    if (gameState.energy >= 15) {
      gameState.lifestyle.exercise = Math.min(100, gameState.lifestyle.exercise + 5);
      gameState.energy -= 15;
      showMessage('规律运动提升活力水平！');
    } else {
      showMessage('能量不足，无法执行此操作！');
    }
  });
  
  document.getElementById('btn-sleep').addEventListener('click', () => {
    if (gameState.energy >= 5) {
      gameState.lifestyle.sleep = Math.min(100, gameState.lifestyle.sleep + 8);
      gameState.lifestyle.stress = Math.max(0, gameState.lifestyle.stress - 5);
      gameState.energy -= 5;
      showMessage('良好的睡眠让细胞得到修复！');
    } else {
      showMessage('能量不足，无法执行此操作！');
    }
  });
  
  document.getElementById('btn-relax').addEventListener('click', () => {
    if (gameState.energy >= 8) {
      gameState.lifestyle.stress = Math.max(0, gameState.lifestyle.stress - 8);
      gameState.mentalWellness = Math.min(100, gameState.mentalWellness + 5);
      gameState.energy -= 8;
      showMessage('放松心情减轻细胞压力！');
    } else {
      showMessage('能量不足，无法执行此操作！');
    }
  });
  
  // 抗衰老措施按钮
  document.getElementById('btn-antioxidant').addEventListener('click', () => {
    if (gameState.energy >= 20) {
      gameState.antioxidant = Math.min(100, gameState.antioxidant + 15);
      gameState.cellularDamage = Math.max(0, gameState.cellularDamage - 10);
      gameState.energy -= 20;
      showMessage('抗氧化剂有效减少细胞损伤！');
    } else {
      showMessage('能量不足，无法执行此操作！');
    }
  });
  
  document.getElementById('btn-dna-repair').addEventListener('click', () => {
    if (gameState.energy >= 30 && gameState.cellularDamage > 20) {
      gameState.cellularDamage = Math.max(0, gameState.cellularDamage - 20);
      gameState.health = Math.min(100, gameState.health + 5);
      gameState.energy -= 30;
      showMessage('DNA修复技术显著改善细胞健康！');
    } else {
      showMessage('能量不足或细胞损伤不严重！');
    }
  });
  
  document.getElementById('btn-energy-boost').addEventListener('click', () => {
    gameState.energy = Math.min(100, gameState.energy + 30);
    gameState.vitality = Math.min(100, gameState.vitality + 10);
    showMessage('能量补充，活力焕发！');
  });
  
  // 游戏控制按钮
  document.getElementById('btn-pause').addEventListener('click', () => {
    gameState.isPaused = !gameState.isPaused;
    document.getElementById('btn-pause').textContent = gameState.isPaused ? '继续' : '暂停';
    showMessage(gameState.isPaused ? '游戏已暂停' : '游戏继续');
  });
  
  document.getElementById('btn-speed').addEventListener('click', () => {
    const speeds = [1, 2, 3, 5];
    const currentIndex = speeds.indexOf(gameState.gameSpeed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    gameState.gameSpeed = speeds[nextIndex];
    document.getElementById('btn-speed').textContent = `速度: ${gameState.gameSpeed}x`;
    showMessage(`游戏速度已调整为${gameState.gameSpeed}倍`);
  });
  
  // 重置游戏
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm('确定要重新开始游戏吗？')) {
      resetGame();
      showMessage('游戏已重置，新的生命旅程开始！');
    }
  });
  
  // SCV补充剂
  document.getElementById('btn-scv').addEventListener('click', () => {
    if (gameState.energy >= 50 && !gameState.supplements.includes('SCV')) {
      gameState.supplements.push('SCV');
      gameState.energy -= 50;
      showMessage('SCV补充剂已激活，持续修复细胞损伤！');
    } else {
      showMessage('能量不足或已激活SCV补充剂！');
    }
  });
}

// 显示消息
function showMessage(text) {
  const messageBox = document.getElementById('message-box');
  messageBox.textContent = text;
  messageBox.style.opacity = '1';
  
  // 3秒后淡出
  setTimeout(() => {
    messageBox.style.opacity = '0';
  }, 3000);
}

// 检查游戏结束条件
function checkGameOver() {
  if (gameState.health <= 0) {
    gameState.isPaused = true;
    showMessage(`生命结束！你活到了${gameState.age.toFixed(1)}岁`);
    
    // 显示最终统计
    setTimeout(() => {
      alert(`游戏结束！\n你的最终年龄: ${gameState.age.toFixed(1)}岁\n最高成就: ${gameState.achievements.length > 0 ? gameState.achievements[gameState.achievements.length - 1] : '无'}`);
    }, 1000);
  }
}

// 检查成就
function checkAchievements() {
  const achievements = [
    { age: 18, name: '成年礼', check: () => gameState.age >= 18 && !gameState.achievements.includes('成年礼') },
    { age: 30, name: '而立之年', check: () => gameState.age >= 30 && !gameState.achievements.includes('而立之年') },
    { age: 50, name: '知天命', check: () => gameState.age >= 50 && !gameState.achievements.includes('知天命') },
    { age: 70, name: '古稀之年', check: () => gameState.age >= 70 && !gameState.achievements.includes('古稀之年') },
    { age: 100, name: '百岁寿星', check: () => gameState.age >= 100 && !gameState.achievements.includes('百岁寿星') },
    { health: 100, name: '完美健康', check: () => gameState.health === 100 && !gameState.achievements.includes('完美健康') },
    { supplement: 'SCV', name: '未来科技', check: () => gameState.supplements.includes('SCV') && !gameState.achievements.includes('未来科技') }
  ];
  
  achievements.forEach(achievement => {
    if (achievement.check()) {
      gameState.achievements.push(achievement.name);
      showMessage(`🏆 成就解锁: ${achievement.name}`);
      
      // 添加成就到界面
      const achievementsList = document.getElementById('achievements-list');
      const li = document.createElement('li');
      li.textContent = achievement.name;
      li.className = 'new-achievement';
      achievementsList.appendChild(li);
      
      // 闪烁效果
      setTimeout(() => {
        li.classList.remove('new-achievement');
      }, 2000);
    }
  });
}

// 重置游戏
function resetGame() {
  gameState.age = 0;
  gameState.health = 100;
  gameState.vitality = 100;
  gameState.cellularDamage = 0;
  gameState.antioxidant = 50;
  gameState.energy = 100;
  gameState.mentalWellness = 100;
  gameState.geneticFactor = 70;
  gameState.lifestyle = {
    diet: 80,
    exercise: 70,
    sleep: 75,
    stress: 30
  };
  gameState.supplements = [];
  gameState.achievements = [];
  gameState.ageStage = '婴儿期';
  gameState.gameSpeed = 1;
  gameState.isPaused = false;
  
  // 清空成就列表
  document.getElementById('achievements-list').innerHTML = '';
  
  // 更新按钮状态
  document.getElementById('btn-pause').textContent = '暂停';
  document.getElementById('btn-speed').textContent = '速度: 1x';
}

// 当页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', initGame);