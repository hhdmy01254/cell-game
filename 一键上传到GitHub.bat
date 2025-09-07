@echo off
chcp 65001 >nul
color 0A

:: 设置窗口标题和大小
title 细胞游戏项目 - 一键上传到GitHub
mode con cols=100 lines=30

:: 打印欢迎信息
cls
echo ===================================================
echo           细胞游戏项目 - 一键上传到GitHub
 echo ===================================================
echo.
echo 此脚本将运行GitHub_UPLOAD_SCRIPT.ps1，帮助您将游戏项目上传到GitHub。
echo.
echo 请确保：
echo 1. 您已经安装了Git（从 https://git-scm.com/downloads 下载）
echo 2. 您已经在GitHub上创建了名为 cell-games-website 的仓库
 echo 3. 您的游戏项目位于 d:\game 目录下
echo.
echo 注意：如果这是您第一次上传，Git可能会提示您输入GitHub用户名和密码/个人访问令牌。
echo GitHub现在推荐使用个人访问令牌而不是密码，您可以在GitHub的'Settings > Developer settings > Personal access tokens'中生成一个。
echo.
echo 按任意键继续，或按 Ctrl+C 取消...
echo ===================================================

:: 等待用户按键
pause >nul

:: 运行PowerShell脚本
powershell -ExecutionPolicy Bypass -File "%~dp0GitHub_UPLOAD_SCRIPT.ps1"

:: 保持窗口打开，以便用户查看结果
echo.
echo ===================================================
echo 脚本执行完成！
echo 按任意键关闭窗口...
echo ===================================================
pause >nul