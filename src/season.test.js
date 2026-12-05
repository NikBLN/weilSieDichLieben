import { act, renderHook } from "@testing-library/react";
import { isChristmasSeason } from "./season";
import useChristmasSeason from "./hooks/useChristmasSeason";

describe("isChristmasSeason", () => {
  test("is active from December 1st to December 31st", () => {
    expect(isChristmasSeason(new Date(2026, 11, 1, 0, 0, 0))).toBe(true);
    expect(isChristmasSeason(new Date(2026, 11, 24, 12, 0, 0))).toBe(true);
    expect(isChristmasSeason(new Date(2026, 11, 31, 23, 59, 59))).toBe(true);
  });

  test("is not active outside December", () => {
    expect(isChristmasSeason(new Date(2026, 10, 30, 23, 59, 59))).toBe(false);
    expect(isChristmasSeason(new Date(2027, 0, 1, 0, 0, 0))).toBe(false);
    expect(isChristmasSeason(new Date(2026, 5, 15))).toBe(false);
  });
});

describe("useChristmasSeason", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test("switches off on January 1st without a reload", () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 11, 31, 23, 30, 0));

    const { result } = renderHook(() => useChristmasSeason());
    expect(result.current).toBe(true);

    act(() => {
      jest.advanceTimersByTime(60 * 60 * 1000);
    });
    expect(result.current).toBe(false);
  });

  test("switches on on December 1st without a reload", () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 10, 30, 23, 30, 0));

    const { result } = renderHook(() => useChristmasSeason());
    expect(result.current).toBe(false);

    act(() => {
      jest.advanceTimersByTime(60 * 60 * 1000);
    });
    expect(result.current).toBe(true);
  });
});
