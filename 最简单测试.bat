@echo off
cls

rem 显示标题
color 2
mode con cols=80 lines=20

echo. ==========================================================================
echo.                            手机测试游戏指南                            
echo. ==========================================================================
echo.
echo.    您的电脑IP地址是：192.168.0.102

echo.
echo.    请按照以下步骤操作：
echo.    1. 确保手机和电脑连接到同一个WiFi网络
echo.    2. 在手机上打开浏览器

echo.    3. 在浏览器地址栏输入：
echo.       http://192.168.0.102:8080/game_collection.html
echo.
echo.    如果无法访问，请检查：
echo.    - 电脑和手机是否在同一WiFi
echo.    - 防火墙是否阻止了连接
echo. ==========================================================================
echo.
echo. 正在打开电脑上的游戏页面...
start http://localhost:8080/game_collection.html
echo.
echo. 按任意键关闭此窗口...
pause > nul