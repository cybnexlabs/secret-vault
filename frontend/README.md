# SecretVault Frontend

React + TypeScript web application for SecretVault secrets management.

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **UI**: TailwindCSS v4 + shadcn/ui
- **State Management**: Zustand (client state), React Query (server state)
- **Router**: React Router v7
- **Validation**: Zod
- **HTTP Client**: Axios

## Prerequisites

- Node.js 20+
- npm or yarn

## Local Development Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

```bash
# Copy example environment file
cp .env.example .env.development

# Edit .env.development with your configuration
```

Required environment variables:
- `VITE_API_BASE_URL` - Backend API URL (default: `http://localhost:8000/api/v1`)

### 3. Run Development Server

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## Docker Development

### Using Docker Compose

From the **project root**:

```bash
# Start all services (frontend, backend, database)
docker-compose up -d

# Frontend will be available at http://localhost:3000
```

### Build Production Image

```bash
docker build -t secretvault-frontend .
```

## Scripts

```bash
# Development
npm run dev              # Start dev server with HMR

# Build
npm run build            # Type-check and build for production
npm run preview          # Preview production build locally

# Code Quality
npm run lint             # Check for lint errors
npm run lint:fix         # Auto-fix lint errors
npm run format           # Format code with Prettier
```

## Project Structure

```
frontend/
├── src/
│   ├── api/                  # API client & endpoints
│   ├── components/
│   │   ├── common/          # Shared components (ThemeToggle, UserMenu)
│   │   ├── layout/          # Layout components (Sidebar, Header)
│   │   └── ui/              # shadcn/ui components
│   ├── features/            # Feature-based modules
│   │   ├── auth/           # Authentication
│   │   │   ├── api/        # Auth API client
│   │   │   ├── components/ # Auth-specific components
│   │   │   ├── hooks/      # Auth React Query hooks
│   │   │   ├── pages/      # Auth pages (login)
│   │   │   ├── schemas/    # Zod validation schemas
│   │   │   └── stores/     # Zustand stores (auth state)
│   │   ├── secrets/        # Secrets management
│   │   ├── teams/          # Team management
│   │   ├── audit/          # Audit logs
│   │   ├── dashboard/      # Dashboard
│   │   ├── settings/       # Settings
│   │   └── ui/             # UI state (theme, sidebar)
│   ├── lib/                # Utilities (cn helper, query client)
│   ├── router/             # React Router setup
│   ├── main.tsx            # App entry point
│   └── index.css           # Global styles & Tailwind
├── public/                  # Static assets
├── Dockerfile
├── nginx.conf              # Production nginx config
├── components.json         # shadcn/ui config
├── .env.example            # Environment variables template
├── .env.development        # Development environment
└── .env.production         # Production environment
```

## Architecture

### State Management

- **Client State**: Zustand stores for UI state, auth tokens, selected team
- **Server State**: React Query for data fetching, caching, and mutations
- **Persistence**: Zustand middleware for local storage

### Feature-Based Organization

Each feature contains:
- `api/` - API client functions
- `hooks/` - React Query hooks
- `pages/` - Route components
- `schemas/` - Zod validation schemas
- `stores/` - Zustand stores (if needed)
- `components/` - Feature-specific components

### Routing

- **Public Routes**: Login page (redirects to dashboard if authenticated)
- **Protected Routes**: All other pages (requires authentication)
- Routes defined in `src/router/`

## Code Quality

### Linting

ESLint is configured with:
- TypeScript support
- React hooks rules
- React Refresh for HMR

### Formatting

Prettier is configured with:
- TailwindCSS class sorting plugin
- Consistent code style

### Type Safety

- Strict TypeScript mode enabled
- Zod schemas for runtime validation
- Type-safe API client with Axios

## API Integration

The frontend communicates with the backend API:

- **Base URL**: Configured via `VITE_API_BASE_URL`
- **Authentication**: JWT tokens in Authorization header
- **Interceptors**: Automatic token refresh and error handling

## Deployment

### Production Build

```bash
npm run build
```

Outputs to `dist/` directory.

### Docker Production

The Dockerfile uses:
1. **Builder stage**: Install deps and build
2. **Production stage**: nginx serving static files with API proxy

### Environment Variables

Set `VITE_API_BASE_URL` at build time or in nginx config for runtime configuration.

## Contributing

1. Follow the existing project structure
2. Use feature-based organization for new features
3. Write Zod schemas for all API data
4. Use React Query hooks for server state
5. Run linting and formatting before committing

## Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vite.dev)
- [TailwindCSS v4](https://tailwindcss.com/docs/v4-beta)
- [shadcn/ui](https://ui.shadcn.com)
- [React Query](https://tanstack.com/query/latest)
- [Zustand](https://github.com/pmndrs/zustand)
- [Zod](https://zod.dev)
