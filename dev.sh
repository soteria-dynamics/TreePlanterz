#!/bin/bash

# TreePlanterz Development Mode
# Runs backend and frontend in foreground with live logs

set -e

echo "🌲 Starting TreePlanterz in development mode..."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check Docker
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running"
    exit 1
fi

# Start PostgreSQL
echo -e "${YELLOW}📦 Starting PostgreSQL...${NC}"
docker-compose up -d

# Wait for DB
echo -e "${YELLOW}⏳ Waiting for database...${NC}"
for i in {1..30}; do
    if docker exec treeplanterz_db pg_isready -U treeplanterz > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Database ready${NC}"
        break
    fi
    [ $i -eq 30 ] && echo "❌ Database timeout" && exit 1
    sleep 1
done

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}🌲 TreePlanterz Development Mode${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "  Backend:  http://localhost:3002"
echo "  Frontend: http://localhost:3000"
echo ""
echo "  Press Ctrl+C to stop all services"
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Cleanup function
cleanup() {
    echo ""
    echo -e "${YELLOW}Shutting down...${NC}"
    docker-compose down
    exit 0
}

trap cleanup INT TERM

# Install dependencies if needed
[ ! -d "backend/node_modules" ] && cd backend && npm install && cd ..
[ ! -d "frontend/node_modules" ] && cd frontend && npm install && cd ..

# Start backend and frontend in parallel
(cd backend && npm run dev) &
BACKEND_PID=$!

(cd frontend && npm run dev) &
FRONTEND_PID=$!

# Wait for processes
wait $BACKEND_PID $FRONTEND_PID
