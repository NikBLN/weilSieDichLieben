import { act, renderHook } from "@testing-library/react";
import useMinWidth from "./useMinWidth";

describe("useMinWidth", () => {
  const originalInnerWidth = window.innerWidth;

  const setInnerWidth = (value) => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value,
    });
  };

  afterEach(() => setInnerWidth(originalInnerWidth));

  test("compares the window width and follows a resize", () => {
    setInnerWidth(1319);
    const { result } = renderHook(() => useMinWidth(1320));
    expect(result.current).toBe(false);

    act(() => {
      setInnerWidth(1320);
      window.dispatchEvent(new Event("resize"));
    });
    expect(result.current).toBe(true);
  });
});
