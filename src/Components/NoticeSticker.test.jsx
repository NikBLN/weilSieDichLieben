import { fireEvent, render, screen } from "@testing-library/react";
import NoticeSticker from "./NoticeSticker";

const appNotice = {
  version: 2,
  style: "sticker",
  title: {
    de: "Takt.Berlin jetzt als iPhone-App",
    en: "Takt.Berlin is now an iPhone app",
  },
  text: { de: "Mit Widgets und Live-Karte", en: "With widgets and live map" },
  tag: { de: "Android kommt bald!", en: "Android coming soon!" },
  image: "/takt.png",
  link: "https://apps.apple.com/de/app/takt-berlin/id6798798719",
};

const renderSticker = (props) =>
  render(
    <NoticeSticker
      notice={appNotice}
      language="de"
      onClose={() => {}}
      {...props}
    />,
  );

describe("NoticeSticker", () => {
  const originalMatchMedia = window.matchMedia;

  // JSDOM has no matchMedia.
  beforeEach(() => {
    window.matchMedia = () => ({ matches: false });
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  test("shows title, text, tag and image inside the link", () => {
    renderSticker();

    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe(appNotice.link);
    expect(link.textContent).toContain("Takt.Berlin jetzt als iPhone-App");
    expect(link.textContent).toContain("Mit Widgets und Live-Karte");
    expect(link.textContent).toContain("Android kommt bald!");
    expect(link.querySelector("img").getAttribute("src")).toBe("/takt.png");
  });

  test("shows the texts in the chosen language", () => {
    renderSticker({ language: "en" });

    expect(screen.getByText("Takt.Berlin is now an iPhone app")).toBeTruthy();
    expect(screen.getByText("With widgets and live map")).toBeTruthy();
    expect(screen.getByText("Android coming soon!")).toBeTruthy();
  });

  test("works with a title only", () => {
    const { container } = renderSticker({
      notice: { version: 1, style: "sticker", title: "Nur Titel" },
    });

    expect(screen.getByText("Nur Titel")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".notice-sticker-tag")).toBeNull();
  });

  test("peels off on close, then reports it", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    renderSticker({ onClose });

    const button = screen.getByRole("button", { name: "Schließen" });
    expect(screen.getByRole("link").contains(button)).toBe(false);
    expect(screen.getByRole("link").className).not.toContain("peel");
    fireEvent.click(button);
    fireEvent.click(button);

    expect(screen.getByRole("link").className).toContain("notice-sticker-peel");
    expect(onClose).not.toHaveBeenCalled();

    vi.advanceTimersByTime(600);
    expect(onClose).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  test("closes at once with reduced motion", () => {
    window.matchMedia = () => ({ matches: true });
    const onClose = vi.fn();
    renderSticker({ onClose });

    fireEvent.click(screen.getByRole("button", { name: "Schließen" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("gets the candy cane edge only for Christmas", () => {
    const { rerender } = renderSticker({ christmas: true });
    expect(screen.getByRole("link").className).toContain(
      "notice-sticker-christmas",
    );

    rerender(
      <NoticeSticker
        notice={appNotice}
        language="de"
        christmas={false}
        onClose={() => {}}
      />,
    );
    expect(screen.getByRole("link").className).not.toContain("christmas");
  });
});
