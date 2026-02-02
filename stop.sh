#!/bin/bash

# TreePlanterz Stop Script
# Stops backend, frontend, and PostgreSQL container

echo "🛑 Stopping TreePlanterz..."

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

# Stop backend
if [ -f .backend.pid ]; then
    BACKEND_PID=$(cat .backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        echo -e "${RED}Stopping backend (PID: $BACKEND_PID)...${NC}"
        kill $BACKEND_PID
        rm .backend.pid
    else
        echo "Backend not running"
        rm .backend.pid
    fi
else
    echo "No backend PID file found"
fi

# Stop frontend
if [ -f .frontend.pid ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        echo -e "${RED}Stopping frontend (PID: $FRONTEND_PID)...${NC}"
        kill $FRONTEND_PID
        rm .frontend.pid
    else
        echo "Frontend not running"
        rm .frontend.pid
    fi
else
    echo "No frontend PID file found"
fi

# Stop PostgreSQL container
echo -e "${RED}Stopping PostgreSQL container...${NC}"
docker-compose down

echo ""
echo -e "${GREEN}✅ TreePlanterz stopped${NC}"
