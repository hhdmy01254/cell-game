# GitHub项目上传替代指南

如果您无法使用或获取到批处理文件，本指南将提供一种直接通过Git命令行完成项目上传的方法，无需依赖任何批处理脚本。

## 前提条件

在开始之前，请确保：

1. 您已经安装了Git（从 https://git-scm.com/downloads 下载）
2. 您已经在GitHub上创建了名为 `cell-games-website` 的仓库
3. 您的游戏项目位于 d:\game 目录下

## 步骤一：检查并创建.gitignore文件

1. 打开文件资源管理器，导航到 `d:\game` 目录
2. 检查是否已经存在 `.gitignore` 文件：
   - 如果不存在，右键点击空白处，选择 "新建" > "文本文档"
   - 将文件命名为 `.gitignore`（注意开头的点和没有扩展名）
   - 右键点击文件，选择 "编辑"，然后添加以下内容：

```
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
```

3. 保存并关闭文件

## 步骤二：打开命令提示符并导航到项目目录

1. 按下 `Win + R` 键，输入 `cmd`，然后按回车键打开命令提示符
2. 在命令提示符中，输入以下命令并按回车键：

```cmd
cd /d d:\game
```

这将导航到您的游戏项目目录

## 步骤三：初始化Git仓库

在命令提示符中输入以下命令并按回车键：

```cmd
git init
```

这将在当前目录初始化一个新的Git仓库

## 步骤四：添加文件到暂存区

在命令提示符中输入以下命令并按回车键：

```cmd
git add .
```

这将添加所有文件到Git暂存区

## 步骤五：提交更改

在命令提示符中输入以下命令并按回车键：

```cmd
git commit -m "Initial commit: 细胞游戏网站项目集合"
```

这将提交您的更改到本地Git仓库

## 步骤六：连接到GitHub仓库

在命令提示符中输入以下命令并按回车键：

```cmd
git remote add origin https://github.com/hhdmy01254/cell-games-website.git
```

这将连接您的本地仓库到GitHub上的远程仓库

## 步骤七：推送到GitHub

在命令提示符中输入以下命令并按回车键：

```cmd
git push -u origin master
```

这时，Git可能会提示您输入GitHub用户名和密码（或个人访问令牌）

## 关于GitHub凭据

GitHub现在推荐使用个人访问令牌而不是密码。如果您还没有个人访问令牌，请按照以下步骤创建：

1. 访问 https://github.com/settings/tokens 
2. 点击 "Generate new token" 按钮
3. 输入令牌名称（例如 "Cell Games Deployment"）
4. 选择适当的权限（至少需要 "repo" 权限）
5. 点击 "Generate token" 按钮
6. 复制生成的令牌并妥善保存

当Git提示您输入密码时，粘贴这个个人访问令牌

## 常见问题解决

### 如果遇到 "fatal: remote origin already exists." 错误

这意味着您已经添加了远程仓库。您可以使用以下命令检查现有远程仓库：

```cmd
git remote -v
```

如果显示的URL不正确，您可以使用以下命令更改它：

```cmd
git remote set-url origin https://github.com/hhdmy01254/cell-games-website.git
```

### 如果遇到 "error: failed to push some refs to..." 错误

这通常是因为GitHub仓库和本地仓库不同步。尝试以下命令：

```cmd
git pull --rebase origin master
git push -u origin master
```

### 如果Git命令无法识别

这意味着您的计算机上可能没有安装Git，或者Git没有添加到系统路径中。请重新安装Git，并确保在安装过程中勾选 "Add Git to PATH" 选项。

## 验证上传是否成功

上传完成后，您可以通过以下方式验证：

1. 访问 https://github.com/hhdmy01254/cell-games-website 
2. 检查是否所有的游戏文件都已经成功上传
3. 确认 `index.html`、`game_collection.html` 以及其他游戏HTML文件都在仓库中

## 下一步

成功将项目上传到GitHub后，您可以：

1. 回到Netlify界面，选择您刚刚上传的仓库完成部署
2. 按照 <mcfile name="NETLIFY_QUICK_START.md" path="d:/game/NETLIFY_QUICK_START.md"></mcfile> 中的步骤完成配置
3. 部署完成后，配置自定义域名（参考 <mcfile name="DOMAIN_CONFIGURATION_GUIDE.md" path="d:/game/DOMAIN_CONFIGURATION_GUIDE.md"></mcfile>）
4. 使用 <mcfile name="domain_test_tool.html" path="d:/game/domain_test_tool.html"></mcfile> 验证域名配置

## 其他替代方法

如果您不喜欢使用命令行，您还可以使用GitHub Desktop应用程序完成上传：

1. 下载并安装GitHub Desktop：https://desktop.github.com/
2. 打开GitHub Desktop，登录您的GitHub账户
3. 点击 "File" > "Add Local Repository"，选择 `d:\game` 目录
4. 确认所有文件都已添加，然后点击 "Commit to master"
5. 点击 "Publish repository"，选择您创建的GitHub仓库
6. 点击 "Publish Repository" 按钮完成上传

无论您选择哪种方法，都能将您的游戏项目成功上传到GitHub，为最终在Netlify上部署做好准备。祝您成功！