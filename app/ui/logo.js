// The CampusGuard mark as vector strokes, so it can draw itself
export default function Logo({ className = '' }) {
  return (
    <svg className={`logo ${className}`} viewBox="385 298 254 326" aria-hidden="true">
      <path pathLength="1" d="M397 359 511 311 627 359 512 408Z" />
      <path pathLength="1" d="M448 386V434M575 385V448L508 518 481 491 464 509 508 555 608 458V496C608 551 570 590 512 613 455 590 415 551 415 497V442L450 431C478 431 497 444 512 458 527 443 546 431 574 431" />
      <path pathLength="1" d="M511 360 601 387V410" />
      <path className="tassel" d="M598 405h8l6 23h-19Z" />
    </svg>
  );
}
