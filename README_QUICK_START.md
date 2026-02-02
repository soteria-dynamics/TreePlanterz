# TreePlanterz - Quick Start Guide

## TL;DR - Get Running in 30 Seconds

```bash
./start.sh
```

Visit http://localhost:3000

**To stop:**
```bash
./stop.sh
```

---

## What Just Happened?

The `start.sh` script:
1. ✅ Started PostgreSQL in Docker (port 5433)
2. ✅ Installed npm dependencies (if needed)
3. ✅ Started backend API (http://localhost:3002)
4. ✅ Started frontend app (http://localhost:3000)

---

## Available Scripts

### `./start.sh`
- Runs everything in **background**
- Servers keep running after script exits
- Logs saved to `backend.log` and `frontend.log`
- Use `./stop.sh` to stop

### `./dev.sh`
- Runs everything in **foreground**
- Live logs in terminal
- Ctrl+C stops everything
- Best for active development

### `./stop.sh`
- Stops backend, frontend, and database
- Cleans up PID files

---

## Manual Control

### Database Only
```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# View logs
docker-compose logs -f

# Connect to database
docker exec -it treeplanterz_db psql -U treeplanterz
```

### Backend Only
```bash
cd backend
npm run dev
```

### Frontend Only
```bash
cd frontend
npm run dev
```

---

## Database Info

- **Host:** localhost
- **Port:** 5433
- **Database:** treeplanterz
- **User:** treeplanterz
- **Password:** Elminster123!Torgrim123!

**Connection string:**
```
postgresql://treeplanterz:Elminster123!Torgrim123!@localhost:5433/treeplanterz
```

---

## Viewing Logs

### Live logs
```bash
tail -f backend.log
tail -f frontend.log
```

### Database logs
```bash
docker-compose logs -f db
```

---

## Troubleshooting

**Port already in use?**
```bash
# Kill process on port 3002 (backend)
lsof -ti:3002 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

**Database won't start?**
```bash
# Check if port 5433 is in use
lsof -ti:5433

# Remove old container
docker rm -f treeplanterz_db

# Start fresh
./start.sh
```

**Dependencies not installed?**
```bash
cd backend && npm install
cd ../frontend && npm install
```

**Reset database?**
```bash
docker-compose down -v  # Deletes volume!
docker-compose up -d    # Recreates with fresh schema
```

---

## Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

---

## Project Structure

```
treeplanterz/
├── start.sh              # Background startup
├── dev.sh                # Foreground development
├── stop.sh               # Stop all services
├── docker-compose.yml    # PostgreSQL container
├── backend/              # Express API
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── services/
│   │   └── database/
│   └── package.json
├── frontend/             # Next.js app
│   ├── app/
│   ├── components/
│   └── package.json
└── .kiro/                # Specs & tasks
    └── specs/
```

---

## What's Working?

✅ **Backend API**
- POST /api/entries (create planting entry)
- GET /api/leaderboard?period=daily|weekly|monthly|all-time
- GET /api/quotes/random
- GET /api/species
- POST /api/species

✅ **Frontend**
- Random motivational quotes
- Leaderboard with time filters
- Responsive design

⏳ **TODO**
- Entry form component
- Authentication UI
- Tests (framework ready)

---

## Next Steps

1. View the app at http://localhost:3000
2. Check backend health: http://localhost:3002/health
3. Read `.kiro/specs/daily-planting-tracker/tasks.md` for implementation status
4. See `PROGRESS.md` for detailed completion status

---

**Created:** January 31, 2026
**Stack:** Next.js 14, Express, PostgreSQL 14, TypeScript
**Status:** MVP Foundation (60% complete)
