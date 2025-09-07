/**
 * 细胞教育游戏主脚本
 * 实现细胞结构探索、细胞器学习和知识问答功能
 */

class CellEducationGame {
    constructor() {
        // 初始化游戏状态
        this.currentScreen = 'start';
        this.difficulty = 'easy';
        this.score = 0;
        this.progress = 0;
        this.currentChapter = 1;
        this.totalChapters = 5;
        this.organellesFound = 0;
        this.totalOrganelles = 10;
        this.challengeProgress = 0;
        this.challengeTotal = 3;
        this.startTime = null;
        this.quizCorrect = 0;
        this.quizTotal = 0;
        this.highestCombo = 0;
        this.currentCombo = 0;
        
        // 细胞器数据
        this.organellesData = {
            membrane: {
                name: '细胞膜',
                description: '细胞膜是细胞的外层边界，控制物质进出细胞，维持细胞内部环境的稳定。',
                functions: [
                    '控制物质进出细胞',
                    '保护细胞内部结构',
                    '参与细胞间信息交流',
                    '维持细胞形态'
                ],
                image: 'https://via.placeholder.com/300x200?text=细胞膜',
                importance: '细胞膜是细胞的门户，确保细胞与外界环境的物质交换和信息传递。'
            },
            cytoplasm: {
                name: '细胞质',
                description: '细胞质是细胞膜内、细胞核外的胶状物质，包含细胞器和细胞骨架。',
                functions: [
                    '为细胞器提供稳定环境',
                    '参与物质运输',
                    '作为许多生化反应的场所',
                    '维持细胞形状'
                ],
                image: 'https://via.placeholder.com/300x200?text=细胞质',
                importance: '细胞质是细胞内各种活动的基础平台，支撑着细胞的正常功能。'
            },
            nucleus: {
                name: '细胞核',
                description: '细胞核是细胞的控制中心，包含遗传物质DNA，控制细胞的生长、代谢和繁殖。',
                functions: [
                    '储存和复制遗传物质',
                    '控制基因表达',
                    '调控细胞代谢活动',
                    '参与细胞分裂'
                ],
                image: 'https://via.placeholder.com/300x200?text=细胞核',
                importance: '细胞核是细胞的"大脑"，决定了细胞的特性和功能。'
            },
            nucleolus: {
                name: '核仁',
                description: '核仁是细胞核内的球形结构，主要功能是合成核糖体RNA并组装核糖体亚单位。',
                functions: [
                    '合成核糖体RNA',
                    '组装核糖体亚单位',
                    '参与蛋白质合成调控'
                ],
                image: 'https://via.placeholder.com/300x200?text=核仁',
                importance: '核仁对蛋白质合成至关重要，影响整个细胞的功能。'
            },
            chromosomes: {
                name: '染色体(DNA)',
                description: '染色体是细胞核内由DNA和蛋白质组成的结构，携带遗传信息。',
                functions: [
                    '储存遗传信息',
                    '控制蛋白质合成',
                    '参与细胞分裂过程中的遗传物质分配'
                ],
                image: 'https://via.placeholder.com/300x200?text=染色体',
                importance: '染色体是遗传信息的载体，决定了生物的遗传特征。'
            },
            mitochondria: {
                name: '线粒体',
                description: '线粒体是细胞的"能量工厂"，通过细胞呼吸将有机物转化为能量（ATP）。',
                functions: [
                    '进行有氧呼吸',
                    '产生细胞所需的能量(ATP)',
                    '参与细胞凋亡过程'
                ],
                image: 'https://via.placeholder.com/300x200?text=线粒体',
                importance: '线粒体是细胞的能量中心，没有线粒体，细胞将无法获得足够的能量进行生命活动。'
            },
            ribosomes: {
                name: '核糖体',
                description: '核糖体是蛋白质合成的场所，根据mRNA的指令将氨基酸组装成蛋白质。',
                functions: [
                    '合成蛋白质',
                    '参与基因表达的翻译过程'
                ],
                image: 'https://via.placeholder.com/300x200?text=核糖体',
                importance: '核糖体是蛋白质合成的机器，而蛋白质是生命活动的主要承担者。'
            },
            er: {
                name: '内质网',
                description: '内质网是由膜连接而成的网状结构，分为粗面内质网和滑面内质网，参与蛋白质和脂质的合成与运输。',
                functions: [
                    '蛋白质的合成和加工',
                    '脂质的合成',
                    '物质运输',
                    '解毒作用'
                ],
                image: 'https://via.placeholder.com/300x200?text=内质网',
                importance: '内质网是细胞内物质合成和运输的重要通道。'
            },
            golgi: {
                name: '高尔基体',
                description: '高尔基体由扁平膜囊和小泡组成，主要功能是对来自内质网的蛋白质进行加工、分类和包装。',
                functions: [
                    '蛋白质的加工和修饰',
                    '蛋白质的分类和包装',
                    '参与细胞分泌物的形成'
                ],
                image: 'https://via.placeholder.com/300x200?text=高尔基体',
                importance: '高尔基体是细胞的"物流中心"，负责物质的分拣和运输。'
            },
            centrosome: {
                name: '中心体',
                description: '中心体是动物细胞中的细胞器，参与细胞分裂过程中纺锤体的形成。',
                functions: [
                    '参与细胞分裂',
                    '形成纺锤体',
                    '调控细胞周期'
                ],
                image: 'https://via.placeholder.com/300x200?text=中心体',
                importance: '中心体对细胞分裂至关重要，确保遗传物质平均分配到子细胞中。'
            },
            lysosomes: {
                name: '溶酶体',
                description: '溶酶体是含有多种水解酶的细胞器，负责分解衰老的细胞器和吞噬的病原体。',
                functions: [
                    '分解衰老或损伤的细胞器',
                    '吞噬和消化病原体',
                    '参与细胞自溶过程'
                ],
                image: 'https://via.placeholder.com/300x200?text=溶酶体',
                importance: '溶酶体是细胞的"回收站"和"防御系统"，维持细胞内环境的清洁和稳定。'
            }
        };
        
        // 知识问答数据
        this.quizQuestions = [
            {
                question: '哪个细胞器被称为细胞的"能量工厂"？',
                options: ['核糖体', '线粒体', '高尔基体', '细胞核'],
                correct: 1,
                explanation: '线粒体通过有氧呼吸将有机物转化为细胞可利用的能量（ATP），因此被称为细胞的"能量工厂"。'
            },
            {
                question: '细胞膜的主要功能是什么？',
                options: ['合成蛋白质', '控制物质进出', '储存遗传信息', '产生能量'],
                correct: 1,
                explanation: '细胞膜作为细胞的边界，控制着物质进出细胞，维持细胞内部环境的稳定。'
            },
            {
                question: '哪个细胞器负责蛋白质的合成？',
                options: ['核糖体', '内质网', '高尔基体', '溶酶体'],
                correct: 0,
                explanation: '核糖体是蛋白质合成的场所，它根据mRNA的指令将氨基酸组装成蛋白质。'
            },
            {
                question: '细胞核的主要功能是什么？',
                options: ['分解废物', '产生能量', '控制细胞活动', '运输物质'],
                correct: 2,
                explanation: '细胞核包含遗传物质DNA，控制着细胞的生长、代谢和繁殖等各种活动。'
            },
            {
                question: '中心体在细胞中的作用是什么？',
                options: ['参与细胞分裂', '合成脂质', '储存营养', '分解有机物'],
                correct: 0,
                explanation: '中心体参与细胞分裂过程中纺锤体的形成，确保染色体正确分配到子细胞中。'
            }
        ];
        
        // 当前发现的细胞器
        this.foundOrganelles = new Set();
        
        // 初始化DOM元素引用
        this.initDOMReferences();
        
        // 绑定事件监听器
        this.bindEventListeners();
    }
    
    // 初始化DOM元素引用
    initDOMReferences() {
        // 屏幕元素
        this.screens = {
            start: document.getElementById('start-screen'),
            game: document.getElementById('game-screen'),
            pause: document.getElementById('pause-screen'),
            help: document.getElementById('help-screen'),
            chapterComplete: document.getElementById('chapter-complete-screen'),
            gameComplete: document.getElementById('game-complete-screen')
        };
        
        // 按钮元素
        this.buttons = {
            start: document.getElementById('start-button'),
            pause: document.getElementById('pause-button'),
            resume: document.getElementById('resume-button'),
            restart: document.getElementById('restart-button'),
            restartMenu: document.getElementById('restart-menu-button'),
            quit: document.getElementById('quit-button'),
            help: document.getElementById('help-button'),
            closeHelp: document.getElementById('close-help-button'),
            hint: document.getElementById('hint-button'),
            changeDifficulty: document.getElementById('change-difficulty-button'),
            prevSection: document.getElementById('prev-section'),
            nextSection: document.getElementById('next-section'),
            nextChapter: document.getElementById('next-chapter-button'),
            playAgain: document.getElementById('play-again-button'),
            backToMain: document.getElementById('back-to-main-button')
        };
        
        // 难度选择按钮
        this.difficultyButtons = document.querySelectorAll('.difficulty-btn');
        
        // 游戏状态显示元素
        this.statusElements = {
            progressLevel: document.getElementById('progress-level'),
            progressValue: document.getElementById('progress-value'),
            score: document.getElementById('score'),
            organellesFound: document.getElementById('organelles-found'),
            currentSection: document.getElementById('current-section'),
            totalSections: document.getElementById('total-sections'),
            sectionName: document.getElementById('section-name'),
            challengeProgressBar: document.getElementById('challenge-progress-bar'),
            challengeProgressText: document.getElementById('challenge-progress-text')
        };
        
        // 细胞器信息面板
        this.infoPanel = {
            name: document.getElementById('organelle-name'),
            description: document.getElementById('organelle-description'),
            image: document.getElementById('organelle-image').querySelector('img'),
            functions: document.getElementById('organelle-functions')
        };
        
        // 细胞器元素
        this.organelleElements = document.querySelectorAll('.cell-organelle.interactive, .sub-organelle.interactive');
        
        // 当前挑战
        this.currentChallenge = document.getElementById('current-challenge');
        
        // 问答区域
        this.quizArea = {
            container: document.getElementById('quiz-area'),
            question: document.getElementById('quiz-question'),
            options: document.getElementById('quiz-options'),
            feedback: document.getElementById('quiz-feedback')
        };
        
        // 统计信息元素
        this.statsElements = {
            chapterScore: document.getElementById('chapter-score'),
            chapterOrganelles: document.getElementById('chapter-organelles'),
            chapterAccuracy: document.getElementById('chapter-accuracy'),
            finalScore: document.getElementById('final-score'),
            finalOrganelles: document.getElementById('final-organelles'),
            finalAccuracy: document.getElementById('final-accuracy'),
            completionTime: document.getElementById('completion-time')
        };
    }
    
    // 绑定事件监听器
    bindEventListeners() {
        // 屏幕切换按钮事件
        this.buttons.start.addEventListener('click', () => this.startGame());
        this.buttons.pause.addEventListener('click', () => this.showScreen('pause'));
        this.buttons.resume.addEventListener('click', () => this.showScreen('game'));
        this.buttons.quit.addEventListener('click', () => this.resetGame());
        this.buttons.restart.addEventListener('click', () => this.resetGame());
        this.buttons.restartMenu.addEventListener('click', () => this.resetGame());
        this.buttons.help.addEventListener('click', () => this.showScreen('help'));
        this.buttons.closeHelp.addEventListener('click', () => this.showScreen('game'));
        this.buttons.nextChapter.addEventListener('click', () => this.nextChapter());
        this.buttons.playAgain.addEventListener('click', () => this.resetGame());
        this.buttons.backToMain.addEventListener('click', () => this.resetGame());
        
        // 难度选择按钮事件
        this.difficultyButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.difficultyButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.difficulty = btn.dataset.difficulty;
            });
        });
        
        // 细胞器点击事件
        this.organelleElements.forEach(element => {
            element.addEventListener('click', () => {
                const organelleId = element.dataset.organelle;
                this.showOrganelleInfo(organelleId);
                
                // 更新发现的细胞器
                if (!this.foundOrganelles.has(organelleId)) {
                    this.foundOrganelles.add(organelleId);
                    this.organellesFound = this.foundOrganelles.size;
                    this.updateStatus();
                    
                    // 检查任务进度
                    this.updateChallengeProgress();
                }
            });
        });
        
        // 章节导航按钮事件
        this.buttons.prevSection.addEventListener('click', () => this.prevSection());
        this.buttons.nextSection.addEventListener('click', () => this.nextSection());
        
        // 提示按钮事件
        this.buttons.hint.addEventListener('click', () => this.showHint());
        
        // 调整难度按钮事件
        this.buttons.changeDifficulty.addEventListener('click', () => {
            this.showScreen('start');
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
        
        // 如果进入游戏屏幕且计时未开始，则开始计时
        if (screenName === 'game' && !this.startTime) {
            this.startTime = new Date();
        }
    }
    
    // 开始游戏
    startGame() {
        this.resetGameState();
        this.showScreen('game');
        this.updateStatus();
        this.updateChapterInfo();
        this.updateChallenge();
        
        // 根据难度调整游戏设置
        this.adjustDifficulty();
    }
    
    // 重置游戏状态
    resetGameState() {
        this.score = 0;
        this.progress = 0;
        this.currentChapter = 1;
        this.organellesFound = 0;
        this.challengeProgress = 0;
        this.startTime = null;
        this.quizCorrect = 0;
        this.quizTotal = 0;
        this.foundOrganelles.clear();
    }
    
    // 完全重置游戏
    resetGame() {
        this.resetGameState();
        this.showScreen('start');
        this.updateStatus();
        
        // 重置细胞器样式
        this.organelleElements.forEach(element => {
            element.style.opacity = '1';
            element.style.pointerEvents = 'auto';
        });
        
        // 重置信息面板
        this.infoPanel.name.textContent = '欢迎来到细胞世界';
        this.infoPanel.description.innerHTML = `
            <p>点击左侧细胞模型中的各个结构，了解它们的功能和重要性。</p>
            <p>完成挑战任务，收集知识积分，成为细胞学专家！</p>
        `;
        this.infoPanel.image.src = '';
        this.infoPanel.image.alt = '';
        this.infoPanel.functions.innerHTML = '';
        
        // 隐藏问答区域
        this.quizArea.container.classList.add('hidden');
    }
    
    // 根据难度调整游戏设置
    adjustDifficulty() {
        switch (this.difficulty) {
            case 'easy':
                this.challengeTotal = 3;
                this.quizTimeLimit = 60; // 秒
                break;
            case 'medium':
                this.challengeTotal = 5;
                this.quizTimeLimit = 45; // 秒
                break;
            case 'hard':
                this.challengeTotal = 8;
                this.quizTimeLimit = 30; // 秒
                break;
        }
        
        this.updateChallenge();
    }
    
    // 显示细胞器信息
    showOrganelleInfo(organelleId) {
        const organelle = this.organellesData[organelleId];
        
        if (organelle) {
            // 更新信息面板
            this.infoPanel.name.textContent = organelle.name;
            this.infoPanel.description.innerHTML = `<p>${organelle.description}</p><p><strong>重要性：</strong>${organelle.importance}</p>`;
            this.infoPanel.image.src = organelle.image;
            this.infoPanel.image.alt = organelle.name;
            
            // 更新功能列表
            this.infoPanel.functions.innerHTML = '';
            organelle.functions.forEach((func, index) => {
                const functionItem = document.createElement('div');
                functionItem.className = 'function-item';
                functionItem.innerHTML = `
                    <span class="function-icon">${index + 1}.</span>
                    <span class="function-text">${func}</span>
                `;
                this.infoPanel.functions.appendChild(functionItem);
            });
            
            // 添加知识积分
            this.score += 10;
            this.updateStatus();
        }
    }
    
    // 更新游戏状态显示
    updateStatus() {
        // 更新进度条
        this.progress = Math.min(Math.floor((this.organellesFound / this.totalOrganelles) * 100), 100);
        this.statusElements.progressLevel.style.width = `${this.progress}%`;
        this.statusElements.progressValue.textContent = `${this.progress}%`;
        
        // 更新分数
        this.statusElements.score.textContent = this.score;
        
        // 更新发现的细胞器数量
        this.statusElements.organellesFound.textContent = `${this.organellesFound}/${this.totalOrganelles}`;
        
        // 更新章节信息
        this.statusElements.currentSection.textContent = this.currentChapter;
        this.statusElements.totalSections.textContent = this.totalChapters;
    }
    
    // 更新章节信息
    updateChapterInfo() {
        const chapterNames = [
            '细胞结构基础',
            '能量转换系统',
            '蛋白质合成与运输',
            '细胞分裂与遗传',
            '细胞防御与通讯'
        ];
        
        if (chapterNames[this.currentChapter - 1]) {
            this.statusElements.sectionName.textContent = chapterNames[this.currentChapter - 1];
        }
        
        // 更新导航按钮状态
        this.buttons.prevSection.disabled = this.currentChapter <= 1;
        this.buttons.nextSection.disabled = this.currentChapter >= this.totalChapters;
    }
    
    // 更新挑战任务
    updateChallenge() {
        const challenges = [
            `探索细胞，点击至少${this.challengeTotal}个细胞器来了解它们`,
            '完成3个关于细胞器功能的知识问答',
            '找到并学习所有主要的细胞器结构'
        ];
        
        // 根据当前进度选择挑战
        let currentChallengeIndex = 0;
        if (this.challengeProgress >= this.challengeTotal) {
            currentChallengeIndex = 1;
        }
        if (this.organellesFound >= this.totalOrganelles * 0.8) {
            currentChallengeIndex = 2;
        }
        
        this.currentChallenge.textContent = challenges[currentChallengeIndex];
    }
    
    // 更新挑战进度
    updateChallengeProgress() {
        this.challengeProgress = this.foundOrganelles.size;
        
        // 更新挑战进度条
        const progressPercent = Math.min(Math.floor((this.challengeProgress / this.challengeTotal) * 100), 100);
        this.statusElements.challengeProgressBar.style.width = `${progressPercent}%`;
        this.statusElements.challengeProgressText.textContent = `${this.challengeProgress}/${this.challengeTotal}`;
        
        // 检查是否完成当前挑战
        if (this.challengeProgress >= this.challengeTotal && this.quizArea.container.classList.contains('hidden')) {
            // 显示知识问答
            this.showQuiz();
        }
        
        // 检查是否完成当前章节
        if (this.progress >= 100) {
            this.completeChapter();
        }
    }
    
    // 显示知识问答
    showQuiz() {
        // 随机选择一个问题
        const randomIndex = Math.floor(Math.random() * this.quizQuestions.length);
        const question = this.quizQuestions[randomIndex];
        
        // 更新问题和选项
        this.quizArea.question.textContent = question.question;
        this.quizArea.options.innerHTML = '';
        
        // 创建选项按钮
        question.options.forEach((option, index) => {
            const optionBtn = document.createElement('button');
            optionBtn.className = 'quiz-option';
            optionBtn.textContent = option;
            optionBtn.addEventListener('click', () => this.checkQuizAnswer(index, question));
            this.quizArea.options.appendChild(optionBtn);
        });
        
        // 显示问答区域
        this.quizArea.container.classList.remove('hidden');
        this.quizArea.feedback.classList.add('hidden');
    }
    
    // 检查问答答案
    checkQuizAnswer(selectedIndex, question) {
        const options = this.quizArea.options.querySelectorAll('.quiz-option');
        
        // 禁用所有选项
        options.forEach(option => {
            option.disabled = true;
        });
        
        // 标记正确和错误的选项
        options.forEach((option, index) => {
            if (index === question.correct) {
                option.classList.add('correct');
            } else if (index === selectedIndex) {
                option.classList.add('incorrect');
            }
        });
        
        // 更新统计信息
        this.quizTotal++;
        
        // 显示反馈
        this.quizArea.feedback.classList.remove('hidden');
        
        if (selectedIndex === question.correct) {
            // 回答正确
            this.quizCorrect++;
            this.score += 20;
            
            // 增加连击
            this.currentCombo++;
            this.highestCombo = Math.max(this.highestCombo, this.currentCombo);
            
            // 显示正确反馈
            this.quizArea.feedback.className = 'quiz-feedback correct';
            this.quizArea.feedback.textContent = `回答正确！获得20分。连击数: ${this.currentCombo}`;
        } else {
            // 回答错误
            this.currentCombo = 0;
            
            // 显示错误反馈
            this.quizArea.feedback.className = 'quiz-feedback incorrect';
            this.quizArea.feedback.textContent = `回答错误。正确答案是: ${question.options[question.correct]}`;
        }
        
        // 更新状态
        this.updateStatus();
        
        // 检查是否完成当前章节的问答要求
        if (this.quizCorrect >= 3) {
            // 延迟显示下一个问题或完成章节
            setTimeout(() => {
                if (this.progress >= 80) {
                    this.completeChapter();
                } else {
                    this.quizArea.container.classList.add('hidden');
                    this.updateChallenge();
                }
            }, 2000);
        } else {
            // 延迟显示下一个问题
            setTimeout(() => {
                this.showQuiz();
            }, 2000);
        }
    }
    
    // 显示提示
    showHint() {
        const hints = [
            '尝试点击细胞模型中的不同结构',
            '每个细胞器都有独特的功能，仔细阅读说明',
            '完成任务可以获得更多知识积分',
            '回答问题时要仔细思考，结合你学到的知识',
            '探索所有细胞器以获得完整的细胞知识'
        ];
        
        const randomHint = hints[Math.floor(Math.random() * hints.length)];
        alert(`💡 提示：${randomHint}`);
        
        // 消耗一些分数作为提示成本
        if (this.score >= 5) {
            this.score -= 5;
            this.updateStatus();
        }
    }
    
    // 上一节
    prevSection() {
        if (this.currentChapter > 1) {
            this.currentChapter--;
            this.updateChapterInfo();
            this.updateChallenge();
        }
    }
    
    // 下一节
    nextSection() {
        if (this.currentChapter < this.totalChapters) {
            this.currentChapter++;
            this.updateChapterInfo();
            this.updateChallenge();
        }
    }
    
    // 完成当前章节
    completeChapter() {
        // 计算章节统计信息
        const accuracy = this.quizTotal > 0 ? Math.round((this.quizCorrect / this.quizTotal) * 100) : 0;
        
        // 更新章节完成界面的统计信息
        this.statsElements.chapterScore.textContent = this.score;
        this.statsElements.chapterOrganelles.textContent = this.organellesFound;
        this.statsElements.chapterAccuracy.textContent = accuracy;
        
        // 显示章节完成界面
        this.showScreen('chapterComplete');
    }
    
    // 进入下一个章节
    nextChapter() {
        if (this.currentChapter < this.totalChapters) {
            // 重置当前章节的挑战进度
            this.challengeProgress = 0;
            
            // 进入下一个章节
            this.currentChapter++;
            
            // 更新界面
            this.updateChapterInfo();
            this.updateChallenge();
            this.updateStatus();
            
            // 返回游戏界面
            this.showScreen('game');
        } else {
            // 完成所有章节，显示游戏完成界面
            this.completeGame();
        }
    }
    
    // 完成游戏
    completeGame() {
        // 计算游戏完成时间
        const endTime = new Date();
        const completionTime = Math.floor((endTime - this.startTime) / 60000); // 转换为分钟
        
        // 计算总正确率
        const totalAccuracy = this.quizTotal > 0 ? Math.round((this.quizCorrect / this.quizTotal) * 100) : 0;
        
        // 更新游戏完成界面的统计信息
        this.statsElements.finalScore.textContent = this.score;
        this.statsElements.finalOrganelles.textContent = this.organellesFound;
        this.statsElements.finalAccuracy.textContent = totalAccuracy;
        this.statsElements.completionTime.textContent = completionTime;
        
        // 显示游戏完成界面
        this.showScreen('gameComplete');
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    // 创建游戏实例
    const game = new CellEducationGame();
    
    // 为了方便调试，将游戏实例挂载到window对象上
    window.cellGame = game;
});