module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/test'],
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/main.ts',
  ],
  coverageDirectory: 'coverage',
  moduleNameMapper: {
    '^@video-editor/core$': '<rootDir>/../../packages/core/src/index.ts',
    '^@video-editor/renderer$': '<rootDir>/../../packages/renderer/src/index.ts',
    '^@video-editor/ffmpeg$': '<rootDir>/../../packages/ffmpeg/src/index.ts',
  },
};
