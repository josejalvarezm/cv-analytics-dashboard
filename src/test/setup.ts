/// <reference types="vitest/globals" />
import '@testing-library/jest-dom'

// Mock ResizeObserver for Recharts components
class MockResizeObserver {
    observe() { }
    unobserve() { }
    disconnect() { }
}

globalThis.ResizeObserver = MockResizeObserver as typeof ResizeObserver
