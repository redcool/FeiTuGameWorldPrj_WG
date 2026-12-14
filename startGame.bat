@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] 未检测到 Node.js，请先安装 Node 18+ 后重试。
  pause
  exit /b 1
)

set "FT_PORT=5171"
echo ============================================================
echo   《废土中的正义》FeiTuGameWorld v0.2.10.0 本地试玩启动
echo   默认端口：%FT_PORT%（遇占用自动顺延，自动挂载 SharedAssets）
echo   开发态编辑：URL 加 ?ftEditor=1 或按 F1 启动 FTEditor 并支持 Ctrl+S 落盘
echo   关闭本窗口或按 Ctrl+C 即可安全停止本地服务
echo ============================================================
node tools/dev-server.mjs --port %FT_PORT% --open --enable-editor-save
if errorlevel 1 (
  echo [ERROR] 启动失败，请检查上方日志。
  pause
)
endlocal
