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
echo   《废土中的正义》FeiTuGameWorld v0.4.1.0 三层零拷贝试玩启动
echo   默认端口：%FT_PORT%（遇占用自动顺延，零拷贝直连 FTEngine / FTCommonTools / SharedAssets）
echo   开发态编辑：默认常驻 FTEditor 顶角胶囊与 FT Statistics（F1 展开抽屉，F3 统计，反引号呼出 UE 指令台）
echo   关闭本窗口或按 Ctrl+C 即可安全停止本地服务
echo ============================================================
node tools/dev-server.mjs --port %FT_PORT% --open --enable-editor-save
if errorlevel 1 (
  echo [ERROR] 启动失败，请检查上方日志。
  pause
)
endlocal
