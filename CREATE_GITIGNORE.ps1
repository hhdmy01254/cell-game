# 简单的.gitignore文件创建脚本
# 专为PowerShell环境设计

# 检查是否已存在.gitignore文件
if (-not (Test-Path ".gitignore")) {
    # 创建.gitignore文件内容
    $gitignoreContent = @"
# 日志文件
*.log

# 依赖目录
node_modules/

# 操作系统文件
.DS_Store
Thumbs.db

# 编辑器文件
.idea/
.vscode/
*.swp
*.swo
*~

# 构建输出
/build/
/dist/

# 环境变量
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# 临时文件
*.tmp
*.temp
.cache/

# 打包文件
*.zip
*.rar
*.7z

# 证书文件
*.pem

# 其他不需要提交的文件
*.bat
*.cmd
*.exe
*.pyc
*.pyo
__pycache__/
"@
    
    # 将内容写入.gitignore文件
    Set-Content -Path ".gitignore" -Value $gitignoreContent
    
    # 显示成功消息
    Write-Host "`n=======================================" -ForegroundColor Green
    Write-Host "✓ .gitignore文件已成功创建！" -ForegroundColor Green
    Write-Host "文件包含了常见的需要忽略的文件类型。" -ForegroundColor Green
    Write-Host "=======================================" -ForegroundColor Green
} else {
    # 如果文件已存在，显示提示消息
    Write-Host "`n=======================================" -ForegroundColor Yellow
    Write-Host "✓ .gitignore文件已存在，跳过创建。" -ForegroundColor Yellow
    Write-Host "如果您想重新创建，请先删除现有的.gitignore文件。" -ForegroundColor Yellow
    Write-Host "=======================================" -ForegroundColor Yellow
}

# 等待用户按任意键继续
Read-Host "按Enter键继续..."