// 游戏主类
class CellLifeRPG {
    constructor() {
        // 获取画布和上下文
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // 游戏状态
        this.isRunning = false;
        this.isPaused = false;
        this.gameTime = 0;
        
        // 玩家状态
        this.player = {
            health: 100,
            maxHealth: 100,
            energy: 100,
            maxEnergy: 100,
            resources: 0,
            level: 1,
            experience: 0,
            position: {
                x: this.canvas.width / 2,
                y: this.canvas.height / 2
            },
            size: 30,
            speed: 5,
            color: '#e94560',
            direction: {
                x: 0,
                y: 0
            },
            organelles: [],
            abilities: []
        };
        
        // 游戏实体
        this.foods = [];
        this.viruses = [];
        this.toxins = [];
        this.allies = [];
        this.enemies = [];
        
        // 游戏配置
        this.config = {
            spawnRate: {
                food: 0.5,
                virus: 0.1,
                toxin: 0.1,
                ally: 0.05,
                enemy: 0.05
            },
            maxEntities: {
                food: 50,
                virus: 10,
                toxin: 10,
                ally: 5,
                enemy: 5
            }
        };
        
        // 任务系统
        this.quests = [
            {
                id: 1,
                title: "收集食物",
                description: "收集10个食物颗粒",
                progress: 0,
                goal: 10,
                completed: false,
                reward: { resources: 50, experience: 20 }
            },
            {
                id: 2,
                title: "消灭病毒",
                description: "消灭3个病毒",
                progress: 0,
                goal: 3,
                completed: false,
                reward: { resources: 100, experience: 50 }
            },
            {
                id: 3,
                title: "达到等级2",
                description: "升级到2级",
                progress: 0,
                goal: 100,
                completed: false,
                reward: { resources: 150, experience: 0 }
            }
        ];
        
        // 细胞器库
        this.organelleLibrary = [
            {
                id: 1,
                name: "线粒体",
                description: "增加能量恢复速度",
                effect: { energyRegen: 2 },
                color: "#f1c40f",
                cost: 50
            },
            {
                id: 2,
                name: "核糖体",
                description: "增加资源收集量",
                effect: { resourceBonus: 1.5 },
                color: "#3498db",
                cost: 75
            },
            {
                id: 3,
                name: "溶酶体",
                description: "提高病毒抵抗力",
                effect: { virusResistance: 20 },
                color: "#e74c3c",
                cost: 100
            },
            {
                id: 4,
                name: "高尔基体",
                description: "解锁新的能力",
                effect: { abilityUnlock: "净化" },
                color: "#9b59b6",
                cost: 150
            }
        ];
        
        // 能力库
        this.abilityLibrary = [
            {
                id: 1,
                name: "吞噬",
                description: "快速吞噬周围的食物",
                cost: 20,
                cooldown: 5000,
                radius: 100
            },
            {
                id: 2,
                name: "分裂",
                description: "创建一个临时的分身",
                cost: 30,
                cooldown: 10000
            },
            {
                id: 3,
                name: "净化",
                description: "清除周围的毒素",
                cost: 15,
                cooldown: 7000,
                radius: 150
            },
            {
                id: 4,
                name: "强化",
                description: "暂时提高所有属性",
                cost: 40,
                cooldown: 15000,
                duration: 8000
            }
        ];
        
        // 初始化UI元素
        this.ui = {
            health: document.getElementById('health'),
            energy: document.getElementById('energy'),
            resources: document.getElementById('resources'),
            level: document.getElementById('level'),
            organelleSlots: document.getElementById('organelleSlots'),
            abilityButtons: document.getElementById('abilityButtons'),
            questList: document.getElementById('questList'),
            startGameBtn: document.getElementById('startGameBtn'),
            pauseGameBtn: document.getElementById('pauseGameBtn'),
            restartGameBtn: document.getElementById('restartGameBtn')
        };
        
        // 时间管理
        this.lastTime = 0;
        this.abilityCooldowns = {};
        
        // 绑定事件监听器
        this.bindEventListeners();
        
        // 初始化UI
        this.initUI();
        
        // 更新UI显示
        this.updateUI();
    }
    
    // 绑定事件监听器
    bindEventListeners() {
        // 游戏控制按钮
        this.ui.startGameBtn.addEventListener('click', () => this.startGame());
        this.ui.pauseGameBtn.addEventListener('click', () => this.togglePause());
        this.ui.restartGameBtn.addEventListener('click', () => this.restartGame());
        
        // 键盘控制
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // 鼠标控制
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
    }
    
    // 初始化UI
    initUI() {
        // 创建细胞器插槽
        for (let i = 0; i < 6; i++) {
            const slot = document.createElement('div');
            slot.className = 'slot';
            slot.dataset.index = i;
            slot.addEventListener('click', () => this.openOrganelleShop(i));
            this.ui.organelleSlots.appendChild(slot);
        }
        
        // 创建初始能力按钮
        this.abilityLibrary.slice(0, 2).forEach(ability => {
            this.createAbilityButton(ability);
        });
        
        // 更新任务列表
        this.updateQuestList();
    }
    
    // 创建能力按钮
    createAbilityButton(ability) {
        const button = document.createElement('button');
        button.className = 'ability-btn';
        button.innerHTML = `${ability.name}<br>(${ability.cost}能量)`;
        button.dataset.abilityId = ability.id;
        button.addEventListener('click', () => this.useAbility(ability.id));
        this.ui.abilityButtons.appendChild(button);
        
        // 初始化冷却时间
        this.abilityCooldowns[ability.id] = 0;
    }
    
    // 打开细胞器商店
    openOrganelleShop(slotIndex) {
        if (!this.isRunning || this.isPaused) return;
        
        // 这里可以实现更复杂的商店界面
        // 简单实现：随机提供一个细胞器供购买
        const availableOrganelles = this.organelleLibrary.filter(
            organelle => organelle.cost <= this.player.resources
        );
        
        if (availableOrganelles.length === 0) {
            alert('资源不足，无法购买细胞器！');
            return;
        }
        
        const randomOrganelle = availableOrganelles[Math.floor(Math.random() * availableOrganelles.length)];
        
        if (confirm(`是否花费${randomOrganelle.cost}资源购买${randomOrganelle.name}？\n${randomOrganelle.description}`)) {
            this.player.resources -= randomOrganelle.cost;
            this.installOrganelle(randomOrganelle, slotIndex);
            this.updateUI();
        }
    }
    
    // 安装细胞器
    installOrganelle(organelle, slotIndex) {
        // 移除已有的细胞器（如果有）
        const existingIndex = this.player.organelles.findIndex(o => o.slotIndex === slotIndex);
        if (existingIndex !== -1) {
            this.player.organelles.splice(existingIndex, 1);
        }
        
        // 安装新细胞器
        const organelleToInstall = { ...organelle, slotIndex };
        this.player.organelles.push(organelleToInstall);
        
        // 更新插槽UI
        const slot = this.ui.organelleSlots.children[slotIndex];
        slot.className = 'slot has-item';
        slot.style.backgroundColor = organelle.color;
        slot.innerHTML = organelle.name;
        
        // 应用细胞器效果
        this.applyOrganelleEffects();
    }
    
    // 应用细胞器效果
    applyOrganelleEffects() {
        // 重置所有效果
        this.player.energyRegen = 1;
        this.player.resourceBonus = 1;
        this.player.virusResistance = 0;
        
        // 应用每个细胞器的效果
        this.player.organelles.forEach(organelle => {
            if (organelle.effect.energyRegen) {
                this.player.energyRegen = organelle.effect.energyRegen;
            }
            if (organelle.effect.resourceBonus) {
                this.player.resourceBonus = organelle.effect.resourceBonus;
            }
            if (organelle.effect.virusResistance) {
                this.player.virusResistance = organelle.effect.virusResistance;
            }
            if (organelle.effect.abilityUnlock) {
                const abilityToUnlock = this.abilityLibrary.find(a => a.name === organelle.effect.abilityUnlock);
                if (abilityToUnlock && !this.ui.abilityButtons.querySelector(`[data-ability-id="${abilityToUnlock.id}"]`)) {
                    this.createAbilityButton(abilityToUnlock);
                }
            }
        });
    }
    
    // 使用能力
    useAbility(abilityId) {
        if (!this.isRunning || this.isPaused) return;
        
        const now = Date.now();
        const ability = this.abilityLibrary.find(a => a.id === abilityId);
        
        // 检查冷却时间
        if (this.abilityCooldowns[abilityId] > now) {
            const remaining = Math.ceil((this.abilityCooldowns[abilityId] - now) / 1000);
            alert(`技能冷却中，还剩${remaining}秒！`);
            return;
        }
        
        // 检查能量
        if (this.player.energy < ability.cost) {
            alert('能量不足！');
            return;
        }
        
        // 消耗能量
        this.player.energy -= ability.cost;
        
        // 设置冷却时间
        this.abilityCooldowns[abilityId] = now + ability.cooldown;
        
        // 根据能力类型执行效果
        switch (abilityId) {
            case 1: // 吞噬
                this.abilityConsume(ability.radius);
                break;
            case 2: // 分裂
                this.abilitySplit();
                break;
            case 3: // 净化
                this.abilityPurify(ability.radius);
                break;
            case 4: // 强化
                this.abilityEnhance(ability.duration);
                break;
        }
        
        this.updateUI();
    }
    
    // 吞噬能力效果
    abilityConsume(radius) {
        const foodsToRemove = [];
        
        this.foods.forEach((food, index) => {
            const dx = food.x - this.player.position.x;
            const dy = food.y - this.player.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= radius) {
                foodsToRemove.push(index);
                this.collectFood(food);
            }
        });
        
        // 从后往前删除，避免索引问题
        for (let i = foodsToRemove.length - 1; i >= 0; i--) {
            this.foods.splice(foodsToRemove[i], 1);
        }
    }
    
    // 分裂能力效果
    abilitySplit() {
        const clone = {
            x: this.player.position.x + 50,
            y: this.player.position.y,
            size: this.player.size * 0.7,
            color: this.player.color,
            life: 5000, // 5秒生命值
            creationTime: Date.now()
        };
        
        this.allies.push(clone);
    }
    
    // 净化能力效果
    abilityPurify(radius) {
        const toxinsToRemove = [];
        
        this.toxins.forEach((toxin, index) => {
            const dx = toxin.x - this.player.position.x;
            const dy = toxin.y - this.player.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= radius) {
                toxinsToRemove.push(index);
            }
        });
        
        // 从后往前删除，避免索引问题
        for (let i = toxinsToRemove.length - 1; i >= 0; i--) {
            this.toxins.splice(toxinsToRemove[i], 1);
        }
        
        // 恢复一些生命值
        this.player.health = Math.min(this.player.health + 10, this.player.maxHealth);
    }
    
    // 强化能力效果
    abilityEnhance(duration) {
        const originalSpeed = this.player.speed;
        const originalSize = this.player.size;
        
        // 增强属性
        this.player.speed *= 1.5;
        this.player.size *= 1.2;
        
        // 设置定时器恢复原状
        setTimeout(() => {
            this.player.speed = originalSpeed;
            this.player.size = originalSize;
        }, duration);
    }
    
    // 更新任务进度
    updateQuestProgress(type, amount = 1) {
        this.quests.forEach(quest => {
            if (quest.completed) return;
            
            switch (type) {
                case 'food':
                    if (quest.id === 1) {
                        quest.progress = Math.min(quest.progress + amount, quest.goal);
                    }
                    break;
                case 'virus':
                    if (quest.id === 2) {
                        quest.progress = Math.min(quest.progress + amount, quest.goal);
                    }
                    break;
                case 'experience':
                    if (quest.id === 3) {
                        quest.progress = Math.min(this.player.experience, quest.goal);
                    }
                    break;
            }
            
            // 检查任务是否完成
            if (quest.progress >= quest.goal && !quest.completed) {
                quest.completed = true;
                this.rewardQuest(quest);
            }
        });
        
        this.updateQuestList();
    }
    
    // 奖励任务完成
    rewardQuest(quest) {
        if (quest.reward.resources) {
            this.player.resources += quest.reward.resources;
        }
        if (quest.reward.experience) {
            this.player.experience += quest.reward.experience;
            this.checkLevelUp();
        }
        
        alert(`任务完成: ${quest.title}\n奖励: 资源 ${quest.reward.resources || 0}, 经验 ${quest.reward.experience || 0}`);
        this.updateUI();
    }
    
    // 更新任务列表UI
    updateQuestList() {
        this.ui.questList.innerHTML = '';
        
        this.quests.forEach(quest => {
            const questItem = document.createElement('div');
            questItem.className = `quest-item ${quest.completed ? 'completed' : ''}`;
            
            const title = document.createElement('div');
            title.style.fontWeight = 'bold';
            title.textContent = quest.title;
            
            const description = document.createElement('div');
            description.style.fontSize = '0.9em';
            description.textContent = quest.description;
            
            const progress = document.createElement('div');
            progress.style.fontSize = '0.8em';
            progress.style.marginTop = '5px';
            progress.textContent = `${quest.progress}/${quest.goal}`;
            
            questItem.appendChild(title);
            questItem.appendChild(description);
            questItem.appendChild(progress);
            
            this.ui.questList.appendChild(questItem);
        });
    }
    
    // 开始游戏
    startGame() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.isPaused = false;
        this.lastTime = performance.now();
        
        // 开始游戏循环
        this.gameLoop();
        
        // 更新UI状态
        this.ui.startGameBtn.disabled = true;
        this.ui.pauseGameBtn.disabled = false;
    }
    
    // 暂停/继续游戏
    togglePause() {
        if (!this.isRunning) return;
        
        this.isPaused = !this.isPaused;
        
        if (!this.isPaused) {
            this.lastTime = performance.now();
            this.gameLoop();
        }
    }
    
    // 重新开始游戏
    restartGame() {
        // 重置游戏状态
        this.isRunning = false;
        this.isPaused = false;
        this.gameTime = 0;
        
        // 重置玩家状态
        this.player.health = 100;
        this.player.maxHealth = 100;
        this.player.energy = 100;
        this.player.maxEnergy = 100;
        this.player.resources = 0;
        this.player.level = 1;
        this.player.experience = 0;
        this.player.position.x = this.canvas.width / 2;
        this.player.position.y = this.canvas.height / 2;
        this.player.size = 30;
        this.player.speed = 5;
        this.player.direction.x = 0;
        this.player.direction.y = 0;
        this.player.organelles = [];
        this.player.abilities = [];
        
        // 清空实体
        this.foods = [];
        this.viruses = [];
        this.toxins = [];
        this.allies = [];
        this.enemies = [];
        
        // 重置任务
        this.quests.forEach(quest => {
            quest.progress = 0;
            quest.completed = false;
        });
        
        // 重置UI
        this.ui.organelleSlots.innerHTML = '';
        this.ui.abilityButtons.innerHTML = '';
        this.initUI();
        this.updateUI();
        
        // 更新按钮状态
        this.ui.startGameBtn.disabled = false;
        this.ui.pauseGameBtn.disabled = true;
        
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    // 游戏主循环
    gameLoop(timestamp) {
        if (!this.isRunning || this.isPaused) return;
        
        // 计算时间差
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        // 更新游戏时间
        this.gameTime += deltaTime;
        
        // 更新游戏状态
        this.update(deltaTime);
        
        // 渲染游戏
        this.render();
        
        // 检查游戏是否结束
        if (this.player.health <= 0) {
            this.gameOver();
            return;
        }
        
        // 继续游戏循环
        requestAnimationFrame(this.gameLoop.bind(this));
    }
    
    // 更新游戏状态
    update(deltaTime) {
        // 更新玩家位置
        this.updatePlayerPosition(deltaTime);
        
        // 生成食物和其他实体
        this.spawnEntities(deltaTime);
        
        // 更新实体
        this.updateEntities(deltaTime);
        
        // 检查碰撞
        this.checkCollisions();
        
        // 恢复能量
        this.regenerateEnergy(deltaTime);
        
        // 检查等级提升
        this.checkLevelUp();
        
        // 更新UI
        this.updateUI();
    }
    
    // 更新玩家位置
    updatePlayerPosition(deltaTime) {
        // 根据方向移动玩家
        this.player.position.x += this.player.direction.x * this.player.speed;
        this.player.position.y += this.player.direction.y * this.player.speed;
        
        // 边界检查
        if (this.player.position.x < this.player.size) {
            this.player.position.x = this.player.size;
        }
        if (this.player.position.x > this.canvas.width - this.player.size) {
            this.player.position.x = this.canvas.width - this.player.size;
        }
        if (this.player.position.y < this.player.size) {
            this.player.position.y = this.player.size;
        }
        if (this.player.position.y > this.canvas.height - this.player.size) {
            this.player.position.y = this.canvas.height - this.player.size;
        }
    }
    
    // 生成实体
    spawnEntities(deltaTime) {
        // 根据生成率和最大数量生成食物
        if (this.foods.length < this.config.maxEntities.food && Math.random() < this.config.spawnRate.food * deltaTime / 1000) {
            this.spawnFood();
        }
        
        // 生成病毒
        if (this.viruses.length < this.config.maxEntities.virus && Math.random() < this.config.spawnRate.virus * deltaTime / 1000) {
            this.spawnVirus();
        }
        
        // 生成毒素
        if (this.toxins.length < this.config.maxEntities.toxin && Math.random() < this.config.spawnRate.toxin * deltaTime / 1000) {
            this.spawnToxin();
        }
        
        // 生成敌人
        if (this.enemies.length < this.config.maxEntities.enemy && Math.random() < this.config.spawnRate.enemy * deltaTime / 1000) {
            this.spawnEnemy();
        }
    }
    
    // 生成食物
    spawnFood() {
        const food = {
            x: Math.random() * (this.canvas.width - 20) + 10,
            y: Math.random() * (this.canvas.height - 20) + 10,
            size: Math.random() * 5 + 5,
            color: '#2ecc71',
            value: Math.floor(Math.random() * 5) + 1
        };
        
        this.foods.push(food);
    }
    
    // 生成病毒
    spawnVirus() {
        const virus = {
            x: Math.random() * (this.canvas.width - 30) + 15,
            y: Math.random() * (this.canvas.height - 30) + 15,
            size: Math.random() * 10 + 15,
            color: '#e74c3c',
            damage: Math.floor(Math.random() * 5) + 5,
            speed: Math.random() * 2 + 1
        };
        
        this.viruses.push(virus);
    }
    
    // 生成毒素
    spawnToxin() {
        const toxin = {
            x: Math.random() * (this.canvas.width - 20) + 10,
            y: Math.random() * (this.canvas.height - 20) + 10,
            size: Math.random() * 8 + 8,
            color: '#95a5a6',
            damage: Math.floor(Math.random() * 3) + 2,
            duration: 5000,
            spawnTime: Date.now()
        };
        
        this.toxins.push(toxin);
    }
    
    // 生成敌人
    spawnEnemy() {
        const enemy = {
            x: Math.random() * (this.canvas.width - 40) + 20,
            y: Math.random() * (this.canvas.height - 40) + 20,
            size: Math.random() * 15 + 25,
            color: '#c0392b',
            health: 50,
            damage: 10,
            speed: Math.random() * 2 + 2
        };
        
        this.enemies.push(enemy);
    }
    
    // 更新实体
    updateEntities(deltaTime) {
        // 更新病毒移动
        this.viruses.forEach(virus => {
            // 病毒向玩家移动
            const dx = this.player.position.x - virus.x;
            const dy = this.player.position.y - virus.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
                virus.x += (dx / distance) * virus.speed;
                virus.y += (dy / distance) * virus.speed;
            }
        });
        
        // 更新敌人移动
        this.enemies.forEach(enemy => {
            // 敌人向玩家移动
            const dx = this.player.position.x - enemy.x;
            const dy = this.player.position.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
                enemy.x += (dx / distance) * enemy.speed;
                enemy.y += (dy / distance) * enemy.speed;
            }
        });
        
        // 更新毒素持续时间
        const now = Date.now();
        this.toxins = this.toxins.filter(toxin => now - toxin.spawnTime < toxin.duration);
        
        // 更新分身持续时间
        this.allies = this.allies.filter(clone => now - clone.creationTime < clone.life);
        
        // 检查玩家是否站在毒素上
        this.toxins.forEach(toxin => {
            const dx = toxin.x - this.player.position.x;
            const dy = toxin.y - this.player.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= this.player.size + toxin.size) {
                this.player.health = Math.max(this.player.health - toxin.damage * (deltaTime / 1000), 0);
            }
        });
    }
    
    // 检查碰撞
    checkCollisions() {
        // 检查食物碰撞
        this.foods = this.foods.filter(food => {
            const dx = food.x - this.player.position.x;
            const dy = food.y - this.player.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= this.player.size + food.size) {
                this.collectFood(food);
                return false;
            }
            return true;
        });
        
        // 检查病毒碰撞
        this.viruses = this.viruses.filter(virus => {
            const dx = virus.x - this.player.position.x;
            const dy = virus.y - this.player.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= this.player.size + virus.size) {
                // 计算实际伤害（考虑抵抗力）
                const actualDamage = Math.max(virus.damage - (this.player.virusResistance / 100) * virus.damage, 1);
                this.player.health = Math.max(this.player.health - actualDamage, 0);
                this.updateQuestProgress('virus');
                return false;
            }
            return true;
        });
        
        // 检查敌人碰撞
        this.enemies = this.enemies.filter(enemy => {
            const dx = enemy.x - this.player.position.x;
            const dy = enemy.y - this.player.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= this.player.size + enemy.size) {
                // 简单的战斗系统
                const playerDamage = this.player.size / 10;
                enemy.health -= playerDamage;
                
                if (enemy.health <= 0) {
                    // 敌人死亡，获得奖励
                    this.player.resources += 20;
                    this.player.experience += 15;
                    this.updateQuestProgress('experience');
                    return false;
                } else {
                    // 敌人反击
                    this.player.health = Math.max(this.player.health - enemy.damage, 0);
                }
            }
            return true;
        });
        
        // 检查分身和其他实体的碰撞
        this.allies.forEach(clone => {
            // 分身收集食物
            this.foods = this.foods.filter(food => {
                const dx = food.x - clone.x;
                const dy = food.y - clone.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance <= clone.size + food.size) {
                    this.collectFood(food);
                    return false;
                }
                return true;
            });
            
            // 分身消灭病毒
            this.viruses = this.viruses.filter(virus => {
                const dx = virus.x - clone.x;
                const dy = virus.y - clone.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance <= clone.size + virus.size) {
                    this.updateQuestProgress('virus');
                    return false;
                }
                return true;
            });
        });
    }
    
    // 收集食物
    collectFood(food) {
        // 增加资源（考虑收集加成）
        const resourcesGained = Math.floor(food.value * this.player.resourceBonus);
        this.player.resources += resourcesGained;
        
        // 增加经验
        this.player.experience += food.value;
        this.updateQuestProgress('experience');
        
        // 更新食物收集任务
        this.updateQuestProgress('food');
        
        // 消耗能量（根据食物价值）
        this.player.energy = Math.min(this.player.energy + food.value * 2, this.player.maxEnergy);
    }
    
    // 恢复能量
    regenerateEnergy(deltaTime) {
        const energyRegen = (this.player.energyRegen * deltaTime) / 1000;
        this.player.energy = Math.min(this.player.energy + energyRegen, this.player.maxEnergy);
    }
    
    // 检查等级提升
    checkLevelUp() {
        const requiredExp = this.player.level * 100;
        
        if (this.player.experience >= requiredExp) {
            // 升级
            this.player.level++;
            this.player.experience -= requiredExp;
            
            // 提升属性
            this.player.maxHealth += 20;
            this.player.health = this.player.maxHealth;
            this.player.maxEnergy += 10;
            this.player.energy = this.player.maxEnergy;
            
            alert(`升级了！当前等级：${this.player.level}\n属性提升：生命值+20，能量+10`);
        }
    }
    
    // 更新UI
    updateUI() {
        // 更新状态显示
        this.ui.health.textContent = Math.floor(this.player.health);
        this.ui.energy.textContent = Math.floor(this.player.energy);
        this.ui.resources.textContent = this.player.resources;
        this.ui.level.textContent = this.player.level;
        
        // 更新能力按钮状态
        const now = Date.now();
        const abilityButtons = this.ui.abilityButtons.querySelectorAll('.ability-btn');
        
        abilityButtons.forEach(button => {
            const abilityId = parseInt(button.dataset.abilityId);
            const ability = this.abilityLibrary.find(a => a.id === abilityId);
            
            // 检查能量
            const hasEnergy = this.player.energy >= ability.cost;
            
            // 检查冷却时间
            const isOnCooldown = this.abilityCooldowns[abilityId] > now;
            
            // 设置按钮状态
            button.disabled = !hasEnergy || isOnCooldown;
            
            // 显示冷却时间
            if (isOnCooldown) {
                const remaining = Math.ceil((this.abilityCooldowns[abilityId] - now) / 1000);
                button.innerHTML = `${ability.name}<br>(${remaining}s)`;
            } else {
                button.innerHTML = `${ability.name}<br>(${ability.cost}能量)`;
            }
        });
    }
    
    // 渲染游戏
    render() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 渲染背景
        this.renderBackground();
        
        // 渲染食物
        this.renderFoods();
        
        // 渲染病毒
        this.renderViruses();
        
        // 渲染毒素
        this.renderToxins();
        
        // 渲染敌人
        this.renderEnemies();
        
        // 渲染分身
        this.renderAllies();
        
        // 渲染玩家
        this.renderPlayer();
        
        // 渲染游戏信息
        this.renderGameInfo();
    }
    
    // 渲染背景
    renderBackground() {
        // 绘制渐变背景
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2,
            this.canvas.height / 2,
            0,
            this.canvas.width / 2,
            this.canvas.height / 2,
            this.canvas.width
        );
        gradient.addColorStop(0, '#0f3460');
        gradient.addColorStop(1, '#16213e');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制一些背景元素（模拟细胞环境）
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (let i = 0; i < 50; i++) {
            this.ctx.beginPath();
            this.ctx.arc(
                Math.random() * this.canvas.width,
                Math.random() * this.canvas.height,
                Math.random() * 3 + 1,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
        }
    }
    
    // 渲染食物
    renderFoods() {
        this.foods.forEach(food => {
            this.ctx.beginPath();
            this.ctx.arc(food.x, food.y, food.size, 0, Math.PI * 2);
            
            // 添加渐变效果
            const gradient = this.ctx.createRadialGradient(
                food.x - food.size * 0.3, food.y - food.size * 0.3, 0,
                food.x, food.y, food.size
            );
            gradient.addColorStop(0, '#2ecc71');
            gradient.addColorStop(1, '#27ae60');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
            
            // 绘制食物值
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = '8px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(food.value.toString(), food.x, food.y);
        });
    }
    
    // 渲染病毒
    renderViruses() {
        this.viruses.forEach(virus => {
            this.ctx.beginPath();
            this.ctx.arc(virus.x, virus.y, virus.size, 0, Math.PI * 2);
            
            // 添加渐变效果
            const gradient = this.ctx.createRadialGradient(
                virus.x - virus.size * 0.3, virus.y - virus.size * 0.3, 0,
                virus.x, virus.y, virus.size
            );
            gradient.addColorStop(0, '#e74c3c');
            gradient.addColorStop(1, '#c0392b');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
            
            // 绘制病毒标记
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(virus.x - virus.size * 0.7, virus.y - virus.size * 0.7);
            this.ctx.lineTo(virus.x + virus.size * 0.7, virus.y + virus.size * 0.7);
            this.ctx.moveTo(virus.x + virus.size * 0.7, virus.y - virus.size * 0.7);
            this.ctx.lineTo(virus.x - virus.size * 0.7, virus.y + virus.size * 0.7);
            this.ctx.stroke();
        });
    }
    
    // 渲染毒素
    renderToxins() {
        this.toxins.forEach(toxin => {
            this.ctx.beginPath();
            this.ctx.arc(toxin.x, toxin.y, toxin.size, 0, Math.PI * 2);
            
            // 添加半透明效果
            this.ctx.fillStyle = 'rgba(149, 165, 166, 0.5)';
            this.ctx.fill();
            
            // 绘制毒素波纹效果
            this.ctx.strokeStyle = 'rgba(149, 165, 166, 0.3)';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(toxin.x, toxin.y, toxin.size + 5, 0, Math.PI * 2);
            this.ctx.stroke();
        });
    }
    
    // 渲染敌人
    renderEnemies() {
        this.enemies.forEach(enemy => {
            this.ctx.beginPath();
            this.ctx.arc(enemy.x, enemy.y, enemy.size, 0, Math.PI * 2);
            
            // 添加渐变效果
            const gradient = this.ctx.createRadialGradient(
                enemy.x - enemy.size * 0.3, enemy.y - enemy.size * 0.3, 0,
                enemy.x, enemy.y, enemy.size
            );
            gradient.addColorStop(0, '#c0392b');
            gradient.addColorStop(1, '#8e44ad');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
            
            // 绘制敌人健康条
            this.ctx.fillStyle = '#e74c3c';
            this.ctx.fillRect(
                enemy.x - enemy.size, 
                enemy.y - enemy.size - 10, 
                enemy.size * 2 * (enemy.health / 50), 
                5
            );
            
            // 绘制健康条边框
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(
                enemy.x - enemy.size, 
                enemy.y - enemy.size - 10, 
                enemy.size * 2, 
                5
            );
        });
    }
    
    // 渲染分身
    renderAllies() {
        this.allies.forEach(clone => {
            this.ctx.beginPath();
            this.ctx.arc(clone.x, clone.y, clone.size, 0, Math.PI * 2);
            
            // 添加半透明效果以区分玩家
            this.ctx.fillStyle = 'rgba(233, 69, 96, 0.7)';
            this.ctx.fill();
            
            // 绘制友方标记
            this.ctx.strokeStyle = '#2ecc71';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(clone.x, clone.y, clone.size + 3, 0, Math.PI * 2);
            this.ctx.stroke();
        });
    }
    
    // 渲染玩家
    renderPlayer() {
        // 绘制玩家主体
        this.ctx.beginPath();
        this.ctx.arc(
            this.player.position.x,
            this.player.position.y,
            this.player.size,
            0,
            Math.PI * 2
        );
        
        // 添加渐变效果
        const gradient = this.ctx.createRadialGradient(
            this.player.position.x - this.player.size * 0.3,
            this.player.position.y - this.player.size * 0.3,
            0,
            this.player.position.x,
            this.player.position.y,
            this.player.size
        );
        gradient.addColorStop(0, '#e94560');
        gradient.addColorStop(1, '#c0392b');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        
        // 绘制细胞器效果
        this.player.organelles.forEach(organelle => {
            // 简单的视觉效果表示细胞器
            const angle = (organelle.slotIndex / 6) * Math.PI * 2;
            const offsetX = Math.cos(angle) * (this.player.size + 15);
            const offsetY = Math.sin(angle) * (this.player.size + 15);
            
            this.ctx.beginPath();
            this.ctx.arc(
                this.player.position.x + offsetX,
                this.player.position.y + offsetY,
                8,
                0,
                Math.PI * 2
            );
            this.ctx.fillStyle = organelle.color;
            this.ctx.fill();
        });
        
        // 绘制玩家健康条
        this.renderHealthBar();
        
        // 绘制玩家能量条
        this.renderEnergyBar();
    }
    
    // 渲染健康条
    renderHealthBar() {
        const barWidth = this.player.size * 2;
        const barHeight = 5;
        const barX = this.player.position.x - this.player.size;
        const barY = this.player.position.y - this.player.size - 20;
        
        // 绘制背景
        this.ctx.fillStyle = '#34495e';
        this.ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // 绘制健康值
        const healthPercentage = this.player.health / this.player.maxHealth;
        this.ctx.fillStyle = healthPercentage > 0.5 ? '#2ecc71' : healthPercentage > 0.25 ? '#f1c40f' : '#e74c3c';
        this.ctx.fillRect(barX, barY, barWidth * healthPercentage, barHeight);
        
        // 绘制边框
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(barX, barY, barWidth, barHeight);
    }
    
    // 渲染能量条
    renderEnergyBar() {
        const barWidth = this.player.size * 2;
        const barHeight = 3;
        const barX = this.player.position.x - this.player.size;
        const barY = this.player.position.y - this.player.size - 12;
        
        // 绘制背景
        this.ctx.fillStyle = '#34495e';
        this.ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // 绘制能量值
        const energyPercentage = this.player.energy / this.player.maxEnergy;
        this.ctx.fillStyle = '#3498db';
        this.ctx.fillRect(barX, barY, barWidth * energyPercentage, barHeight);
    }
    
    // 渲染游戏信息
    renderGameInfo() {
        if (this.isPaused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = '30px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText('游戏暂停', this.canvas.width / 2, this.canvas.height / 2);
        }
    }
    
    // 游戏结束
    gameOver() {
        this.isRunning = false;
        
        // 显示游戏结束界面
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.font = '40px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('游戏结束', this.canvas.width / 2, this.canvas.height / 2 - 50);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '20px Arial';
        this.ctx.fillText(`最终等级: ${this.player.level}`, this.canvas.width / 2, this.canvas.height / 2);
        this.ctx.fillText(`收集资源: ${this.player.resources}`, this.canvas.width / 2, this.canvas.height / 2 + 30);
        this.ctx.fillText('点击重新开始按钮再来一局', this.canvas.width / 2, this.canvas.height / 2 + 70);
        
        // 更新按钮状态
        this.ui.startGameBtn.disabled = true;
        this.ui.pauseGameBtn.disabled = true;
    }
    
    // 键盘按下处理
    handleKeyDown(e) {
        switch (e.key) {
            case 'w':
            case 'ArrowUp':
                this.player.direction.y = -1;
                break;
            case 's':
            case 'ArrowDown':
                this.player.direction.y = 1;
                break;
            case 'a':
            case 'ArrowLeft':
                this.player.direction.x = -1;
                break;
            case 'd':
            case 'ArrowRight':
                this.player.direction.x = 1;
                break;
            case ' ': // 空格键使用第一个能力
                if (this.isRunning && !this.isPaused && this.abilityLibrary.length > 0) {
                    this.useAbility(this.abilityLibrary[0].id);
                }
                break;
            case 'p': // P键暂停/继续
                if (this.isRunning) {
                    this.togglePause();
                }
                break;
        }
    }
    
    // 键盘松开处理
    handleKeyUp(e) {
        switch (e.key) {
            case 'w':
            case 'ArrowUp':
                if (this.player.direction.y === -1) {
                    this.player.direction.y = 0;
                }
                break;
            case 's':
            case 'ArrowDown':
                if (this.player.direction.y === 1) {
                    this.player.direction.y = 0;
                }
                break;
            case 'a':
            case 'ArrowLeft':
                if (this.player.direction.x === -1) {
                    this.player.direction.x = 0;
                }
                break;
            case 'd':
            case 'ArrowRight':
                if (this.player.direction.x === 1) {
                    this.player.direction.x = 0;
                }
                break;
        }
    }
    
    // 鼠标移动处理（用于控制方向）
    handleMouseMove(e) {
        if (!this.isRunning || this.isPaused) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        // 计算方向向量
        const dx = mouseX - this.player.position.x;
        const dy = mouseY - this.player.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // 归一化方向向量
        if (distance > 0) {
            this.player.direction.x = dx / distance;
            this.player.direction.y = dy / distance;
        }
    }
    
    // 鼠标点击处理
    handleClick(e) {
        // 可以在这里添加鼠标点击相关的交互逻辑
    }
}

// 当页面加载完成后初始化游戏
window.addEventListener('load', () => {
    const game = new CellLifeRPG();
});