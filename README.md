# CareFlow Hub

Hospital management system with a React frontend in `src/` and an Express/Prisma backend in `backend/`.

## Project structure

- `src/` - frontend application
- `backend/` - API server and Prisma schema
- `docs/` - setup, installation, and implementation guides

## Local development

Frontend:

```sh
npm install
npm run dev
```

Backend:

```sh
cd backend
npm install
npm run dev
```

The frontend runs on `http://localhost:8080` and the backend defaults to `http://localhost:3000`.

## Testing and build

Frontend:

```sh
npm run test
npm run build
```

Backend:

```sh
cd backend
npm run build
npm run start
```

## Documentation

- `docs/README.md` - documentation index
- `docs/SETUP_GUIDE.md` - full setup walkthrough
- `docs/INSTALLATION_CHECKLIST.md` - step-by-step installation checklist
- `backend/README.md` - backend API and database setup

## Tech stack

- React 18 + TypeScript + Vite
- Tailwind CSS + shadcn/ui + Radix UI
- Express + Prisma + PostgreSQL
- Vitest + Testing Library
