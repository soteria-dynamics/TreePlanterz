# TreePlanterz Setup Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

## Quick Start

### 1. Database Setup

```bash
# Create database
createdb treeplanterz

# Run schema
psql -d treeplanterz -f backend/src/database/schema.sql
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
```

Backend runs on http://localhost:3002

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Frontend runs on http://localhost:3000

## Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## Project Structure

```
treeplanterz/
├── backend/          # Express API server
│   ├── src/
│   │   ├── database/ # Schema & DB connection
│   │   ├── types/    # TypeScript interfaces
│   │   └── server.ts # Main server file
│   └── package.json
├── frontend/         # Next.js web app
│   ├── app/          # Next.js app directory
│   ├── components/   # React components
│   └── package.json
└── .kiro/            # Project specifications
    └── specs/
        └── daily-planting-tracker/
```

## Development Workflow

1. Check `.kiro/specs/daily-planting-tracker/tasks.md` for current tasks
2. Implement features following the design in `design.md`
3. Write tests (property-based + unit tests)
4. Run tests before committing

## Task 1 ✅ Complete

- ✅ Project structure created
- ✅ Database schema defined
- ✅ TypeScript configuration
- ✅ Testing frameworks configured
- ✅ Basic server setup

**Next: Task 2 - Implement validation and core models**
