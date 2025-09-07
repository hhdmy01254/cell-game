@echo off

REM 设置中文显示
chcp 65001

REM 检查package.json是否存在，判断是否需要安装依赖
if exist "package.json" (
    echo 检测到package.json，检查是否需要安装依赖...
    if not exist "node_modules" (
        echo 未找到node_modules目录，正在安装依赖...
        npm install
        if errorlevel 1 (
            echo 依赖安装失败！
            pause
            exit /b 1
        )
    )
)

REM 启动HTTP服务器
cd /d %~dp0
echo 正在启动HTTP服务器...
echo 服务器将运行在http://localhost:8080

echo. 
echo 按 Ctrl+C 可以停止服务器
echo. 

REM 使用http-server（如果安装了）
if exist "node_modules\.bin\http-server.cmd" (
    node_modules\.bin\http-server -p 8080
) else (
    REM 尝试全局http-server
    http-server -p 8080 2>nul
    if errorlevel 1 (
        REM 如果http-server不可用，尝试使用Python
        echo 尝试使用Python启动服务器...
        python -m http.server 8080
        if errorlevel 1 (
            echo 无法启动服务器！请确保安装了Node.js和http-server，或Python。
            pause
            exit /b 1
        )
    )
)