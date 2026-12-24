import { act, render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import { isAlive } from "./api";

vi.mock("./Components/DepartureDisplay", () => ({
  default: () => (
    <div data-testid="mock-departure-display">Departure display</div>
  ),
}));

vi.mock("./Components/Settings", () => ({
  default: () => (
    <div data-testid="mock-settings">Settings</div>
  ),
}));

vi.mock("./Components/DonationDisplay", () => ({
  default: () => (
    <div>Donation display</div>
  ),
}));

vi.mock("./Components/LegalModals", () => ({ default: () => <div>Legal modals</div> }));
vi.mock("./Components/CookieBanner", () => ({ default: () => null }));
vi.mock("./api", () => ({ isAlive: vi.fn() }));

// JSDOM does not compute layout, so the test provides fixed heights.
const createRect = (height) => ({
  width: 0,
  height,
  top: 0,
  left: 0,
  right: 0,
  bottom: height,
  x: 0,
  y: 0,
  toJSON: () => ({}),
});

describe("App auto-hide layout", () => {
  let getBoundingClientRectMock;

  beforeAll(() => {
    if (!window.matchMedia) {
      window.matchMedia = () => ({
        matches: false,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      });
    }

    if (!global.ResizeObserver) {
      global.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  });

  beforeEach(() => {
    isAlive.mockResolvedValue(true);
    vi.useFakeTimers();

    getBoundingClientRectMock = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockImplementation(function mockRect() {
        const testId = this.getAttribute?.("data-testid");

        // Stable shell heights for the layout assertions.
        if (testId === "app-header") {
          return createRect(64);
        }

        if (testId === "app-footer") {
          return createRect(72);
        }

        return createRect(0);
      });

    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 768,
    });

    Object.defineProperty(document, "cookie", {
      configurable: true,
      writable: true,
      value:
        // Start with one saved station and auto-hide enabled.
        'cookieConsent=true;autoHide=true;fontSize=16;remarksVisibility=true;standardRemarksVisibility=true;hideDepartureCol=false;language="en";bvgDepatureSelectedStations=[{"instanceId":1,"id":"900017101","value":"Test Station","when":0,"results":5,"suburban":true,"subway":true,"tram":true,"bus":true,"ferry":true,"express":true,"regional":true,"destination":null}]',
    });

    global.fetch = vi.fn((url) => {
      // No header notice unless a test provides one.
      if (typeof url === "string" && url.startsWith("/notice.json")) {
        return Promise.resolve({ ok: false });
      }

      return Promise.resolve({
        status: 200,
        json: () => Promise.resolve({}),
      });
    });
  });

  afterEach(() => {
    act(() => {
      vi.runOnlyPendingTimers();
    });
    vi.useRealTimers();
    getBoundingClientRectMock.mockRestore();
    vi.resetAllMocks();
  });

  const serveNotice = (getNotice) => {
    const fallbackFetch = global.fetch.getMockImplementation();
    global.fetch.mockImplementation((url) =>
      typeof url === "string" && url.startsWith("/notice.json")
        ? Promise.resolve({
            ok: true,
            text: () => Promise.resolve(JSON.stringify(getNotice())),
          })
        : fallbackFetch(url)
    );
  };

  test("stores the version of a closed notice in a cookie", async () => {
    serveNotice(() => ({ version: 3, title: { de: "Hinweis", en: "Notice" } }));
    render(<App />);

    expect(await screen.findByText("Notice")).toBeTruthy();

    act(() => {
      screen.getByRole("button", { name: "Close" }).click();
    });

    expect(screen.queryByTestId("notice")).toBeNull();
    // The cookie mock keeps only the last assignment.
    expect(document.cookie).toMatch(/^noticeVersion=3;/);
  });

  test("keeps a notice closed whose version is stored in the cookie", async () => {
    document.cookie += ";noticeVersion=3";
    serveNotice(() => ({ version: 3, title: "Old notice" }));
    render(<App />);

    await screen.findByTestId("app-content");
    await act(async () => {});

    expect(screen.queryByText("Old notice")).toBeNull();
  });

  test("shows a closed notice again when its version changes", async () => {
    document.cookie += ";noticeVersion=3";
    let version = 3;
    serveNotice(() => ({ version, title: "Updated notice" }));
    render(<App />);

    await screen.findByTestId("app-content");
    await act(async () => {});
    expect(screen.queryByText("Updated notice")).toBeNull();

    version = 4;
    await act(async () => {
      vi.advanceTimersByTime(1800000);
    });

    expect(await screen.findByText("Updated notice")).toBeTruthy();
  });

  test("does not store a cookie without consent", async () => {
    document.cookie = "cookieConsent=false";
    serveNotice(() => ({ version: 1, title: "Notice" }));
    render(<App />);

    const closeButton = await screen.findByRole("button", { name: "Schließen" });
    act(() => {
      closeButton.click();
    });

    expect(screen.queryByText("Notice")).toBeNull();
    expect(document.cookie).toBe("cookieConsent=false");
  });

  test("hides a temporary notice after hideAfter seconds without a cookie", async () => {
    serveNotice(() => ({ version: 1, title: "Temporary notice", hideAfter: 30 }));
    const cookieBefore = document.cookie;
    render(<App />);

    expect(await screen.findByText("Temporary notice")).toBeTruthy();
    expect(screen.getByTestId("notice-countdown")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(29000);
    });
    expect(screen.queryByText("Temporary notice")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText("Temporary notice")).toBeNull();
    expect(document.cookie).toBe(cookieBefore);
  });

  test("keeps a sticker until it is closed and remembers that", async () => {
    document.cookie = document.cookie.replace("autoHide=true", "autoHide=false");
    vi.setSystemTime(new Date(2026, 11, 25, 12, 0, 0));
    serveNotice(() => ({
      version: 2,
      style: "sticker",
      title: "App sticker",
      link: "https://example.com",
    }));
    render(<App />);

    const sticker = await screen.findByRole("link", { name: /App sticker/ });
    expect(sticker.className).toContain("notice-sticker-christmas");

    await act(async () => {
      vi.advanceTimersByTime(3600000);
    });
    expect(screen.queryByText("App sticker")).toBeTruthy();

    act(() => {
      screen.getByRole("button", { name: "Close" }).click();
    });
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.queryByText("App sticker")).toBeNull();
    expect(document.cookie).toMatch(/^noticeVersion=2;/);
  });

  test("leaves out a notice with a link while auto-hide is on", async () => {
    // The cookie of these tests enables auto-hide.
    serveNotice(() => ({
      version: 1,
      title: "Linked notice",
      link: "https://example.com",
    }));
    render(<App />);

    await screen.findByTestId("app-content");
    await act(async () => {});

    expect(screen.queryByTestId("notice")).toBeNull();
  });

  test("shows no notice when notice.json is missing", async () => {
    render(<App />);

    await screen.findByTestId("app-content");
    await act(async () => {});

    expect(screen.queryByTestId("notice")).toBeNull();
  });

  test("removes reserved header and footer space after auto-hide", async () => {
    render(<App />);

    const content = await screen.findByTestId("app-content");
    await screen.findByTestId("departure-scroll-container");

    // Space is reserved while the bars are visible.
    await waitFor(() => {
      expect(content.style.paddingTop).toBe("64px");
    });
    await waitFor(() => {
      expect(content.style.paddingBottom).toBe("72px");
    });

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    // Auto-hide should release that space again.
    await waitFor(() => {
      expect(content.style.paddingTop).toBe("0px");
    });
    await waitFor(() => {
      expect(content.style.paddingBottom).toBe("0px");
    });
  });

  test("puts the hat on the logo, lets snow fall and sends the U8 through the header in December", async () => {
    vi.setSystemTime(new Date(2026, 11, 1, 0, 0, 0));
    render(<App />);
    await act(async () => {});
    expect(screen.getByTestId("christmas-hat")).toBeTruthy();
    expect(screen.getByTestId("header-snowfall")).toBeTruthy();
    expect(screen.getByTestId("christmas-train")).toBeTruthy();
  });

  test("shows no Christmas decoration in January", async () => {
    vi.setSystemTime(new Date(2027, 0, 1, 0, 0, 0));
    render(<App />);
    await act(async () => {});
    expect(screen.queryByTestId("christmas-hat")).toBeNull();
    expect(screen.queryByTestId("header-snowfall")).toBeNull();
    expect(screen.queryByTestId("christmas-train")).toBeNull();
  });
});
