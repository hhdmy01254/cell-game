# GitHub项目上传自动化脚本 - 修复版
# 此脚本将帮助您快速完成本地游戏项目到GitHub的上传过程

# 请根据您的实际情况修改以下变量
$githubUsername = "hhdmy01254"  # 您的GitHub用户名
$repositoryName = "cell-game"  # 您已创建的仓库名称：细胞游戏
$projectPath = "d:\game"  # 游戏项目文件夹路径
$commitMessage = "Initial commit: 细胞游戏网站项目集合"

# 打印欢迎信息
Write-Host "====== GitHub项目上传自动化脚本 ======" -ForegroundColor Green
Write-Host "此脚本将帮助您将d:\game目录下的游戏项目上传到GitHub"
Write-Host "当前设置："
Write-Host "- GitHub用户名: $githubUsername"
Write-Host "- 仓库名称: $repositoryName"
Write-Host "- 项目路径: $projectPath"
Write-Host "- 提交信息: $commitMessage"
Write-Host "=======================================" -ForegroundColor Green

# 检查是否已安装Git
try {
    git --version | Out-Null
    Write-Host "✓ Git已安装" -ForegroundColor Green
} catch {
    Write-Host "✗ 未检测到Git，请先安装Git后再运行此脚本。" -ForegroundColor Red
    Write-Host "您可以从 https://git-scm.com/downloads 下载并安装Git。"
    pause
    exit
}

# 检查项目路径是否存在
if (-not (Test-Path $projectPath)) {
    Write-Host "✗ 项目路径 $projectPath 不存在，请检查路径是否正确。" -ForegroundColor Red
    pause
    exit
}

# 导航到项目目录
Set-Location $projectPath
Write-Host "已导航到项目目录: $projectPath" -ForegroundColor Cyan

# 检查是否已经存在.gitignore文件
if (-not (Test-Path ".gitignore")) {
    Write-Host "创建.gitignore文件..." -ForegroundColor Yellow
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
    Set-Content -Path ".gitignore" -Value $gitignoreContent -Encoding UTF8
    Write-Host "✓ .gitignore文件已创建" -ForegroundColor Green
} else {
    Write-Host "✓ .gitignore文件已存在，跳过创建" -ForegroundColor Green
}

# 初始化Git仓库
if (-not (Test-Path ".git")) {
    Write-Host "初始化Git仓库..." -ForegroundColor Yellow
    git init
    Write-Host "✓ Git仓库已初始化" -ForegroundColor Green
} else {
    Write-Host "✓ Git仓库已存在，跳过初始化" -ForegroundColor Green
}

# 添加所有文件到暂存区
Write-Host "添加所有文件到暂存区..." -ForegroundColor Yellow
if ($LASTEXITCODE -eq 0) {
    git add .
    Write-Host "✓ 文件已添加到暂存区" -ForegroundColor Green
}

# 提交更改
Write-Host "提交更改..." -ForegroundColor Yellow
if ($LASTEXITCODE -eq 0) {
    git commit -m "$commitMessage"
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ 提交失败，可能是因为没有任何更改需要提交。" -ForegroundColor Yellow
    } else {
        Write-Host "✓ 更改已提交" -ForegroundColor Green
    }
}

# 连接到GitHub仓库
Write-Host "连接到GitHub仓库..." -ForegroundColor Yellow
$githubUrl = "https://github.com/$githubUsername/$repositoryName.git"

# 检查是否已经添加了远程仓库
$remoteExists = git remote -v | Select-String -Pattern "origin.*$githubUrl" -Quiet

if (-not $remoteExists) {
    git remote add origin $githubUrl
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ 已成功连接到GitHub仓库: $githubUrl" -ForegroundColor Green
    } else {
        Write-Host "✗ 连接到GitHub仓库失败，请确保您已经在GitHub上创建了名为 '$repositoryName' 的仓库。" -ForegroundColor Red
        Write-Host "请先在GitHub上创建仓库，然后再次运行此脚本。" -ForegroundColor Yellow
        Write-Host "GitHub创建仓库指南：" -ForegroundColor Cyan
        Write-Host "1. 登录GitHub账户：https://github.com/hhdmy01254"
        Write-Host "2. 点击右上角的 '+' 按钮，选择 'New repository'"
        Write-Host "3. 仓库名称填写: $repositoryName"
        Write-Host "4. 选择 Public 可见性"
        Write-Host "5. 不要勾选 'Initialize this repository with a README'"
        Write-Host "6. 点击 'Create repository' 按钮"
        pause
        exit
    }
} else {
    Write-Host "✓ 已连接到GitHub仓库: $githubUrl" -ForegroundColor Green
}

# 推送到GitHub
Write-Host "推送到GitHub..." -ForegroundColor Yellow
Write-Host "注意：如果这是您第一次推送，Git可能会提示您输入GitHub用户名和密码/个人访问令牌。"
Write-Host "GitHub现在推荐使用个人访问令牌而不是密码，您可以在GitHub的'Settings > Developer settings > Personal access tokens'中生成一个。"

if ($LASTEXITCODE -eq 0) {
    git push -u origin master
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ 项目已成功上传到GitHub！" -ForegroundColor Green
        Write-Host "=======================================" -ForegroundColor Green
        Write-Host "上传完成！您可以访问以下链接查看您的仓库："
        Write-Host "https://github.com/$githubUsername/$repositoryName" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "下一步：" -ForegroundColor Cyan
        Write-Host "1. 打开Netlify网站，选择您刚刚创建的仓库"
        Write-Host "2. 按照提示完成部署配置"
        Write-Host "3. 部署成功后，您可以配置自定义域名"
        Write-Host "更多详细信息请参考：" -ForegroundColor Cyan
        Write-Host "- NETLIFY_QUICK_START.md - 快速部署指南"
        Write-Host "- DOMAIN_CONFIGURATION_GUIDE.md - 域名配置指南"
        Write-Host "- domain_test_tool.html - 配置测试工具"
        Write-Host "=======================================" -ForegroundColor Green
    } else {
        Write-Host "✗ 推送失败，请检查您的GitHub凭证是否正确，或者仓库是否存在。" -ForegroundColor Red
        Write-Host "常见解决方法：" -ForegroundColor Cyan
        Write-Host "1. 确保您已经正确输入了GitHub用户名和密码/个人访问令牌"
        Write-Host "2. 检查GitHub仓库是否已经创建"
        Write-Host "3. 尝试使用以下命令先拉取最新代码：git pull --rebase origin master"
        Write-Host "4. 然后再次尝试推送：git push -u origin master"
    }
}

# 保持窗口打开
pause