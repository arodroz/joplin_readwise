module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  moduleNameMapper: {
    '^api$': '<rootDir>/api',
    '^api/(.*)$': '<rootDir>/api/$1',
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/index.ts', // Entry point depends on Joplin runtime
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov'],
};
