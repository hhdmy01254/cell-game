# 简单的项目上传指南

根据您的需求，这里提供两种简单的方法将您的本地游戏项目推送到GitHub仓库：

## 方法一：使用修复版一键上传工具

我已经为您创建了修复版的上传工具，解决了之前的编码问题：

1. 打开 `d:\game` 文件夹
2. 找到并双击运行 `修复版一键上传到GitHub.bat` 文件
3. 按照提示操作：
   - 确保您已经安装了Git
   - 确认您已经在GitHub上创建了名为 `cell-game` 的仓库
   - 输入您的GitHub用户名和个人访问令牌
4. 等待上传完成

## 方法二：使用命令行手动上传

如果您更倾向于使用命令行，或者修复版工具仍然有问题，可以按照以下步骤手动上传：

1. **打开命令提示符**：
   - 按下 `Win + R` 键
   - 输入 `cmd` 并按回车键

2. **导航到游戏项目目录**：
   ```cmd
   cd /d d:\game
   ```

3. **初始化Git仓库（如果尚未初始化）**：
   ```cmd
   git init
   ```

4. **添加所有文件到暂存区**：
   ```cmd
   git add .
   ```

5. **提交更改**：
   ```cmd
   git commit -m "Initial commit: 细胞游戏网站项目集合"
   ```

6. **连接到您的GitHub仓库**：
   ```cmd
   git remote add origin https://github.com/hhdmy01254/cell-game.git
   ```
   > 如果之前已经添加过远程仓库，可以使用：
   > ```cmd
   > git remote set-url origin https://github.com/hhdmy01254/cell-game.git
   > ```

7. **推送到GitHub**：
   ```cmd
   git push -u origin master
   ```
   - 这时，Git会提示您输入GitHub用户名和个人访问令牌

## 关于GitHub个人访问令牌

GitHub现在推荐使用个人访问令牌而不是密码。如果您还没有个人访问令牌，请按照以下步骤创建：

1. 访问：https://github.com/settings/tokens
2. 点击 "Generate new token" 按钮
3. 输入令牌名称（例如 "Cell Games Deployment"）
4. 选择适当的权限（至少需要 "repo" 权限）
5. 点击 "Generate token" 按钮
6. 复制生成的令牌并妥善保存

## 验证上传是否成功

上传完成后，您可以通过以下方式验证：

1. 访问：https://github.com/hhdmy01254/cell-game
2. 刷新页面，检查是否所有游戏文件都已成功上传
3. 确认 `index.html`、`game_collection.html` 以及其他游戏HTML文件都在仓库中

## 如果遇到问题

如果在上传过程中遇到任何问题，可以参考以下文件：

- <mcfile name="GITHUB_UPLOAD_ALTERNATIVE_GUIDE.md" path="d:/game/GITHUB_UPLOAD_ALTERNATIVE_GUIDE.md"></mcfile> - 包含更多详细的上传方法和故障排除
- <mcfile name="GITHUB_QUICK_REFERENCE_CARD.md" path="d:/game/GITHUB_QUICK_REFERENCE_CARD.md"></mcfile> - 快速参考卡片，包含常见命令

祝您上传成功！