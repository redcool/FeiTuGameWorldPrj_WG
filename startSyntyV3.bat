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
echo   《废土中的正义》决策 #95 战线3B · 钢骨村 v3.3 Synty 商业换装实景版
echo   场景入口：http://127.0.0.1:%FT_PORT%/?scene=steelbone_v3_synty
echo   快捷键：WASD 漫游 / [V] 实时切换 Synty↔白盒 / [E] 交互拾取 / [G] 4类语义区 / [1~6] 机位
echo   关闭本窗口或按 Ctrl+C 即可安全停止本地服务
echo ============================================================
node tools/dev-server.mjs --port %FT_PORT% --open --open-path "/?scene=steelbone_v3_synty" --enable-editor-save
if errorlevel 1 (
  echo [ERROR] 钢骨村 Synty v3.3 启动失败，请检查上方日志。
  pause
)
endlocal
