@echo off
chcp 65001 >nul
title PNA Quiz - Atualizador de Explicações com IA Gemini

echo ============================================================
echo   PNA QUIZ - Processamento de Explicações Médicas (Gemini)
echo ============================================================
echo.
echo Este script analisa questão por questão do banco de dados
echo e atualiza as explicações no padrão oficial de 5 seções do PNA.
echo.
echo O progresso é salvo continuamente após CADA questão,
echo com checkpoint automático (pode parar e retomar a qualquer hora).
echo.

node "%~dp0scripts\batch_update_explicacoes.js" %*

echo.
pause
