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
echo   《废土中的正义》FeiTuGameWorld v0.4.3.0 双屏独立 FTEditor 启动
echo   主屏（纯游戏视口）：http://127.0.0.1:%FT_PORT%/?dualRole=game
echo   副屏（独立编辑器）：http://127.0.0.1:%FT_PORT%/?editorWindow=1
echo   同步通道：BroadcastChannel + SSE /api/editor/sync + 4闸 /api/editor/save-json
echo   关闭本窗口或按 Ctrl+C 即可安全停止本地服务
echo ============================================================
node tools/dev-server.mjs --port %FT_PORT% --open --open-editor --enable-editor-save --enable-editor-sync
if errorlevel 1 (
  echo [ERROR] 双屏编辑器启动失败，请检查上方日志。
  pause
)
endlocal
