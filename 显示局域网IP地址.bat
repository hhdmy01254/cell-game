@echo off
cls

REM 最简单的显示局域网IP地址工具

echo.===========================
echo.    局域网IP地址查询工具
echo.===========================
echo.
echo. 您的电脑在局域网中的IP地址是：
echo.

REM 显示所有IPv4地址（使用简单的命令，兼容性更好）
ipconfig | find "IPv4"
echo.
echo. 请找到类似以下格式的IP地址：
echo.  - 无线局域网适配器 WLAN: IPv4 地址 . . . . . . . . . . . . : 192.168.x.x
echo.  或
echo.  - 以太网适配器 以太网: IPv4 地址 . . . . . . . . . . . . : 192.168.x.x
echo.
echo. 在手机浏览器中输入：
echo.  http://[您的IP地址]:8080/mobile_test.html
echo.
echo. 例如：如果IP是192.168.1.100，则输入：
echo.  http://192.168.1.100:8080/mobile_test.html
echo.
echo. 按任意键关闭窗口

echo.===========================
pause >nul