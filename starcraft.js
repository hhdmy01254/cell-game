// 包含资源管理系统和单位建造逻辑
class ResourceSystem {
  constructor() {
    this.minerals = 1000;
    this.gas = 0;
    this.supply = 10;
    this.maxSupply = 200;
  }
}

class UnitFactory {
  static createSCV() {
    return {
      cost: {minerals: 50},
      buildTime: 20,
      attack: 5,
      health: 60
    };
  }
}

const gameEngine = {
  resources: new ResourceSystem(),
  units: [],

  buildSCV() {
    console.log('尝试建造SCV');
    const cost = UnitFactory.createSCV().cost;
    if (gameEngine.resources.minerals >= cost.minerals) {
      gameEngine.resources.minerals -= cost.minerals;
      const newSCV = UnitFactory.createSCV();
      gameEngine.units.push(newSCV);
      console.log('成功建造:', newSCV);
      updateDisplay();
      updateUnitList();
    } else {
      console.warn('矿物不足');
      alert('晶体矿不足！需要50矿');
    }
  },

  buildMarine() {
    const cost = { minerals: 100, gas: 25 };
    if (gameEngine.resources.minerals >= cost.minerals && gameEngine.resources.gas >= cost.gas) {
      gameEngine.resources.minerals -= cost.minerals;
      gameEngine.resources.gas -= cost.gas;
      gameEngine.units.push({ type: '陆战队员', attack: 6, health: 45 });
      updateDisplay();
      updateUnitList();
    } else {
      const missing = [];
      if (gameEngine.resources.minerals < cost.minerals) missing.push(`${cost.minerals}矿`);
      if (gameEngine.resources.gas < cost.gas) missing.push(`${cost.gas}气`);
      alert('资源不足！需要: ' + missing.join(' 和 '));
    }
  }
};

function updateDisplay() {
  document.getElementById('minerals').textContent = gameEngine.resources.minerals;
  document.getElementById('gas').textContent = gameEngine.resources.gas;
}

// 单位列表显示
function updateUnitList() {
  const unitList = document.getElementById('unitList');
  unitList.innerHTML = gameEngine.units
    .map(unit => `${unit.type || 'SCV'} (HP: ${unit.health || 60})`)
    .join('<br>');
}

// 自动资源增长
setInterval(() => {
  gameEngine.units.forEach(unit => {
    if(unit.type === 'SCV') {
      gameEngine.resources.minerals += 5;
    }
  });
  updateDisplay();
}, 5000);

// 初始化canvas
function initCanvas() {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  
  // 绘制简单地图背景
  function drawMap() {
    // 浅色背景
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 添加网格
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }
  
  // 绘制单位
  function drawUnits() {
    gameEngine.units.forEach((unit, index) => {
      const x = 200 + (index % 5) * 80;
      const y = 200 + Math.floor(index / 5) * 80;
      
      // 绘制单位图标
      ctx.fillStyle = unit.type === '陆战队员' ? '#ff6666' : '#66ccff';
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fill();
      
      // 绘制单位名称
      ctx.fillStyle = '#fff';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(unit.type || 'SCV', x, y - 25);
    });
  }
  
  // 主渲染循环
  function render() {
    drawMap();
    drawUnits();
    requestAnimationFrame(render);
  }
  
  // 启动渲染
  render();
}

// 修改initGame函数，添加canvas初始化
function initGame() {
  updateDisplay();
  updateUnitList();
  initCanvas();
}

// 启动游戏
initGame();
// 游戏主循环
setInterval(() => {
  console.log('当前矿物:', gameEngine.resources.minerals);
  updateDisplay();
  updateUnitList();
}, 1000);

// 全局建造函数
function buildSCV() {
  gameEngine.buildSCV();
}

function buildMarine() {
  gameEngine.buildMarine();
}