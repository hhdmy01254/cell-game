# GitHub仓库创建与上传快速参考卡片

本卡片总结了在GitHub上创建游戏项目仓库并上传本地项目的关键步骤和命令，方便您在操作时快速查阅。

## 一、GitHub仓库信息（已创建）

您已经成功创建了仓库：
- **仓库名称**：细胞游戏 (cell-game)
- **仓库URL**：https://github.com/hhdmy01254/cell-game.git
- **可见性**：Public

> 注意：此仓库已创建，您无需再创建新仓库。直接按照以下步骤上传项目即可。

## 二、本地项目准备

1. **检查.gitignore文件**
   - 确保 `d:\game` 目录下有 `.gitignore` 文件
   - 如果没有，可以使用我们提供的模板创建

2. **文件内容**：确保包含所有游戏文件
   - HTML文件：`index.html`, `game_collection.html` 等
   - JavaScript文件：`*.js`
   - CSS文件：`*.css`
   - 图片资源

## 三、快速上传命令

如果您选择手动上传，可以使用以下命令：

```cmd
# 打开命令提示符并导航到项目目录
cd /d d:\game

# 初始化Git仓库（如果尚未初始化）
git init

# 添加所有文件到暂存区
git add .

# 提交更改
git commit -m "Initial commit: 细胞游戏网站项目集合"

# 连接到您已创建的GitHub仓库
git remote add origin https://github.com/hhdmy01254/cell-game.git

# 如果之前已添加过远程仓库，使用以下命令更新
# git remote set-url origin https://github.com/hhdmy01254/cell-game.git

# 推送到GitHub
git push -u origin master
```

## 四、自动化上传工具

如果您选择使用自动化工具：

1. **一键上传**
   - 双击运行：`一键上传到GitHub.bat`
   - 按照提示操作

2. **PowerShell脚本**
   - 右键点击：`GITHUB_UPLOAD_SCRIPT.ps1`
   - 选择："使用PowerShell运行"

## 五、常见问题解决命令

### 如果遇到远程仓库已存在错误：
```cmd
git remote -v  # 检查现有远程仓库
git remote set-url origin https://github.com/hhdmy01254/cell-game.git  # 修改远程仓库URL
```

### 如果遇到推送失败错误：
```cmd
git pull --rebase origin master  # 拉取并同步远程仓库
git push -u origin master  # 再次尝试推送
```

## 六、GitHub个人访问令牌创建

GitHub现在推荐使用个人访问令牌而不是密码：

1. 访问：https://github.com/settings/tokens
2. 点击："Generate new token"
3. 输入名称：例如 "Cell Games Deployment"
4. 选择权限：至少勾选 "repo"
5. 点击："Generate token"
6. 复制并保存生成的令牌

## 七、验证上传是否成功

- 访问：https://github.com/hhdmy01254/cell-game
- 检查是否所有游戏文件都已上传
- 确认 `index.html`、`game_collection.html` 等文件存在

## 八、后续步骤

成功上传后，您需要：

1. 回到Netlify界面，选择刚刚上传的仓库
2. 构建命令留空，发布目录设置为 `.`
3. 点击 "Deploy site" 完成部署
4. 参考 <mcfile name="DOMAIN_CONFIGURATION_GUIDE.md" path="d:/game/DOMAIN_CONFIGURATION_GUIDE.md"></mcfile> 配置域名
5. 使用 <mcfile name="domain_test_tool.html" path="d:/game/domain_test_tool.html"></mcfile> 验证配置

## 九、重要资源文件

- <mcfile name="GITHUB_PROJECT_UPLOAD_GUIDE.md" path="d:/game/GITHUB_PROJECT_UPLOAD_GUIDE.md"></mcfile> - 详细上传指南
- <mcfile name="GITHUB_UPLOAD_ALTERNATIVE_GUIDE.md" path="d:/game/GITHUB_UPLOAD_ALTERNATIVE_GUIDE.md"></mcfile> - 替代上传方法
- <mcfile name="NETLIFY_QUICK_START.md" path="d:/game/NETLIFY_QUICK_START.md"></mcfile> - Netlify部署指南
- <mcfile name="DEPLOYMENT_RESOURCES_SUMMARY.md" path="d:/game/DEPLOYMENT_RESOURCES_SUMMARY.md"></mcfile> - 部署资源总览

---
**提示**：您可以打印此卡片，在操作过程中随时参考！