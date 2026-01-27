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
    '<rootDir>/src/api/endpoints.ts',
    '<rootDir>/src/lib/error-helpers.ts',
    '<rootDir>/src/lib/format-helpers.ts',
    '<rootDir>/src/lib/utils.ts',
    '<rootDir>/src/lib/zod-helpers.ts',
    '<rootDir>/src/features/secrets/schemas/secret.ts',
    '<rootDir>/src/features/teams/schemas/team.ts',
    '<rootDir>/src/features/auth/schemas/auth.ts',
    '<rootDir>/src/features/auth/schemas/user.ts',
    '<rootDir>/src/features/audit/schemas/audit-log.ts',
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
        module: 'commonjs',
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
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
