const nextJest = require("next/jest");

const createJestConfig = nextJest({
  dir: "./",
});

const customJestConfig = {
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  testEnvironment: "jest-environment-jsdom",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/apps/web/src/$1",
    "^@/db/(.*)$": "<rootDir>/packages/db/src/$1",
    "^@/ui/(.*)$": "<rootDir>/packages/ui/src/$1",
    "^@/auth/(.*)$": "<rootDir>/packages/auth/src/$1",
    "^@/queue/(.*)$": "<rootDir>/packages/queue/src/$1",
    "^@/storage/(.*)$": "<rootDir>/packages/storage/src/$1",
    "^@reelforge/(.*)$": "<rootDir>/packages/$1/src",
  },
  testMatch: [
    "**/__tests__/**/*.test.[jt]s?(x)",
    "**/?(*.)+(spec|test).[jt]s?(x)",
  ],
  collectCoverageFrom: [
    "apps/web/src/**/*.{js,jsx,ts,tsx}",
    "packages/*/src/**/*.{js,jsx,ts,tsx}",
    "!**/*.d.ts",
    "!**/node_modules/**",
    "!**/.next/**",
    "!**/dist/**",
  ],
};

module.exports = createJestConfig(customJestConfig);
