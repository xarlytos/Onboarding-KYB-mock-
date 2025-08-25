import '@testing-library/jest-dom';

// Mock MSW
global.fetch = jest.fn();

// Mock window.Worker
global.Worker = class {
  postMessage = jest.fn();
  terminate = jest.fn();
  onmessage = null;
  onerror = null;
} as any;

// Mock crypto.subtle for hash worker
Object.defineProperty(window, 'crypto', {
  value: {
    subtle: {
      digest: jest.fn().mockResolvedValue(new ArrayBuffer(32)),
    },
  },
});