import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// Mock server-only for browser test environment (jsdom)
vi.mock("server-only", () => ({}));
