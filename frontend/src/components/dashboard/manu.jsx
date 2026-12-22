import { NavLink, useNavigate } from "react-router-dom";
import {
  Clapperboard,
  Clock3,
  Compass,
  Film,
  Flame,
  FolderHeart,
  House,
  LogOut,
  Trophy,
  Tv,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Brand from "../layout/Brand";

const mainItems = [
  { label: "Home", to: "/dashboard", icon: House, end: true },
  {
    label: "Movie",
    to: "/movies",
    adminTo: "/dashboard/movies",
    icon: Film,
  },
  {
    label: "TV Series",
    to: "/series",
    adminTo: "/dashboard/series",
    icon: Tv,
  },
];

export default function DashboardMenu({
  genres = [],
  onGenreSelect,
  onSectionSelect,
  onNavigate,
  compact = false,
  hideBrand = false,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isMovieAdmin =
    user?.role === "admin" || user?.is_staff || user?.is_superuser;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const scrollTo = (id) => {
    const section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior: "smooth" });
    else onSectionSelect?.(id);
    onNavigate?.();
  };

  return (
    <aside className="flex h-full w-[190px] shrink-0 flex-col overflow-y-auto border-r border-white/[0.07] bg-[#0b0c0f] px-3 py-4">
      {!hideBrand && (
        <Brand
          to="/dashboard"
          className="mb-7 px-2 text-lg font-black tracking-tight text-white"
          logoSrc="/cinewave-logo.svg"
          logoClassName="h-10 w-10"
        >
          MovieBox
        </Brand>
      )}

      <nav className="space-y-1" aria-label="Dashboard navigation">
        {mainItems.map(({ label, to, adminTo, icon: Icon, end }) => (
          <NavLink
            key={label}
            to={isMovieAdmin && adminTo ? adminTo : to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${
                isActive
                  ? "bg-white/[0.12] font-semibold text-cyan-300"
                  : "text-gray-400 hover:bg-white/[0.06] hover:text-white"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}

        {!compact &&
          genres.slice(0, 4).map((genre, index) => {
            const Icon = [Clapperboard, Flame, Compass, Tv][index];
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => {
                  onGenreSelect?.(genre);
                  onNavigate?.();
                }}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                <Icon size={17} />
                <span className="truncate">{genre.name}</span>
              </button>
            );
          })}
      </nav>

      {!compact && <div className="my-4 border-t border-white/[0.08]" />}

      {!compact && <nav className="space-y-1" aria-label="More dashboard sections">
        <button
          type="button"
          onClick={() => scrollTo("watch-history")}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          <Clock3 size={17} />
          Watch history
        </button>
        <button
          type="button"
          onClick={() => scrollTo("recently-updated")}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          <Clock3 size={17} />
          Recently updated
        </button>
        <button
          type="button"
          onClick={() => scrollTo("trending-movies")}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          <Trophy size={17} />
          Ranking
        </button>
        <button
          type="button"
          onClick={() => scrollTo("popular-categories")}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          <FolderHeart size={17} />
          Featured collections
        </button>
      </nav>}

      <div className="mt-auto border-t border-white/[0.08] pt-4">
        {user && (
          <div className="mb-3 flex items-center gap-2 px-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-xs font-bold text-cyan-200">
              {(user.first_name || user.username || "U").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-gray-200">
                {user.first_name || user.username || "CineWave User"}
              </p>
              <p className="truncate text-[11px] text-gray-500">
                {user.role === "admin" ? "Administrator" : user.email}
              </p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          <LogOut size={17} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
