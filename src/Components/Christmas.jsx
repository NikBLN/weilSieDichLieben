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

// A small decorated U8 in the style of a wooden toy train. It glides along
// the bottom of the header row from left to right, stops briefly just left of
// the heart logo, drives on and then pauses for 30 seconds before the next run. Pure CSS animation (index.css, "christmas-train"),
// so no timers; with reduced motion it stays away. It sits behind the icons
// and the logo. Coordinates use the viewBox 0 0 150 29, front on the right.
const TRAIN = {
  body: "#f2a516",
  highlight: "#f8c04c",
  shade: "#d4890e",
  frame: "#2a2118",
  pane: "#ffe9b0",
};
const TRAIN_DOORS = [16, 68.5, 120.5];
const TRAIN_RIGHT_PANES = [84.3, 92.9, 101.5, 110.1];
const TRAIN_U_SIGNS = [10, 135];
const TRAIN_LIGHT_COLORS = ["#ff5a5a", "#ffe08a", "#5fd47a", "#6cb6ff"];
const TRAIN_BULB_STEP = 142 / 14;
const TRAIN_BULBS = Array.from(
  { length: 14 },
  (_, i) => 4 + (i + 0.5) * TRAIN_BULB_STEP
);
const TRAIN_GARLAND_PATH =
  "M4,6.2" +
  TRAIN_BULBS.map((x) => ` Q${x},8.6 ${x + TRAIN_BULB_STEP / 2},6.2`).join("");
const TRAIN_ROOF_SNOW =
  "M2.6,5.3 C6,2.8 12,2.4 18,3.2 C25,4 30,2.2 38,2.6 C46,3 50,4 58,3.2 " +
  "C66,2.4 72,2.6 80,3.4 C88,4.2 94,2.4 102,2.8 C110,3.2 116,4 124,3.2 " +
  "C132,2.4 140,2.8 147.4,5 L147.4,5.6 C140,5.9 136,5.4 130,5.9 " +
  "C129.4,6.9 127.8,6.9 127.4,5.9 C110,5.4 96,6.1 84,5.7 C83.5,6.8 81.6,6.8 81.2,5.7 " +
  "C66,5.3 50,6 36,5.6 C35.5,6.6 33.8,6.6 33.4,5.6 C22,5.4 10,6 2.6,5.6 Z";
const WREATH = { x: 137.25, y: 19.6 };
const WREATH_BERRIES = [20, 80, 140, 200, 260, 320].map((deg) => {
  const rad = (deg * Math.PI) / 180;
  return { x: WREATH.x + 2 * Math.cos(rad), y: WREATH.y + 2 * Math.sin(rad) };
});

const TrainPane = ({ x, y, width, height, fill = TRAIN.pane }) => (
  <rect x={x} y={y} width={width} height={height} rx="0.35" fill={fill} />
);

const TrainWindowFrame = ({ x }) => (
  <rect x={x} y="9" width="35" height="10.6" rx="0.6" fill={TRAIN.frame} />
);

export const ChristmasTrain = () => (
  <div
    data-testid="christmas-train"
    aria-hidden="true"
    className="christmas-train-track"
  >
    <div className="christmas-train-run">
      <svg className="christmas-train" viewBox="0 0 150 29">
        {/* Body: a lacquered wooden block on a slim underframe, no wheels */}
        <rect x="2" y="5" width="146" height="21" rx="1.4" fill={TRAIN.body} />
        <rect x="3" y="5" width="144" height="1.1" rx="0.5" fill={TRAIN.highlight} />
        <rect x="3" y="24.9" width="144" height="1.1" rx="0.5" fill={TRAIN.shade} />
        <rect x="12" y="26" width="126" height="2.4" rx="0.8" fill="#1f1f1f" />
        <rect x="12" y="26" width="126" height="0.6" fill="#3a3a3a" />

        {/* End windows */}
        {[4.5, 141.5].map((x) => (
          <g key={x}>
            <rect
              x={x}
              y="9"
              width="4"
              height="13"
              rx="0.5"
              fill="none"
              stroke={TRAIN.frame}
              strokeWidth="0.6"
            />
            <TrainPane x={x + 0.9} y={10} width={2.2} height={4.4} fill={TRAIN.frame} />
          </g>
        ))}

        {/* Double doors */}
        {TRAIN_DOORS.map((x) => (
          <g key={x}>
            <rect
              x={x}
              y="8.5"
              width="13"
              height="16.4"
              rx="0.4"
              fill={TRAIN.body}
              stroke={TRAIN.frame}
              strokeWidth="0.6"
            />
            <line
              x1={x + 6.5}
              y1="8.5"
              x2={x + 6.5}
              y2="24.9"
              stroke={TRAIN.frame}
              strokeWidth="0.5"
            />
            {[x + 1.2, x + 7.6].map((leaf) => (
              <g key={leaf}>
                <rect x={leaf} y="9.8" width="4.2" height="6.2" rx="0.6" fill={TRAIN.frame} />
                <TrainPane x={leaf + 0.6} y={10.4} width={3} height={5} />
              </g>
            ))}
          </g>
        ))}

        {/* Left window group with the destination sign */}
        <TrainWindowFrame x={31} />
        <TrainPane x={31.8} y={9.8} width={9.6} height={9} />
        <TrainPane x={55.6} y={9.8} width={9.6} height={9} />
        <rect x="42.4" y="9.8" width="12.2" height="4.2" rx="0.4" fill="#120d08" />
        <text
          x="48.5"
          y="13.1"
          textAnchor="middle"
          fontFamily="Menlo, Consolas, monospace"
          fontWeight="700"
          fontSize="3.3"
          fill="#ffb020"
        >
          U8
        </text>
        <TrainPane x={42.4} y={14.8} width={12.2} height={4} />

        {/* Right window group */}
        <TrainWindowFrame x={83.5} />
        {TRAIN_RIGHT_PANES.map((x) => (
          <TrainPane key={x} x={x} y={9.8} width={7.8} height={9} />
        ))}

        {/* U signs at both ends */}
        {TRAIN_U_SIGNS.map((x) => (
          <g key={x}>
            <rect x={x} y="9.5" width="4.5" height="4.5" rx="0.6" fill="#115d91" />
            <path
              d={`M${x + 1.2},10.5 V12.1 C${x + 1.2},12.95 ${x + 1.7},13.25 ${x + 2.25},13.25 C${x + 2.8},13.25 ${x + 3.3},12.95 ${x + 3.3},12.1 V10.5`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="0.65"
            />
          </g>
        ))}

        {/* Wreath with a red bow at the front */}
        <circle
          cx={WREATH.x}
          cy={WREATH.y}
          r="2"
          fill="none"
          stroke="#2f7d32"
          strokeWidth="1.3"
        />
        {WREATH_BERRIES.map((berry) => (
          <circle key={berry.x} cx={berry.x} cy={berry.y} r="0.38" fill="#e23b3b" />
        ))}
        <path
          fill="#d42a2a"
          d={`M${WREATH.x},21.5 L136.15,22.5 L136.55,21.3 Z M${WREATH.x},21.5 L138.35,22.5 L137.95,21.3 Z`}
        />
        <circle cx={WREATH.x} cy="21.5" r="0.5" fill="#d42a2a" />

        {/* Headlight at the front, tail light at the back */}
        <circle cx="146.3" cy="23" r="2.6" fill="#fff4c2" opacity="0.3" />
        <circle cx="146.3" cy="23" r="0.9" fill="#fff8dc" />
        <circle cx="3.7" cy="23" r="1.8" fill="#ff4d4d" opacity="0.3" />
        <circle cx="3.7" cy="23" r="0.7" fill="#ff5a5a" />

        {/* Snow on the roof */}
        <path d={TRAIN_ROOF_SNOW} fill="#b9c4ce" transform="translate(0 0.6)" />
        <path d={TRAIN_ROOF_SNOW} fill="#ffffff" />

        {/* Fairy lights along the roof edge */}
        <path d={TRAIN_GARLAND_PATH} fill="none" stroke="#2e6b34" strokeWidth="0.45" />
        {TRAIN_BULBS.map((x, i) => {
          const color = TRAIN_LIGHT_COLORS[i % TRAIN_LIGHT_COLORS.length];
          return (
            <g key={x}>
              <circle cx={x} cy="7.9" r="1.9" fill={color} opacity="0.28" />
              <circle cx={x} cy="7.9" r="0.85" fill={color} />
            </g>
          );
        })}
      </svg>
    </div>
  </div>
);
