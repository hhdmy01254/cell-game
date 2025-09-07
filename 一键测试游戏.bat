@echo off
cls

REM 超级简单的一键测试游戏工具

echo.=================================================
echo.               一键测试游戏工具               
echo.=================================================
echo.
echo. 正在显示您的电脑IP地址...
echo.

REM 显示IP地址信息（超级简单版本）
ipconfig | findstr "IPv4"
echo.
echo. 请记下类似 192.168.x.x 的IP地址

echo.
echo.=================================================
echo. 请在手机浏览器中输入以下地址:
echo.  http://您的IP地址:8080/game_collection.html
echo. 例如: http://192.168.0.102:8080/game_collection.html
echo.=================================================
echo.
echo. 正在为您打开电脑上的游戏合集页面...
echo.

REM 打开电脑上的游戏页面
start http://localhost:8080/game_collection.html

REM 暂停让用户查看信息
pause