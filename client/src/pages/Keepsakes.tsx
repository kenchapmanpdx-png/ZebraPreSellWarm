const outline =
  'M-12 460L-12 239C-12 92 103-14 255-14C339-14 397 8 459 64C422 30 428 6 445 9C453 10 459 17 462 25C468 0 495-14 499 3C505 26 453 57 459 64C505 113 532 168 532 239L532 358';
export function Heartline() {
  return (
    <svg
      className="rt-heartline"
      aria-hidden="true"
      viewBox="0 0 520 500"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
    >
      <path pathLength="1" d={outline} />
      <clipPath id="ava-loop">
        <polygon points="428,-15 510,-15 510,64 459,64 451,55 432,30" />
      </clipPath>
      <path stroke="#d12139" clipPath="url(#ava-loop)" pathLength="1" d={outline} />
      <path
        className="rt-heart-ink"
        stroke="#d12139"
        pathLength="1"
        d="M458 63C411 12 441-9 460 26M463 24C480-14 508-11 500 11C495 26 479 39 469 49"
      />
    </svg>
  );
}

// Copperplate study of the grapevine. Draw the stems first and let the
// individual leaves turn into the light as the questions enter the page.
export function Vine() {
  return (
    <svg
      className="rt-vine"
      viewBox="0 0 440 235"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <defs>
        <g id="vine-leaf">
          <path
            fill="#f5eddd"
            d="M0 0 Q-13 24 -28 25L-24 20L-39 23L-36 18L-57 13L-44 6L-48 3L-31 -2Q-43 -3 -53 -14L-48 -14L-61 -24L-55 -24L-67 -42L-43 -40L-45 -46Q-24 -41 -17 -27L-24 -50L-18 -48L-22 -64L-15 -60L-3 -88L6 -68L11 -74L14 -51L19 -55L15 -24Q24 -40 44 -45L43 -39L68 -46L57 -25L62 -26L45 -12L48 -9L28 -3L48 -1L45 4L58 8L43 16L47 20L28 19L31 24Q8 20 0 0Z"
          />
          <path d="M0 0L-3 -81 M-2 -55L-13 -66M-2 -48L9 -62M-1 -38L-16 -52M-1 -32L12 -48 M-1 -21L-12 -34M0 -13L12 -30M0 0Q-36 -19 -60 -38M-45 -26L-42 -37M-33 -19L-51 -19M-27 -16L-33 -31M-17 -9L-35 -9M0 0Q32 -16 62 -41M24 -13L36 -36M32 -19L48 -20M39 -24L46 -34M0 0Q-24 12 -49 12M-26 8L-34 17M-14 6L-36 4M0 0Q24 10 49 9M13 5L27 15M24 7L38 3" />
          <path
            strokeWidth=".5"
            d="M-5 -7L-11 -23M-9 -9L-14 -20M-5 -17L-20 -44M-5 -27L-18 -48M-10 -12L-25 -32M5 -8L13 -26M11 -11L22 -27M15 -14L30 -34M22 0L40 -13M11 1L23 0M-17 0L-29 -6M1 -42L11 -56M2 -52L8 -62M-31 -23L-36 -36M-24 -25L-40 -37M-32 16L-42 15M-23 15L-19 10M15 11L20 16M-5 6L-11 15M9 5L18 15"
          />
        </g>
        <g id="vine-berry" fill="#f6ebd7">
          <ellipse rx="13.6" ry="14.6" />
          <path
            strokeWidth=".8"
            d="M-11 1Q-9 9 -2 10M-10 6Q-2 17 9 8M-9 -6Q-6 -11 1 -11M-9 1L-7 6M-6 4L-3 8M-2 6L1 9M2 6L4 8M5 5L7 6M7 3L9 4M9 0L11 1"
          />
        </g>
      </defs>
      <g className="rt-vine-stem">
        <path
          pathLength="1"
          strokeWidth="2"
          d="M16 197C45 150 94 117 157 110C217 104 254 55 320 77C336 83 351 97 397 83M95 126Q119 120 143 158M188 103Q208 97 230 118M237 81Q262 72 308 145M118 116Q103 93 74 87"
        />
        <path
          pathLength="1"
          d="M24 193Q80 118 161 113Q204 106 236 86M129 111C140 92 123 67 147 56C175 42 183 73 162 75C147 77 146 59 157 60C163 60 162 67 158 66M287 76C330 64 304 24 354 28C386 32 381 56 366 55C348 54 351 38 362 39C370 40 365 47 362 44M329 82C345 95 342 126 370 124C403 122 391 100 381 105C371 110 384 117 384 110"
        />
      </g>
      <g className="rt-leaves">
        <use href="#vine-leaf" transform="translate(84,88) rotate(-38) scale(.75)" />
        <use href="#vine-leaf" transform="translate(145,155) rotate(145) scale(.83)" />
        <use href="#vine-leaf" transform="translate(224,89) rotate(-15) scale(.93)" />
        <use href="#vine-leaf" transform="translate(304,142) rotate(120) scale(.85)" />
        <use href="#vine-leaf" transform="translate(384,86) rotate(47) scale(.58)" />
      </g>
      <g className="rt-grapes">
        {[
          [214, 128],
          [238, 124],
          [258, 134],
          [266, 157],
          [218, 151],
          [243, 150],
          [227, 171],
          [250, 181],
          [236, 201],
          [205, 138],
          [228, 132],
          [252, 147],
          [217, 157],
          [239, 164],
          [228, 185],
        ].map(([x, y]) => (
          <use key={x + '-' + y} href="#vine-berry" transform={'translate(' + x + ' ' + y + ')'} />
        ))}
      </g>
    </svg>
  );
}
