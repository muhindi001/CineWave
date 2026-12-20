import { Link } from "react-router-dom";

export default function Brand({
  to = "/",
  className = "",
  children = "CineWave",
}) {
  return (
    <Link
      to={to}
      className={`inline-flex shrink-0 items-center gap-2 ${className}`}
    >
      <img
        src="/cinewave-logo.svg"
        alt=""
        aria-hidden="true"
        className="h-8 w-8 object-contain"
      />
      <span>{children}</span>
    </Link>
  );
}
