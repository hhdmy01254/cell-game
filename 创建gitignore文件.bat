@echo off
chcp 65001 >nul
color 0A

:: 设置窗口标题
title 创建.gitignore文件

:: 打印欢迎信息
cls
echo ===================================================
echo                创建.gitignore文件工具
echo ===================================================
echo.
echo 此工具将在当前目录创建一个标准的.gitignore文件。
echo 适用于大多数前端项目，包含了常见的需要忽略的文件类型。
echo.
echo 按任意键继续，或按 Ctrl+C 取消...
echo ===================================================

:: 等待用户按键
pause >nul

:: 运行PowerShell脚本来创建.gitignore文件
powershell -ExecutionPolicy Bypass -File "%~dp0CREATE_GITIGNORE.ps1"

:: 保持窗口打开，以便用户查看结果
echo.
echo ===================================================
echo 操作完成！
echo 按任意键关闭窗口...
echo ===================================================
pause >nul