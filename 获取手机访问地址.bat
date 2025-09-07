@echo off
cls

REM 设置字体颜色为绿色
color 0A

echo.======================================================
echo.                  手机访问游戏工具                  
echo.======================================================
echo.
echo. 此工具将帮助您快速获取手机访问游戏的地址，无需手动查找IP地址
echo.

REM 启动HTTP服务器（如果尚未启动）
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8080"') do (
    if not "%%a" == "" (
        set "serverRunning=true"
    )
)

if not defined serverRunning (
    echo. 正在启动游戏服务器...
    start "HTTP Server" cmd /k "python -m http.server 8080"
    timeout /t 3 /nobreak >nul
)

echo. 正在检测您的局域网IP地址...
echo.

REM 获取所有IPv4地址
for /f "tokens=2 delims=: " %%i in ('ipconfig ^| findstr "IPv4 Address"') do (
    REM 排除127.0.0.1等回环地址
    echo %%i | findstr "127.0.0." >nul || (
        set "lanIp=%%i"
        goto :found
    )
)

:found
if defined lanIp (
    echo. 已找到您的局域网IP地址: %lanIp%
    echo.
    echo. 请在手机上打开浏览器，输入以下地址:
    echo.
    echo.    http://%lanIp%:8080/game_collection.html
    echo.
    echo. 或者扫描下面的二维码（如果您的手机支持）:
    echo.
    REM 这里我们无法直接生成二维码，但可以提示用户查看游戏合集页面上的二维码
    echo.    请访问游戏合集页面查看自动生成的二维码
    echo.
    echo. 注意事项:
    echo. 1. 请确保手机和电脑连接到同一个WiFi网络
    echo. 2. 如果无法访问，请关闭电脑防火墙或检查网络设置
    echo. 3. 测试完成后可以按任意键关闭此窗口
) else (
    echo. 无法获取局域网IP地址，请手动执行ipconfig命令查看
    echo. 或参考"手机测试游戏指南.md"中的详细步骤
)

echo.
echo.======================================================
echo. 按任意键关闭此窗口...
echo.======================================================

pause >nul