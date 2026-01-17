# SecretVault Frontend Boilerplate Plan

## Summary
Create a React + TypeScript web app template in `/frontend` with Vite, TailwindCSS, shadcn/ui, React Query, Zustand, and Zod. Feature-driven structure with scaffolded pages (no logic implementation).

## Tech Stack
- **Build**: Vite 5.x
- **Framework**: React 18 + TypeScript (strict)
- **UI**: TailwindCSS + shadcn/ui
- **State**: Zustand (client), React Query (server)
- **Validation**: Zod (matching backend Pydantic)
- **Linting**: ESLint + Prettier
- **Container**: Dockerfile + docker-compose integration

## Folder Structure
```
frontend/
├── Dockerfile
├── .dockerignore
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── components.json          # shadcn config
├── .eslintrc.cjs
├── .prettierrc
├── .env.example
├── index.html
│
└── src/
    ├── main.tsx
    ├── app.tsx
    │
    ├── api/
    │   ├── client.ts        # Axios + JWT interceptor
    │   └── endpoints.ts
    │
    ├── components/
    │   ├── ui/              # shadcn components (button, card, input, etc.)
    │   ├── layout/          # app_layout, sidebar, header
    │   └── common/          # logo, theme_toggle, team_switcher
    │
    ├── features/
    │   ├── auth/            # login, github oauth, biometric_placeholder
    │   ├── secrets/         # list, detail, form, rotate
    │   ├── teams/           # list, detail, members
    │   ├── audit/           # logs table, filters
    │   ├── dashboard/       # stats, overview
    │   └── settings/        # profile, appearance
    │
    ├── hooks/               # use_local_storage, use_media_query
    ├── lib/
    │   ├── utils.ts         # cn() helper
    │   └── query_client.ts
    │
    ├── router/              # routes, protected_route
    ├── schemas/             # Zod: user, secret, team, audit_log, auth
    ├── stores/              # Zustand: auth, team, ui
    ├── styles/
    │   ├── globals.css
    │   └── tokens.css       # Design tokens
    └── types/
```

## Implementation Steps

### Step 1: Initialize Project
```bash
cd frontend
npm create vite@latest . -- --template react-ts
npm install
```

### Step 2: Install Dependencies
```bash
# Core
npm i react-router-dom @tanstack/react-query zustand axios zod date-fns

# UI (shadcn prerequisites)
npm i tailwindcss postcss autoprefixer clsx tailwind-merge lucide-react
npm i class-variance-authority @radix-ui/react-slot

# Dev tools
npm i -D @types/node @tanstack/react-query-devtools
npm i -D eslint @typescript-eslint/eslint-plugin @typescript-eslint/parser
npm i -D eslint-plugin-react eslint-plugin-react-hooks eslint-config-prettier
npm i -D prettier prettier-plugin-tailwindcss
```

### Step 3: Configure Tailwind + shadcn
- Create `tailwind.config.ts` and `postcss.config.js` manually (Tailwind v4 no longer has init command)
- Create `components.json` for shadcn
- Add SecretVault design tokens (vault blue, dark mode colors)
- Configure `darkMode: 'class'`

### Step 4: Add shadcn/ui Components
```bash
npx shadcn@latest init
npx shadcn@latest add button card input label dialog dropdown-menu table badge avatar toast sonner
```

### Step 5: Create Core Infrastructure
| File | Purpose |
|------|---------|
| `src/api/client.ts` | Axios instance with JWT interceptor, base URL from env |
| `src/api/endpoints.ts` | API endpoint constants |
| `src/lib/query_client.ts` | React Query client config |
| `src/lib/utils.ts` | `cn()` helper for Tailwind classes |

### Step 6: Create Zod Schemas (match backend)
| Schema | Fields |
|--------|--------|
| `auth.ts` | Token, GitHubCallback |
| `user.ts` | UserResponse (id, email, github_username, is_active) |
| `secret.ts` | SecretCreate, SecretUpdate, SecretResponse, SecretDecrypted |
| `team.ts` | TeamCreate, TeamResponse, TeamWithMembers, TeamMemberCreate |
| `audit_log.ts` | AuditLogResponse |

### Step 7: Create Zustand Stores
| Store | State |
|-------|-------|
| `auth_store.ts` | token, user, isAuthenticated, setToken, logout |
| `team_store.ts` | currentTeam, teams, setCurrentTeam |
| `ui_store.ts` | theme (light/dark/system), sidebarCollapsed |

### Step 8: Create Router
- `src/router/routes.ts` - Route constants
- `src/router/index.tsx` - createBrowserRouter config
- `src/router/protected_route.tsx` - Auth guard
- `src/router/public_route.tsx` - Redirect if logged in

**Routes:**
- `/login` - login_page
- `/` - dashboard_page
- `/secrets` - secrets_list_page
- `/secrets/:id` - secret_detail_page
- `/teams` - teams_list_page
- `/teams/:id` - team_detail_page
- `/audit` - audit_logs_page
- `/settings` - settings_page

### Step 9: Create Layout Components
- `app_layout.tsx` - Main shell with Sidebar + Header + Outlet
- `sidebar.tsx` - Navigation links, TeamSwitcher
- `header.tsx` - Search, UserMenu, ThemeToggle
- `theme_toggle.tsx` - Dark mode switch
- `team_switcher.tsx` - Dropdown to switch teams

### Step 10: Scaffold Feature Pages
Each page = placeholder with title and TODO comment:

```tsx
export function SecretsListPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Secrets</h1>
      {/* TODO: Implement secrets list */}
    </div>
  );
}
```

**Pages to create:**
- `features/auth/pages/login_page.tsx`
- `features/dashboard/pages/dashboard_page.tsx`
- `features/secrets/pages/secrets_list_page.tsx`
- `features/secrets/pages/secret_detail_page.tsx`
- `features/teams/pages/teams_list_page.tsx`
- `features/teams/pages/team_detail_page.tsx`
- `features/audit/pages/audit_logs_page.tsx`
- `features/settings/pages/settings_page.tsx`

### Step 11: Create Feature API Hooks (stubs)
Each feature gets api file + hook stubs:

```tsx
// features/secrets/api/secrets_api.ts
export const secretsApi = {
  list: (teamId: number) => apiClient.get(`/secrets?team_id=${teamId}`),
  get: (id: number) => apiClient.get(`/secrets/${id}`),
  create: (data: SecretCreate) => apiClient.post('/secrets', data),
  // ...
};

// features/secrets/hooks/use_secrets.ts
export function useSecrets() {
  const teamId = useTeamStore((s) => s.currentTeam?.id);
  return useQuery({
    queryKey: ['secrets', teamId],
    queryFn: () => secretsApi.list(teamId!),
    enabled: !!teamId,
  });
}
```

### Step 12: Add Biometric Placeholder
```tsx
// features/auth/components/biometric_placeholder.tsx
export function BiometricPlaceholder() {
  return (
    <Card className="border-dashed">
      <CardContent className="text-center text-muted-foreground">
        <Fingerprint className="mx-auto h-12 w-12" />
        <p>Biometric auth coming soon</p>
      </CardContent>
    </Card>
  );
}
```

### Step 13: Create Dockerfile
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Step 14: Create nginx.conf
```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:8000;
    }
}
```

### Step 15: Update backend docker-compose.yml
Add frontend service:
```yaml
frontend:
  build: ../frontend
  ports:
    - "3000:80"
  depends_on:
    - backend
```

### Step 16: Configure ESLint + Prettier
- `.eslintrc.cjs` - Strict TypeScript rules
- `.prettierrc` - Single quotes, tailwind plugin
- Add scripts: `lint`, `lint:fix`, `format`

### Step 17: Environment Files
- `.env.example`
- `.env.development` (VITE_API_BASE_URL=http://localhost:8000)
- `.env.production`

## Files to Create (~75 files)

**Config (12):** package.json, vite.config.ts, tsconfig.json, tsconfig.node.json, tailwind.config.ts, postcss.config.js, components.json, .eslintrc.cjs, .prettierrc, .gitignore, Dockerfile, .dockerignore

**Env (3):** .env.example, .env.development, .env.production

**Public (3):** index.html, public/favicon.ico, nginx.conf

**Core (8):** src/main.tsx, src/app.tsx, src/vite-env.d.ts, src/api/client.ts, src/api/endpoints.ts, src/lib/utils.ts, src/lib/query_client.ts

**Schemas (6):** auth.ts, user.ts, secret.ts, team.ts, audit_log.ts, index.ts

**Stores (4):** auth_store.ts, team_store.ts, ui_store.ts, index.ts

**Router (4):** index.tsx, routes.ts, protected_route.tsx, public_route.tsx

**Styles (2):** globals.css, tokens.css

**Layout (5):** app_layout.tsx, sidebar.tsx, header.tsx, footer.tsx, index.ts

**Common (5):** logo.tsx, theme_toggle.tsx, team_switcher.tsx, user_menu.tsx, index.ts

**shadcn/ui (~10):** Auto-generated via `npx shadcn add`

**Features (~25):** Pages, API files, hook stubs for auth, secrets, teams, audit, dashboard, settings

## Verification
After implementation:
```bash
cd frontend
npm install
npm run dev        # Should start on localhost:5173
npm run build      # Should build without errors
npm run lint       # Should pass
docker build -t secretvault-frontend .  # Should build image
```

## Responsive Breakpoints
- Mobile: < 640px (hidden sidebar)
- Tablet: 640px - 1024px (collapsible sidebar)
- Desktop: > 1024px (full sidebar)

## Dark Mode
- `darkMode: 'class'` in Tailwind
- System preference detection
- Persisted in `ui_store`
- All shadcn components support dark mode natively
