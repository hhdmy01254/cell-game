// 细胞免疫RPG游戏核心逻辑

// 游戏状态
const gameState = {
    player: {
        level: 1,
        exp: 0,
        expToNext: 100,
        health: 100,
        maxHealth: 100,
        energy: 100,
        maxEnergy: 100,
        age: 25,
        agingDegree: 0,
        attributes: {
            attack: 10,
            defense: 5,
            agility: 3,
            vitality: 15,
            resistance: 2,
            repair: 1
        },
        equipment: {
            weapon: '基础抗体',
            armor: '细胞膜',
            accessory: '无'
        },
        achievements: []
    },
    currentEnemy: null,
    isInBattle: false,
    battleLog: [],
    levelUpPoints: 5,
    pointsToDistribute: {
        attack: 0,
        defense: 0,
        agility: 0,
        vitality: 0,
        resistance: 0,
        repair: 0
    }
};

// 病毒类型定义
const virusTypes = [
    {
        name: '普通感冒病毒',
        level: 1,
        health: 50,
        attack: 8,
        defense: 2,
        expReward: 30,
        energyReward: 20,
        description: '常见的感冒病毒，比较容易对付'
    },
    {
        name: '流感病毒',
        level: 2,
        health: 80,
        attack: 12,
        defense: 4,
        expReward: 50,
        energyReward: 30,
        description: '比普通感冒更厉害的病毒'
    },
    {
        name: '细菌感染',
        level: 3,
        health: 120,
        attack: 15,
        defense: 6,
        expReward: 75,
        energyReward: 40,
        description: '需要抗生素才能有效对抗的细菌'
    },
    {
        name: '变异病毒',
        level: 5,
        health: 200,
        attack: 20,
        defense: 10,
        expReward: 120,
        energyReward: 60,
        description: '经过变异的危险病毒'
    },
    {
        name: '癌细胞',
        level: 10,
        health: 500,
        attack: 30,
        defense: 20,
        expReward: 300,
        energyReward: 100,
        description: '极其危险的变异细胞，会持续分裂'
    },
    {
        name: '衰老因子',
        level: 8,
        health: 300,
        attack: 15,
        defense: 15,
        expReward: 200,
        energyReward: 80,
        description: '加速细胞衰老的神秘因子'
    }
];

// 成就定义
const achievements = [
    { id: 'first-victory', name: '初次胜利', condition: () => gameState.battleLog.length > 0 && !gameState.player.achievements.includes('初次胜利') },
    { id: 'level-5', name: '五级精英', condition: () => gameState.player.level >= 5 && !gameState.player.achievements.includes('五级精英') },
    { id: 'level-10', name: '十级大师', condition: () => gameState.player.level >= 10 && !gameState.player.achievements.includes('十级大师') },
    { id: 'kill-10', name: '杀毒先锋', condition: () => gameState.battleLog.filter(log => log.includes('击败')).length >= 10 && !gameState.player.achievements.includes('杀毒先锋') },
    { id: 'kill-50', name: '免疫战神', condition: () => gameState.battleLog.filter(log => log.includes('击败')).length >= 50 && !gameState.player.achievements.includes('免疫战神') },
    { id: 'age-100', name: '百岁寿星', condition: () => gameState.player.age >= 100 && !gameState.player.achievements.includes('百岁寿星') },
    { id: 'low-aging', name: '青春常驻', condition: () => gameState.player.age >= 50 && gameState.player.agingDegree < 10 && !gameState.player.achievements.includes('青春常驻') },
    { id: 'kill-cancer', name: '抗癌英雄', condition: () => gameState.battleLog.filter(log => log.includes('击败癌细胞')).length >= 1 && !gameState.player.achievements.includes('抗癌英雄') }
];

// DOM元素引用
const elements = {
    playerLevel: document.getElementById('player-level'),
    playerExp: document.getElementById('player-exp'),
    expToNext: document.getElementById('exp-to-next'),
    playerHealth: document.getElementById('player-health'),
    playerEnergy: document.getElementById('player-energy'),
    playerAge: document.getElementById('player-age'),
    agingDegree: document.getElementById('aging-degree'),
    battleLog: document.getElementById('battle-log'),
    battleCanvas: document.getElementById('battle-canvas'),
    btnFindVirus: document.getElementById('btn-find-virus'),
    btnLevelUp: document.getElementById('btn-level-up'),
    btnReset: document.getElementById('btn-reset'),
    skillAttack: document.getElementById('skill-attack'),
    skillSpecial: document.getElementById('skill-special'),
    skillDefend: document.getElementById('skill-defend'),
    skillHeal: document.getElementById('skill-heal'),
    actionAntioxidant: document.getElementById('action-antioxidant'),
    actionExercise: document.getElementById('action-exercise'),
    actionDnaRepair: document.getElementById('action-dna-repair'),
    actionRest: document.getElementById('action-rest'),
    attrAttack: document.getElementById('attr-attack'),
    attrDefense: document.getElementById('attr-defense'),
    attrAgility: document.getElementById('attr-agility'),
    attrVitality: document.getElementById('attr-vitality'),
    attrResistance: document.getElementById('attr-resistance'),
    attrRepair: document.getElementById('attr-repair'),
    equipWeapon: document.getElementById('equip-weapon'),
    equipArmor: document.getElementById('equip-armor'),
    equipAccessory: document.getElementById('equip-accessory'),
    achievementsList: document.getElementById('achievements-list'),
    levelUpModal: document.getElementById('level-up-modal'),
    newLevel: document.getElementById('new-level'),
    remainingPoints: document.getElementById('remaining-points'),
    pointsAttack: document.getElementById('points-attack'),
    pointsDefense: document.getElementById('points-defense'),
    pointsAgility: document.getElementById('points-agility'),
    pointsVitality: document.getElementById('points-vitality'),
    pointsResistance: document.getElementById('points-resistance'),
    pointsRepair: document.getElementById('points-repair'),
    addAttack: document.getElementById('add-attack'),
    addDefense: document.getElementById('add-defense'),
    addAgility: document.getElementById('add-agility'),
    addVitality: document.getElementById('add-vitality'),
    addResistance: document.getElementById('add-resistance'),
    addRepair: document.getElementById('add-repair'),
    confirmLevelUp: document.getElementById('confirm-level-up')
};

// Canvas初始化
const ctx = elements.battleCanvas.getContext('2d');

// 游戏初始化
function initGame() {
    // 更新UI
    updateUI();
    
    // 绑定事件监听器
    bindEventListeners();
    
    // 绘制初始战斗场景
    drawBattleScene();
    
    // 添加欢迎消息
    addBattleLog('欢迎来到细胞免疫RPG！你的任务是对抗病毒，保持细胞健康，延缓衰老。');
    addBattleLog('点击"寻找病毒"开始你的免疫战斗之旅！');
}

// 更新UI
function updateUI() {
    // 更新玩家状态
    elements.playerLevel.textContent = gameState.player.level;
    elements.playerExp.textContent = gameState.player.exp;
    elements.expToNext.textContent = gameState.player.expToNext;
    elements.playerHealth.textContent = gameState.player.health;
    elements.playerEnergy.textContent = gameState.player.energy;
    elements.playerAge.textContent = gameState.player.age;
    elements.agingDegree.textContent = gameState.player.agingDegree;
    
    // 更新属性
    elements.attrAttack.textContent = gameState.player.attributes.attack;
    elements.attrDefense.textContent = gameState.player.attributes.defense;
    elements.attrAgility.textContent = gameState.player.attributes.agility;
    elements.attrVitality.textContent = gameState.player.attributes.vitality;
    elements.attrResistance.textContent = gameState.player.attributes.resistance;
    elements.attrRepair.textContent = gameState.player.attributes.repair;
    
    // 更新装备
    elements.equipWeapon.textContent = gameState.player.equipment.weapon;
    elements.equipArmor.textContent = gameState.player.equipment.armor;
    elements.equipAccessory.textContent = gameState.player.equipment.accessory;
    
    // 更新战斗按钮状态
    updateBattleButtons();
    
    // 更新升级按钮状态
    elements.btnLevelUp.disabled = gameState.player.level < 2;
    
    // 更新抗衰老行动按钮状态
    updateActionButtons();
}

// 更新战斗按钮状态
function updateBattleButtons() {
    const inBattle = gameState.isInBattle;
    const hasEnergy = gameState.player.energy > 0;
    
    elements.skillAttack.disabled = !inBattle || !hasEnergy;
    elements.skillSpecial.disabled = !inBattle || gameState.player.energy < 20;
    elements.skillDefend.disabled = !inBattle || !hasEnergy;
    elements.skillHeal.disabled = !inBattle || gameState.player.energy < 15;
    elements.btnFindVirus.disabled = inBattle;
}

// 更新行动按钮状态
function updateActionButtons() {
    const hasEnergy = gameState.player.energy > 0;
    
    elements.actionAntioxidant.disabled = gameState.isInBattle || gameState.player.energy < 10;
    elements.actionExercise.disabled = gameState.isInBattle || gameState.player.energy < 15;
    elements.actionDnaRepair.disabled = gameState.isInBattle || gameState.player.energy < 25;
    elements.actionRest.disabled = gameState.isInBattle;
}

// 绑定事件监听器
function bindEventListeners() {
    // 战斗按钮
    elements.skillAttack.addEventListener('click', () => attack());
    elements.skillSpecial.addEventListener('click', () => specialAttack());
    elements.skillDefend.addEventListener('click', () => defend());
    elements.skillHeal.addEventListener('click', () => heal());
    
    // 游戏控制按钮
    elements.btnFindVirus.addEventListener('click', () => findVirus());
    elements.btnLevelUp.addEventListener('click', () => showLevelUpModal());
    elements.btnReset.addEventListener('click', () => resetGame());
    
    // 抗衰老行动按钮
    elements.actionAntioxidant.addEventListener('click', () => takeAntioxidant());
    elements.actionExercise.addEventListener('click', () => exercise());
    elements.actionDnaRepair.addEventListener('click', () => repairDNA());
    elements.actionRest.addEventListener('click', () => rest());
    
    // 升级面板按钮
    elements.addAttack.addEventListener('click', () => addAttributePoint('attack'));
    elements.addDefense.addEventListener('click', () => addAttributePoint('defense'));
    elements.addAgility.addEventListener('click', () => addAttributePoint('agility'));
    elements.addVitality.addEventListener('click', () => addAttributePoint('vitality'));
    elements.addResistance.addEventListener('click', () => addAttributePoint('resistance'));
    elements.addRepair.addEventListener('click', () => addAttributePoint('repair'));
    elements.confirmLevelUp.addEventListener('click', () => confirmLevelUp());
}

// 寻找病毒
function findVirus() {
    if (gameState.isInBattle) return;
    
    // 根据玩家等级选择合适的病毒
    const playerLevel = gameState.player.level;
    const suitableViruses = virusTypes.filter(virus => virus.level <= playerLevel + 3 && virus.level >= Math.max(1, playerLevel - 2));
    
    // 随机选择一个病毒
    const randomVirus = suitableViruses[Math.floor(Math.random() * suitableViruses.length)];
    
    // 创建当前敌人
    gameState.currentEnemy = {
        ...randomVirus,
        currentHealth: randomVirus.health
    };
    
    gameState.isInBattle = true;
    
    // 添加战斗开始消息
    addBattleLog(`遭遇了${gameState.currentEnemy.name}！战斗开始！`);
    addBattleLog(`${gameState.currentEnemy.description}`);
    
    // 更新UI
    updateUI();
    
    // 绘制战斗场景
    drawBattleScene();
    
    // 随时间流逝，年龄缓慢增长
    agingProcess();
}

// 攻击
function attack() {
    if (!gameState.isInBattle || gameState.player.energy <= 0) return;
    
    // 消耗能量
    gameState.player.energy -= 5;
    
    // 计算伤害（考虑攻击力和敌人防御力）
    const baseDamage = gameState.player.attributes.attack;
    const defense = gameState.currentEnemy.defense;
    const damage = Math.max(1, baseDamage - Math.floor(defense / 2));
    
    // 敌人受伤
    gameState.currentEnemy.currentHealth -= damage;
    
    // 添加战斗日志
    addBattleLog(`你对${gameState.currentEnemy.name}造成了${damage}点伤害！`);
    
    // 检查敌人是否被击败
    if (gameState.currentEnemy.currentHealth <= 0) {
        enemyDefeated();
        return;
    }
    
    // 敌人反击
    enemyAttack();
    
    // 更新UI
    updateUI();
    
    // 绘制战斗场景
    drawBattleScene();
}

// 特殊攻击
function specialAttack() {
    if (!gameState.isInBattle || gameState.player.energy < 20) return;
    
    // 消耗能量
    gameState.player.energy -= 20;
    
    // 计算伤害（特殊攻击造成1.5倍伤害）
    const baseDamage = Math.floor(gameState.player.attributes.attack * 1.5);
    const defense = gameState.currentEnemy.defense;
    const damage = Math.max(1, baseDamage - Math.floor(defense / 2));
    
    // 敌人受伤
    gameState.currentEnemy.currentHealth -= damage;
    
    // 添加战斗日志
    addBattleLog(`你使用了特殊技能对${gameState.currentEnemy.name}造成了${damage}点伤害！`);
    
    // 检查敌人是否被击败
    if (gameState.currentEnemy.currentHealth <= 0) {
        enemyDefeated();
        return;
    }
    
    // 敌人反击
    enemyAttack();
    
    // 更新UI
    updateUI();
    
    // 绘制战斗场景
    drawBattleScene();
}

// 防御
function defend() {
    if (!gameState.isInBattle || gameState.player.energy <= 0) return;
    
    // 消耗能量
    gameState.player.energy -= 3;
    
    // 添加防御状态（本回合减少50%伤害）
    gameState.player.isDefending = true;
    
    // 添加战斗日志
    addBattleLog('你进入了防御姿态，准备减少敌人的伤害！');
    
    // 敌人攻击
    enemyAttack();
    
    // 清除防御状态
    gameState.player.isDefending = false;
    
    // 更新UI
    updateUI();
    
    // 绘制战斗场景
    drawBattleScene();
}

// 治疗
function heal() {
    if (!gameState.isInBattle || gameState.player.energy < 15) return;
    
    // 消耗能量
    gameState.player.energy -= 15;
    
    // 计算治疗量（基于修复力和生命力）
    const healAmount = gameState.player.attributes.repair * 5 + Math.floor(gameState.player.attributes.vitality / 3);
    
    // 治疗玩家
    gameState.player.health = Math.min(gameState.player.maxHealth, gameState.player.health + healAmount);
    
    // 添加战斗日志
    addBattleLog(`你进行了细胞修复，恢复了${healAmount}点生命值！`);
    
    // 敌人攻击
    enemyAttack();
    
    // 更新UI
    updateUI();
    
    // 绘制战斗场景
    drawBattleScene();
}

// 敌人攻击
function enemyAttack() {
    // 计算伤害（考虑敌人攻击力和玩家防御力）
    const baseDamage = gameState.currentEnemy.attack;
    const defense = gameState.player.attributes.defense;
    let damage = Math.max(1, baseDamage - Math.floor(defense / 2));
    
    // 如果玩家在防御状态，减少伤害
    if (gameState.player.isDefending) {
        damage = Math.floor(damage * 0.5);
    }
    
    // 玩家受伤
    gameState.player.health = Math.max(0, gameState.player.health - damage);
    
    // 添加战斗日志
    addBattleLog(`${gameState.currentEnemy.name}对你造成了${damage}点伤害！`);
    
    // 检查玩家是否死亡
    if (gameState.player.health <= 0) {
        playerDefeated();
    }
}

// 敌人被击败
function enemyDefeated() {
    // 添加战斗日志
    addBattleLog(`你击败了${gameState.currentEnemy.name}！`);
    addBattleLog(`获得了${gameState.currentEnemy.expReward}点经验值和${gameState.currentEnemy.energyReward}点能量值！`);
    
    // 获得经验和能量
    gameState.player.exp += gameState.currentEnemy.expReward;
    gameState.player.energy = Math.min(gameState.player.maxEnergy, gameState.player.energy + gameState.currentEnemy.energyReward);
    
    // 检查是否升级
    checkLevelUp();
    
    // 结束战斗
    gameState.isInBattle = false;
    gameState.currentEnemy = null;
    
    // 检查成就
    checkAchievements();
    
    // 更新UI
    updateUI();
    
    // 绘制战斗场景
    drawBattleScene();
}

// 玩家被击败
function playerDefeated() {
    // 添加战斗日志
    addBattleLog(`你被${gameState.currentEnemy.name}击败了！`);
    addBattleLog('细胞受到严重损伤，衰老加速...');
    
    // 衰老加速
    gameState.player.agingDegree += 5;
    
    // 扣除部分经验
    gameState.player.exp = Math.max(0, gameState.player.exp - Math.floor(gameState.player.exp * 0.1));
    
    // 恢复部分生命值
    gameState.player.health = Math.floor(gameState.player.maxHealth * 0.3);
    
    // 结束战斗
    gameState.isInBattle = false;
    gameState.currentEnemy = null;
    
    // 更新UI
    updateUI();
    
    // 绘制战斗场景
    drawBattleScene();
}

// 检查升级
function checkLevelUp() {
    while (gameState.player.exp >= gameState.player.expToNext) {
        // 升级
        gameState.player.level += 1;
        
        // 扣除升级所需经验
        gameState.player.exp -= gameState.player.expToNext;
        
        // 增加下一级所需经验
        gameState.player.expToNext = Math.floor(gameState.player.expToNext * 1.5);
        
        // 增加属性点
        gameState.levelUpPoints += 5;
        
        // 增加最大生命值和能量值
        gameState.player.maxHealth += gameState.player.attributes.vitality * 2;
        gameState.player.maxEnergy += 20;
        
        // 恢复生命值和能量值
        gameState.player.health = gameState.player.maxHealth;
        gameState.player.energy = gameState.player.maxEnergy;
        
        // 添加升级消息
        addBattleLog(`恭喜！你升到了${gameState.player.level}级！获得了5个属性点！`);
        
        // 自动显示升级面板
        if (gameState.levelUpPoints >= 5) {
            showLevelUpModal();
        }
        
        // 检查成就
        checkAchievements();
    }
}

// 显示升级面板
function showLevelUpModal() {
    if (gameState.levelUpPoints < 5) return;
    
    // 重置属性点分配
    gameState.pointsToDistribute = {
        attack: 0,
        defense: 0,
        agility: 0,
        vitality: 0,
        resistance: 0,
        repair: 0
    };
    
    // 更新升级面板
    elements.newLevel.textContent = gameState.player.level;
    elements.remainingPoints.textContent = gameState.levelUpPoints;
    elements.pointsAttack.textContent = 0;
    elements.pointsDefense.textContent = 0;
    elements.pointsAgility.textContent = 0;
    elements.pointsVitality.textContent = 0;
    elements.pointsResistance.textContent = 0;
    elements.pointsRepair.textContent = 0;
    
    // 显示升级面板
    elements.levelUpModal.style.display = 'flex';
}

// 添加属性点
function addAttributePoint(attribute) {
    if (gameState.levelUpPoints <= 0) return;
    
    // 增加属性点
    gameState.pointsToDistribute[attribute] += 1;
    gameState.levelUpPoints -= 1;
    
    // 更新UI
    elements[`points${attribute.charAt(0).toUpperCase() + attribute.slice(1)}`].textContent = gameState.pointsToDistribute[attribute];
    elements.remainingPoints.textContent = gameState.levelUpPoints;
}

// 确认升级
function confirmLevelUp() {
    // 应用属性点
    for (const [attribute, points] of Object.entries(gameState.pointsToDistribute)) {
        gameState.player.attributes[attribute] += points;
    }
    
    // 隐藏升级面板
    elements.levelUpModal.style.display = 'none';
    
    // 更新UI
    updateUI();
}

// 抗衰老措施

// 补充抗氧化剂
function takeAntioxidant() {
    if (gameState.isInBattle || gameState.player.energy < 10) return;
    
    // 消耗能量
    gameState.player.energy -= 10;
    
    // 减少衰老度
    gameState.player.agingDegree = Math.max(0, gameState.player.agingDegree - 3);
    
    // 添加日志
    addBattleLog('你补充了抗氧化剂，细胞衰老得到延缓！');
    
    // 更新UI
    updateUI();
}

// 细胞锻炼
function exercise() {
    if (gameState.isInBattle || gameState.player.energy < 15) return;
    
    // 消耗能量
    gameState.player.energy -= 15;
    
    // 增加属性（随机增加防御、敏捷或抵抗力）
    const attributes = ['defense', 'agility', 'resistance'];
    const randomAttribute = attributes[Math.floor(Math.random() * attributes.length)];
    gameState.player.attributes[randomAttribute] += 1;
    
    // 添加日志
    addBattleLog(`你进行了细胞锻炼，${getChineseAttributeName(randomAttribute)}永久+1！`);
    
    // 更新UI
    updateUI();
}

// DNA修复
function repairDNA() {
    if (gameState.isInBattle || gameState.player.energy < 25) return;
    
    // 消耗能量
    gameState.player.energy -= 25;
    
    // 大幅减少衰老度
    gameState.player.agingDegree = Math.max(0, gameState.player.agingDegree - 8);
    
    // 增加修复力
    gameState.player.attributes.repair += 1;
    
    // 添加日志
    addBattleLog('你进行了DNA修复，衰老度显著降低，修复能力提升！');
    
    // 更新UI
    updateUI();
}

// 细胞休息
function rest() {
    if (gameState.isInBattle) return;
    
    // 恢复能量和生命值
    gameState.player.energy = gameState.player.maxEnergy;
    gameState.player.health = gameState.player.maxHealth;
    
    // 轻微增加年龄
    gameState.player.age += 0.1;
    
    // 添加日志
    addBattleLog('细胞得到了充分休息，能量和生命值完全恢复！');
    
    // 更新UI
    updateUI();
}

// 衰老过程
function agingProcess() {
    // 随时间缓慢增加年龄
    gameState.player.age += 0.05;
    
    // 年龄增加导致衰老度增加
    if (gameState.player.age > 50) {
        gameState.player.agingDegree += 0.01;
    }
    
    // 衰老影响属性
    if (gameState.player.agingDegree > 20) {
        // 衰老导致属性下降
        const debuffRate = gameState.player.agingDegree / 1000;
        for (const attribute in gameState.player.attributes) {
            if (attribute !== 'resistance' && attribute !== 'repair') {
                // 保留基础属性值
                const baseValue = getBaseAttributeValue(attribute);
                gameState.player.attributes[attribute] = Math.max(baseValue, 
                    Math.floor(gameState.player.attributes[attribute] * (1 - debuffRate)));
            }
        }
    }
    
    // 更新UI
    updateUI();
}

// 获取基础属性值
function getBaseAttributeValue(attribute) {
    const baseValues = {
        attack: 10,
        defense: 5,
        agility: 3,
        vitality: 15,
        resistance: 2,
        repair: 1
    };
    return baseValues[attribute] || 1;
}

// 获取属性的中文名称
function getChineseAttributeName(attribute) {
    const names = {
        attack: '攻击力',
        defense: '防御力',
        agility: '敏捷度',
        vitality: '生命力',
        resistance: '抵抗力',
        repair: '修复力'
    };
    return names[attribute] || attribute;
}

// 检查成就
function checkAchievements() {
    for (const achievement of achievements) {
        if (achievement.condition()) {
            // 解锁成就
            gameState.player.achievements.push(achievement.name);
            
            // 添加成就到界面
            const li = document.createElement('li');
            li.textContent = achievement.name;
            li.className = 'new-achievement';
            elements.achievementsList.appendChild(li);
            
            // 添加成就消息
            addBattleLog(`🏆 成就解锁: ${achievement.name}`);
            
            // 2秒后移除动画效果
            setTimeout(() => {
                li.classList.remove('new-achievement');
            }, 2000);
        }
    }
}

// 添加战斗日志
function addBattleLog(message) {
    // 添加到日志数组
    gameState.battleLog.push(message);
    
    // 限制日志数量
    if (gameState.battleLog.length > 15) {
        gameState.battleLog.shift();
    }
    
    // 更新日志显示
    elements.battleLog.innerHTML = gameState.battleLog.join('<br>');
    
    // 滚动到底部
    elements.battleLog.scrollTop = elements.battleLog.scrollHeight;
}

// 绘制战斗场景
function drawBattleScene() {
    // 清空画布
    ctx.clearRect(0, 0, elements.battleCanvas.width, elements.battleCanvas.height);
    
    // 绘制背景
    drawBackground();
    
    // 如果在战斗中，绘制玩家和敌人
    if (gameState.isInBattle && gameState.currentEnemy) {
        drawPlayer();
        drawEnemy();
        drawHealthBars();
    } else {
        // 绘制空闲状态
        drawIdleState();
    }
}

// 绘制背景
function drawBackground() {
    // 渐变背景
    const bgGradient = ctx.createLinearGradient(0, 0, 0, elements.battleCanvas.height);
    bgGradient.addColorStop(0, '#111827');
    bgGradient.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, elements.battleCanvas.width, elements.battleCanvas.height);
    
    // 绘制细胞结构背景
    drawCellStructures();
}

// 绘制细胞结构背景
function drawCellStructures() {
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.1)';
    ctx.lineWidth = 1;
    
    // 绘制网格
    const gridSize = 40;
    for (let x = 0; x <= elements.battleCanvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, elements.battleCanvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= elements.battleCanvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(elements.battleCanvas.width, y);
        ctx.stroke();
    }
    
    // 绘制细胞器（随机位置的圆形）
    ctx.fillStyle = 'rgba(96, 165, 250, 0.05)';
    for (let i = 0; i < 15; i++) {
        const x = Math.random() * elements.battleCanvas.width;
        const y = Math.random() * elements.battleCanvas.height;
        const radius = 5 + Math.random() * 15;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 绘制玩家
function drawPlayer() {
    const x = elements.battleCanvas.width * 0.3;
    const y = elements.battleCanvas.height * 0.5;
    const radius = 40;
    
    // 绘制玩家细胞
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    
    // 根据健康状态改变颜色
    const healthRatio = gameState.player.health / gameState.player.maxHealth;
    if (healthRatio > 0.7) {
        ctx.fillStyle = '#10b981'; // 健康绿色
    } else if (healthRatio > 0.3) {
        ctx.fillStyle = '#f59e0b'; // 警告黄色
    } else {
        ctx.fillStyle = '#ef4444'; // 危险红色
    }
    ctx.fill();
    
    // 绘制边框
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // 绘制细胞核
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#8b5cf6';
    ctx.fill();
    
    // 绘制抗体（武器）
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + radius, y - radius * 0.3);
    ctx.lineTo(x + radius * 1.5, y - radius * 0.3);
    ctx.moveTo(x + radius, y + radius * 0.3);
    ctx.lineTo(x + radius * 1.5, y + radius * 0.3);
    ctx.stroke();
}

// 绘制敌人
function drawEnemy() {
    if (!gameState.currentEnemy) return;
    
    const x = elements.battleCanvas.width * 0.7;
    const y = elements.battleCanvas.height * 0.5;
    const radius = 40;
    
    // 根据病毒类型选择颜色
    let enemyColor = '#ef4444'; // 默认红色
    if (gameState.currentEnemy.name.includes('细菌')) {
        enemyColor = '#8b5cf6'; // 紫色
    } else if (gameState.currentEnemy.name.includes('变异')) {
        enemyColor = '#ec4899'; // 粉色
    } else if (gameState.currentEnemy.name.includes('癌细胞')) {
        enemyColor = '#06b6d4'; // 青色
    } else if (gameState.currentEnemy.name.includes('衰老')) {
        enemyColor = '#f59e0b'; // 橙色
    }
    
    // 绘制敌人病毒
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = enemyColor;
    ctx.fill();
    
    // 绘制病毒表面凸起
    ctx.fillStyle = `${enemyColor}80`;
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const tx = x + Math.cos(angle) * radius;
        const ty = y + Math.sin(angle) * radius;
        ctx.beginPath();
        ctx.arc(tx, ty, radius * 0.2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 绘制生命值条
function drawHealthBars() {
    if (!gameState.currentEnemy) return;
    
    // 玩家生命值条
    const playerHealthRatio = gameState.player.health / gameState.player.maxHealth;
    const playerBarX = elements.battleCanvas.width * 0.1;
    const playerBarY = elements.battleCanvas.height * 0.2;
    const barWidth = 200;
    const barHeight = 20;
    
    // 背景条
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(playerBarX, playerBarY, barWidth, barHeight);
    
    // 生命值条
    ctx.fillStyle = playerHealthRatio > 0.5 ? '#10b981' : (playerHealthRatio > 0.2 ? '#f59e0b' : '#ef4444');
    ctx.fillRect(playerBarX, playerBarY, barWidth * playerHealthRatio, barHeight);
    
    // 文字
    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`生命值: ${gameState.player.health}/${gameState.player.maxHealth}`, playerBarX + barWidth / 2, playerBarY + barHeight / 2 + 4);
    
    // 敌人生命值条
    const enemyHealthRatio = gameState.currentEnemy.currentHealth / gameState.currentEnemy.health;
    const enemyBarX = elements.battleCanvas.width * 0.6;
    const enemyBarY = elements.battleCanvas.height * 0.2;
    
    // 背景条
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(enemyBarX, enemyBarY, barWidth, barHeight);
    
    // 生命值条
    ctx.fillStyle = enemyHealthRatio > 0.5 ? '#10b981' : (enemyHealthRatio > 0.2 ? '#f59e0b' : '#ef4444');
    ctx.fillRect(enemyBarX, enemyBarY, barWidth * enemyHealthRatio, barHeight);
    
    // 文字
    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`${gameState.currentEnemy.name}: ${gameState.currentEnemy.currentHealth}/${gameState.currentEnemy.health}`, enemyBarX + barWidth / 2, enemyBarY + barHeight / 2 + 4);
}

// 绘制空闲状态
function drawIdleState() {
    const centerX = elements.battleCanvas.width / 2;
    const centerY = elements.battleCanvas.height / 2;
    
    // 绘制玩家细胞
    ctx.beginPath();
    ctx.arc(centerX, centerY, 60, 0, Math.PI * 2);
    ctx.fillStyle = '#10b981';
    ctx.fill();
    
    // 绘制边框
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 4;
    ctx.stroke();
    
    // 绘制细胞核
    ctx.beginPath();
    ctx.arc(centerX, centerY, 25, 0, Math.PI * 2);
    ctx.fillStyle = '#8b5cf6';
    ctx.fill();
    
    // 绘制细胞器
    const organelles = [
        { x: centerX - 30, y: centerY - 30, radius: 15, color: '#f59e0b' }, // 线粒体
        { x: centerX + 30, y: centerY - 30, radius: 10, color: '#06b6d4' }, // 核糖体
        { x: centerX - 30, y: centerY + 30, radius: 12, color: '#ec4899' }, // 溶酶体
        { x: centerX + 30, y: centerY + 30, radius: 14, color: '#3b82f6' }  // 高尔基体
    ];
    
    organelles.forEach(organelle => {
        ctx.beginPath();
        ctx.arc(organelle.x, organelle.y, organelle.radius, 0, Math.PI * 2);
        ctx.fillStyle = organelle.color;
        ctx.fill();
    });
    
    // 绘制文字提示
    ctx.fillStyle = '#fff';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('点击"寻找病毒"开始战斗', centerX, centerY + 100);
}

// 重置游戏
function resetGame() {
    if (confirm('确定要重新开始游戏吗？所有进度将会丢失！')) {
        // 重置游戏状态
        gameState.player = {
            level: 1,
            exp: 0,
            expToNext: 100,
            health: 100,
            maxHealth: 100,
            energy: 100,
            maxEnergy: 100,
            age: 25,
            agingDegree: 0,
            attributes: {
                attack: 10,
                defense: 5,
                agility: 3,
                vitality: 15,
                resistance: 2,
                repair: 1
            },
            equipment: {
                weapon: '基础抗体',
                armor: '细胞膜',
                accessory: '无'
            },
            achievements: []
        };
        
        gameState.currentEnemy = null;
        gameState.isInBattle = false;
        gameState.battleLog = [];
        gameState.levelUpPoints = 5;
        gameState.pointsToDistribute = {
            attack: 0,
            defense: 0,
            agility: 0,
            vitality: 0,
            resistance: 0,
            repair: 0
        };
        
        // 清空成就列表
        elements.achievementsList.innerHTML = '';
        
        // 更新UI
        updateUI();
        
        // 绘制战斗场景
        drawBattleScene();
        
        // 添加欢迎消息
        addBattleLog('欢迎回到细胞免疫RPG！你的任务是对抗病毒，保持细胞健康，延缓衰老。');
        addBattleLog('点击"寻找病毒"开始你的免疫战斗之旅！');
    }
}

// 启动游戏循环
function gameLoop() {
    // 非战斗状态下，缓慢恢复能量
    if (!gameState.isInBattle) {
        gameState.player.energy = Math.min(gameState.player.maxEnergy, gameState.player.energy + 0.02);
        
        // 缓慢老化
        agingProcess();
        
        // 更新UI
        updateUI();
    }
    
    // 继续游戏循环
    requestAnimationFrame(gameLoop);
}

// 页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    initGame();
    gameLoop();
});