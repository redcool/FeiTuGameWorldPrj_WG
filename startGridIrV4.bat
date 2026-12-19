@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] 未检测到 Node.js，请先安装 Node 22+ 后重试。
  pause
  exit /b 1
)

set "FT_PORT=5171"
echo ============================================================
echo   《废土中的正义》决策 #96 战线3C · 钢骨村 v3.4 FTSceneGridIR 四路编译版
echo   场景入口：http://127.0.0.1:%FT_PORT%/?scene=steelbone_grid_ir
echo   快捷键：WASD 漫游 / [E] 攀爬·进SDF溶洞·拾取 / [N] AI寻路与掩体层 / [H] 隐藏HUD
echo   关闭本窗口或按 Ctrl+C 即可安全停止本地服务
echo ============================================================
node tools/dev-server.mjs --port %FT_PORT% --open --open-path "/?scene=steelbone_grid_ir" --enable-editor-save
if errorlevel 1 (
  echo [ERROR] 钢骨村 GridIR v3.4 启动失败，请检查上方日志。
  pause
)
endlocal
