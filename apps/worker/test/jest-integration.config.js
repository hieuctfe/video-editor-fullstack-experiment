module.exports = {
  ...require('../jest.config'),
  testMatch: ['**/*.integration.spec.ts'],
  testTimeout: 60000,
};
