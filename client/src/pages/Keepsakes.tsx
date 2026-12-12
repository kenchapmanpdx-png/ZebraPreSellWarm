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
      <path
        pathLength="1"
        d="M-12 460L-12 239C-12 92 103-14 255-14C339-14 397 8 459 64C422 30 428 6 445 9C453 10 459 17 462 25C468 0 495-14 499 3C505 26 453 57 459 64C505 113 532 168 532 239L532 358"
      />
      <path
        className="rt-heart-ink"
        pathLength="1"
        d="M458 63C411 12 441-9 460 26M463 24C480-14 508-11 500 11C495 26 479 39 469 49"
      />
    </svg>
  );
}

export function Savannah() {
  return (
    <div className="rt-illustration" aria-hidden="true">
      <div className="rt-sunset" />
      <svg className="rt-birds" viewBox="0 0 200 96" fill="currentColor" aria-hidden="true">
        <path d="M5 32Q24 22 40 36Q49 17 70 17Q52 22 41 43Q21 28 5 32M87 65Q103 60 111 71Q121 55 133 59Q122 61 111 77Q99 65 87 65M128 23Q139 20 144 29Q158 21 167 26Q156 24 144 34Q138 26 128 23" />
      </svg>
      <img loading="lazy" width="2172" height="724" alt="" src="/ritual/veld.webp" />
    </div>
  );
}
