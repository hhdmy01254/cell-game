@echo off

REM 停止所有Node.js进程
ECHO 正在停止Node.js进程...
taskkill /F /IM node.exe 2>nul

REM 停止所有http-server进程
ECHO 正在停止http-server进程...
taskkill /F /IM http-server.exe 2>nul

REM 停止可能的其他Web服务器进程
taskkill /F /IM python.exe /FI "WINDOWTITLE eq *http*" 2>nul
taskkill /F /IM php.exe /FI "COMMANDLINE eq *-S*" 2>nul

echo 所有相关服务器进程已尝试停止。
echo 按任意键退出...
pause >nul