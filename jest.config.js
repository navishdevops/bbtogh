/* global module */
module.exports = {
  collectCoverage: true,
  setupFiles: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jsdom',
  transform: {
    '\\.[jt]sx?$': 'babel-jest',
    '\\.(less|css)$': 'jest-less-loader',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(simple-xdm)/)'
  ],
};
