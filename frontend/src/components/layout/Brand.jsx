import { Link } from "react-router-dom";

export default function Brand({
  to = "/",
  className = "",
  children = "CineWave",
  logoSrc = "/cinewave-logo.svg",
  logoClassName = "h-8 w-8",
}) {
  return (
    <Link
      to={to}
      className={`inline-flex shrink-0 items-center gap-2 ${className}`}
    >
      <img
        src={logoSrc}
        alt=""
        aria-hidden="true"
        className={`${logoClassName} object-contain`}
      />
      <span>{children}</span>
    </Link>
  );
}
