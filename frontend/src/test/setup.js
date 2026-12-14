import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { clearSession } from "../api/client";

// Every test starts with no stored session, no stubbed globals and fresh mocks.
afterEach(() => {
  clearSession();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});
