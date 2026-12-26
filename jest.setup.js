/* eslint-disable */
// Setup global Jest untuk VoltStore (Tahap 4).
// Mock modul native yang tidak tersedia di lingkungan Node agar unit/UI test
// dapat berjalan tanpa perangkat.

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));
