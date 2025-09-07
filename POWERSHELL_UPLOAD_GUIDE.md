# PowerShell环境下的项目上传指南

根据您提供的命令行输出，我发现您正在使用PowerShell环境，但之前提供的命令是针对CMD环境的。这就是为什么命令无法正常工作的原因。

本指南将提供专门适用于PowerShell环境的命令，帮助您顺利将游戏项目上传到GitHub仓库。

## 准备工作

在开始之前，请确保：

1. 您已经安装了Git（从 https://git-scm.com/downloads 下载）
2. 您已经在GitHub上创建了名为 `cell-game` 的仓库
3. 您已经创建了GitHub个人访问令牌（如果还没有，请参考下面的步骤）

## 步骤一：打开PowerShell

按下 `Win + R` 键，输入 `powershell`，然后按回车键打开PowerShell窗口。

## 步骤二：复制以下命令并依次运行

您只需要直接复制下面的命令，然后在PowerShell窗口中粘贴并按回车运行即可。

### 1. 导航到游戏项目目录

```powershell
cd d:\game
```

### 2. 创建.gitignore文件（如果不存在）

```powershell
# 首先检查是否已存在.gitignore文件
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
    Write-Host "✓ .gitignore文件已创建" -ForegroundColor Green
} else {
    Write-Host "✓ .gitignore文件已存在，跳过创建" -ForegroundColor Green
}
```

### 3. 初始化Git仓库

```powershell
git init
```

### 4. 添加所有文件到暂存区

```powershell
git add .
```

### 5. 提交更改

```powershell
git commit -m "Initial commit: 细胞游戏网站项目集合"
```

### 6. 连接到GitHub仓库

```powershell
git remote add origin https://github.com/hhdmy01254/cell-game.git
```

如果之前已经添加过远程仓库，可以使用这个命令更新：

```powershell
git remote set-url origin https://github.com/hhdmy01254/cell-game.git
```

### 7. 推送到GitHub

```powershell
git push -u origin master
```

运行这个命令后，Git会提示您输入GitHub用户名和个人访问令牌。

## 如何创建GitHub个人访问令牌

GitHub现在推荐使用个人访问令牌而不是密码。如果您还没有个人访问令牌，请按照以下步骤创建：

1. 打开浏览器，访问：https://github.com/settings/tokens
2. 点击页面右上角的 "Generate new token" 按钮
3. 输入令牌名称（例如 "Cell Games Deployment"）
4. 选择适当的权限（至少需要 "repo" 权限）
5. 点击页面底部的 "Generate token" 按钮
6. 复制生成的令牌并妥善保存，因为您之后将无法再次查看它

## 验证上传是否成功

上传完成后，您可以通过以下方式验证：

1. 打开浏览器，访问：https://github.com/hhdmy01254/cell-game
2. 刷新页面，检查是否所有游戏文件都已成功上传
3. 确认 `index.html`、`game_collection.html` 以及其他游戏HTML文件都在仓库中

## 常见问题解决

如果在上传过程中遇到问题，可以尝试以下解决方法：

### 1. 如果Git提示找不到命令

这意味着Git可能没有正确安装或没有添加到系统路径中。请重新安装Git，并确保在安装过程中勾选了 "Add Git to PATH" 选项。

### 2. 如果推送失败提示权限问题

请确保您输入的GitHub用户名和个人访问令牌是正确的，并且个人访问令牌具有足够的权限（至少需要 "repo" 权限）。

### 3. 如果提示仓库已存在

尝试使用以下命令先拉取最新代码，然后再次推送：

```powershell
git pull --rebase origin master
git push -u origin master
```

## 下一步：Netlify部署

上传成功后，您可以继续进行Netlify部署。请参考：

- <mcfile name="NETLIFY_QUICK_START.md" path="d:/game/NETLIFY_QUICK_START.md"></mcfile> - 快速部署指南
- <mcfile name="NETLIFY_DEPLOYMENT_STEP_BY_STEP.md" path="d:/game/NETLIFY_DEPLOYMENT_STEP_BY_STEP.md"></mcfile> - 详细部署步骤

祝您上传成功！