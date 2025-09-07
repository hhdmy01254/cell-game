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