# 无需BAT文件的项目上传指南

如果您的电脑无法使用bat文件，不用担心！这里提供完全不依赖bat文件的方法，让您直接通过命令行将游戏项目上传到GitHub仓库。

## 准备工作

在开始之前，请确保：

1. 您已经安装了Git（从 https://git-scm.com/downloads 下载）
2. 您已经在GitHub上创建了名为 `cell-game` 的仓库
3. 您已经创建了GitHub个人访问令牌（如果还没有，请参考下面的步骤）

## 步骤一：打开命令提示符

按下 `Win + R` 键，输入 `cmd`，然后按回车键打开命令提示符窗口。

## 步骤二：复制以下命令并依次运行

您只需要直接复制下面的命令，然后在命令提示符窗口中粘贴并按回车运行即可。

### 1. 导航到游戏项目目录

```cmd
cd /d d:\game
```

### 2. 创建.gitignore文件（如果不存在）

```cmd
echo # 日志文件>> .gitignore
echo *.log>> .gitignore
echo.>> .gitignore
echo # 依赖目录>> .gitignore
echo node_modules/>> .gitignore
echo.>> .gitignore
echo # 操作系统文件>> .gitignore
echo .DS_Store>> .gitignore
echo Thumbs.db>> .gitignore
echo.>> .gitignore
echo # 编辑器文件>> .gitignore
echo .idea/>> .gitignore
echo .vscode/>> .gitignore
echo *.swp>> .gitignore
echo *.swo>> .gitignore
echo *~>> .gitignore
echo.>> .gitignore
echo # 构建输出>> .gitignore
echo /build/>> .gitignore
echo /dist/>> .gitignore
echo.>> .gitignore
echo # 环境变量>> .gitignore
echo .env>> .gitignore
echo .env.local>> .gitignore
echo .env.development.local>> .gitignore
echo .env.test.local>> .gitignore
echo .env.production.local>> .gitignore
echo.>> .gitignore
echo # 临时文件>> .gitignore
echo *.tmp>> .gitignore
echo *.temp>> .gitignore
echo .cache/>> .gitignore
echo.>> .gitignore
echo # 打包文件>> .gitignore
echo *.zip>> .gitignore
echo *.rar>> .gitignore
echo *.7z>> .gitignore
echo.>> .gitignore
echo # 证书文件>> .gitignore
echo *.pem>> .gitignore
echo.>> .gitignore
echo # 其他不需要提交的文件>> .gitignore
echo *.bat>> .gitignore
echo *.cmd>> .gitignore
echo *.exe>> .gitignore
echo *.pyc>> .gitignore
echo *.pyo>> .gitignore
echo __pycache__/>> .gitignore
```

### 3. 初始化Git仓库

```cmd
git init
```

### 4. 添加所有文件到暂存区

```cmd
git add .
```

### 5. 提交更改

```cmd
git commit -m "Initial commit: 细胞游戏网站项目集合"
```

### 6. 连接到GitHub仓库

```cmd
git remote add origin https://github.com/hhdmy01254/cell-game.git
```

如果之前已经添加过远程仓库，可以使用这个命令更新：

```cmd
git remote set-url origin https://github.com/hhdmy01254/cell-game.git
```

### 7. 推送到GitHub

```cmd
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

```cmd
git pull --rebase origin master
git push -u origin master
```

## 下一步：Netlify部署

上传成功后，您可以继续进行Netlify部署。请参考：

- <mcfile name="NETLIFY_QUICK_START.md" path="d:/game/NETLIFY_QUICK_START.md"></mcfile> - 快速部署指南
- <mcfile name="NETLIFY_DEPLOYMENT_STEP_BY_STEP.md" path="d:/game/NETLIFY_DEPLOYMENT_STEP_BY_STEP.md"></mcfile> - 详细部署步骤

祝您上传成功！