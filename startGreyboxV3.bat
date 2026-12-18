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
echo   《废土中的正义》决策 #93 Step 2 · SketchUp 式 3D 白模跑图沙盒
echo   场景入口：http://127.0.0.1:%FT_PORT%/?scene=steelbone_v3_greybox
echo   快捷键：WASD 漫游 / E 交互 / 1~6 L3 机位 / 0 回游玩 / G 透视对齐 / H 隐藏 HUD
echo   关闭本窗口或按 Ctrl+C 即可安全停止本地服务
echo ============================================================
node tools/dev-server.mjs --port %FT_PORT% --open --open-path "/?scene=steelbone_v3_greybox" --enable-editor-save
if errorlevel 1 (
  echo [ERROR] 白模沙盒启动失败，请检查上方日志。
  pause
)
endlocal
