#!/usr/bin/env bash
set -e

echo "=========================================================="
echo "🚀 PNA QUIZ 4ª EDIÇÃO — DEPLOY AUTOMÁTICO NA VPS (TEMPO REAL)"
echo "=========================================================="

# 1. Verificar Docker e Docker Compose
if ! command -v docker &> /dev/null; then
    echo "📦 Instalando Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "📦 Instalando Docker Compose..."
    apt-get update && apt-get install -y docker-compose-plugin
fi

# 2. Subir os containers do PostgreSQL, Backend e Frontend
echo "🐳 Iniciando containers (PostgreSQL 16 + NestJS + Next.js 14)..."
docker compose down || true
docker compose up -d --build

# 3. Aguardar PostgreSQL estar pronto
echo "⏳ Aguardando banco PostgreSQL inicializar..."
sleep 5

# 4. Executar Migrações e Sincronização em Tempo Real de 5.073 questões
echo "🔄 Sincronizando as 5.073 questões auditadas diretamente no PostgreSQL..."
docker compose exec -T backend npx prisma migrate deploy
docker compose exec -T backend node prisma/seed_vps_realtime.js

echo "=========================================================="
echo "✅ SISTEMA EM PRODUÇÃO E 100% SINCRONIZADO EM TEMPO REAL!"
echo "🌐 Frontend: http://$(curl -s ifconfig.me):3000"
echo "🔌 Backend API: http://$(curl -s ifconfig.me):3001"
echo "📚 Documentação Swagger: http://$(curl -s ifconfig.me):3001/api/docs"
echo "=========================================================="
