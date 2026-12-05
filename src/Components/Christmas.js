import React from "react";

// Decorations for the Christmas skin (see src/season.js).

// Santa hat on the heart logo. The SVG uses the coordinate system of the
// logo (public/BVG.svg, 142.32 x 130.03) and is laid over the logo image,
// so it scales with the logo. The hat sits on the right lobe and reaches
// a little above and to the right of the logo.
const HAT_TRANSFORM =
  "translate(39 6) rotate(15 72 4) translate(72 4) scale(0.8) translate(-72 -4)";

export const ChristmasHat = () => (
  <svg
    data-testid="christmas-hat"
    aria-hidden="true"
    viewBox="0 0 142.32 130.03"
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      overflow: "visible",
      pointerEvents: "none",
    }}
  >
    <g transform={HAT_TRANSFORM}>
      <path
        fill="#c8202b"
        d="M34,-4 C42,-30 62,-44 86,-44 C104,-44 118,-36 128,-22 C118,-28 108,-28 102,-24 C106,-16 110,-10 112,-4 Z"
      />
      <path
        fill="#9e1620"
        d="M86,-44 C104,-44 118,-36 128,-22 C118,-28 108,-28 102,-24 C98,-32 94,-38 86,-44 Z"
      />
      <rect x="26" y="-7" width="92" height="19" rx="9.5" fill="#ffffff" />
      <path
        fill="#dfe5ea"
        d="M28,6 C50,10 94,10 116,6 C114,10 110,12 108,12 L36,12 C33,12 30,10 28,6 Z"
      />
      <circle cx="129" cy="-20" r="9.5" fill="#ffffff" />
      <path
        fill="#dfe5ea"
        d="M121,-15 C126,-11 134,-11 138,-17 C137,-12 133,-10.5 129,-10.5 C125.5,-10.5 122.5,-12.5 121,-15 Z"
      />
    </g>
  </svg>
);

// Snow lying on the grey table header row. The row is sticky 8px below the
// top of the scroll container, so the snow reaches at most 8px above it.
// The drips hang into gaps between the column titles. When auto-hide slides
// header and footer away, the snow fades out at the same speed.
const SNOW_PATH =
  "M0,9 C40,4 80,3 130,6 C180,9 220,3 290,4 C350,5 380,8 440,5 C500,2 560,4 620,6 " +
  "C680,8 720,3 800,4 C860,5 900,8 960,5 C1020,2 1080,4 1140,6 C1190,8 1230,4 1264,6 " +
  "L1264,15 C1230,17 1200,13 1170,15 C1140,17 1110,14 1080,15 L1000,16 " +
  "C994,16 992,23 986,23 C980,23 979,16 972,15 C930,13 880,17 840,15 " +
  "C800,13 700,17 660,16 C655,16 654,21 650,21 C646,21 645,16 641,15 " +
  "C600,13 570,17 528,16 C523,16 523,24 517,24 C511,24 512,16 506,15 " +
  "C460,13 400,17 350,15 C300,13 250,16 200,15 C190,15 186,16 182,16 " +
  "C177,16 177,22 172,22 C167,22 167,16 162,15 C110,13 30,16 0,15 Z";

export const SnowCap = ({ compact = false, visible = true }) => (
  <svg
    data-testid="snow-cap"
    aria-hidden="true"
    viewBox="0 0 1264 26"
    preserveAspectRatio="none"
    style={{
      position: "absolute",
      left: 0,
      top: -8,
      width: "100%",
      height: compact ? 20 : 26,
      opacity: visible ? 1 : 0,
      transition: "opacity 0.3s ease-in-out",
      pointerEvents: "none",
    }}
  >
    <path fill="#b9c4ce" transform="translate(0 1.5)" d={SNOW_PATH} />
    <path fill="#ffffff" d={SNOW_PATH} />
  </svg>
);

// Flakes falling gently through the header. Pure CSS animation
// (index.css, "snowfall"), so no timers; with reduced motion they stand still.
const FLAKES = [
  { left: "6%", size: 3, duration: 9, delay: 0, drift: 8 },
  { left: "14%", size: 2, duration: 11, delay: 4, drift: -6 },
  { left: "22%", size: 3, duration: 8, delay: 2, drift: 10 },
  { left: "31%", size: 2, duration: 12, delay: 7, drift: -8 },
  { left: "39%", size: 4, duration: 10, delay: 1, drift: 6 },
  { left: "46%", size: 2, duration: 9, delay: 5, drift: -10 },
  { left: "55%", size: 3, duration: 11, delay: 3, drift: 8 },
  { left: "62%", size: 2, duration: 8, delay: 6, drift: -6 },
  { left: "70%", size: 4, duration: 12, delay: 0.5, drift: 10 },
  { left: "78%", size: 2, duration: 10, delay: 8, drift: -8 },
  { left: "86%", size: 3, duration: 9, delay: 2.5, drift: 6 },
  { left: "94%", size: 2, duration: 11, delay: 5.5, drift: -6 },
];

export const HeaderSnowfall = () => (
  <div
    data-testid="header-snowfall"
    aria-hidden="true"
    style={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      pointerEvents: "none",
    }}
  >
    {FLAKES.map((flake) => (
      <span
        key={flake.left}
        className="snowflake"
        style={{
          left: flake.left,
          width: flake.size,
          height: flake.size,
          animationDuration: `${flake.duration}s`,
          animationDelay: `-${flake.delay}s`,
          "--drift": `${flake.drift}px`,
        }}
      />
    ))}
  </div>
);
