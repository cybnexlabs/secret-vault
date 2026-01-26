import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleDirectories: ['node_modules', '<rootDir>/src'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/main.tsx',
    '!src/index.css',
    '!src/components/ui/**', // Exclude shadcn UI components
    '!src/router/**', // Exclude routing components
    '!src/api/client.ts', // Exclude due to import.meta env
    '!src/api/error-handler.ts', // Exclude due to import.meta env
    '!src/api/response-validator.ts', // Exclude due to import.meta env
    '!src/lib/query-client.ts', // Exclude QueryClient instance
    '!src/lib/error-helpers.ts', // Excluded due to axios import issues in ts-jest environment (tested via integration tests)
    '!src/features/**/pages/**', // Exclude pages (covered by integration tests)
    '!src/features/**/components/**', // Exclude feature components
    '!src/features/**/schemas/**', // Exclude schemas (type definitions, covered by integration tests)
    '!src/features/**/api/**', // Exclude API modules
    '!src/features/**/hooks/**', // Exclude hooks
    '!src/features/**/stores/**', // Exclude stores
    '!src/components/**', // Exclude UI components
    '!src/hooks/**', // Exclude custom hooks
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
  testMatch: [
    '**/__tests__/**/*.{ts,tsx}',
    '**/*.{test,spec}.{ts,tsx}',
  ],
  transformIgnorePatterns: [
    'node_modules/(?!(date-fns|zod|@testing-library|@tanstack|sonner)/)',
  ],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: {
        jsx: 'react-jsx',
        module: 'esnext',
        esModuleInterop: true,
      },
    }],
  },
  globals: {
    'import.meta': {
      env: {
        DEV: false,
        VITE_API_BASE_URL: 'http://localhost:8000/api/v1',
      },
    },
  },
};

export default config;
