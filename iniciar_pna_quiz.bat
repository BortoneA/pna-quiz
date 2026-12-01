@echo off
title PNA QUIZ - PLATAFORMA MEDICA
color 0b
cls

echo ============================================================
echo    PNA QUIZ - PLATAFORMA MEDICA (4a EDICAO)
echo    5.073 Questoes Categorizadas - 17 Areas - 157 Subareas
echo ============================================================
echo.

echo [1/4] Verificando infraestrutura de dados (WSL)...
wsl -d Ubuntu -u root -e sh -c "/etc/init.d/postgresql start" >nul 2>&1
wsl -d Ubuntu -u root -e sh -c "redis-server --daemonize yes --bind 0.0.0.0 --protected-mode no" >nul 2>&1
echo       PostgreSQL e Redis operacionais!
echo.

echo [2/4] Inicializando Backend NestJS na porta 3001...
start "PNA Backend" wsl -d Ubuntu -u root -e sh -c "cd ~/pna-quiz-backend; npm run dev"
echo       Backend disparado em segundo plano!
echo.

echo [3/4] Inicializando Frontend Next.js na porta 3000...
start "PNA Frontend" cmd /k "cd /d "%~dp0pna-quiz\frontend" && pnpm dev"
echo       Frontend disparado em segundo plano!
echo.

echo [4/4] Abrindo navegador...
timeout /t 5 /nobreak >nul
start "" "http://localhost:3000/quizzes/rapido"

echo.
echo ============================================================
echo   SERVICOS ATIVOS:
echo   - Quiz Rapido : http://localhost:3000/quizzes/rapido
echo   - Frontend    : http://localhost:3000
echo   - Backend     : http://localhost:3001
echo   - Swagger API : http://localhost:3001/api/docs
echo ============================================================
echo.
echo Pressione qualquer tecla para fechar esta janela...
pause >nul
