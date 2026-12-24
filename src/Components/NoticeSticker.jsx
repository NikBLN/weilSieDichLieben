import { useState } from "react";
import { CloseOutlined, RightOutlined } from "@ant-design/icons";
import { getTranslation } from "../dictionary";
import { getNoticeLink, localize } from "../notice";

// Has to match the duration of "stickerPeel" in index.css.
const PEEL_MS = 600;

// Header notice with "style": "sticker" in notice.json: a yellow sticker, stuck
// on at a slight angle, with one corner coming off. `tag` is a second, smaller
// sticker on its edge. It stays until it is closed, then it peels off.
// All looks are in index.css ("notice-sticker"); in December the white edge
// turns into a candy cane.
const NoticeSticker = ({ notice, language, onClose, christmas }) => {
  const [peeling, setPeeling] = useState(false);
  // The image has its fixed place on the left, "{image}" is for the box style.
  const title = localize(notice.title, language).replace("{image}", "");
  const text = localize(notice.text, language);
  const tag = localize(notice.tag, language);
  const link = getNoticeLink(notice);
  const Sticker = link ? "a" : "div";

  const close = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setPeeling(true);
    setTimeout(onClose, PEEL_MS);
  };

  return (
    <div data-testid="notice" className="notice-sticker">
      <Sticker
        {...link}
        className={
          "notice-sticker-body" +
          (christmas ? " notice-sticker-christmas" : "") +
          (peeling ? " notice-sticker-peel" : "")
        }
      >
        <span className="notice-sticker-edge">
          <span className="notice-sticker-face">
            {notice.image && (
              <img
                className="notice-sticker-image"
                src={notice.image}
                alt={localize(notice.imageAlt, language) ?? ""}
              />
            )}
            <span>
              <span className="notice-sticker-title">{title}</span>
              {text && <span className="notice-sticker-text">{text}</span>}
            </span>
            {link && <RightOutlined aria-hidden="true" />}
          </span>
        </span>
        <span className="notice-sticker-corner" />
        {tag && <span className="notice-sticker-tag">{tag}</span>}
      </Sticker>
      <button
        type="button"
        onClick={close}
        disabled={peeling}
        aria-label={getTranslation(language, "close")}
        className="notice-sticker-close"
      >
        <CloseOutlined />
      </button>
    </div>
  );
};

export default NoticeSticker;
