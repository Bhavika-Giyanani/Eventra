import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";

// Every test starts with no stored session, no stubbed globals and fresh mocks.
afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});
