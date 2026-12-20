import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "../layout/Brand";

export default function WatchPageLayout({
  backTo,
  backLabel,
  player,
  sidebar,
  details,
}) {
  return (
    <div className="min-h-screen bg-[#101113] text-white">
      <nav className="border-b border-white/10 bg-[#111214]">
        <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-8 px-4 sm:px-6">
          <Brand
            to="/dashboard"
            className="font-bold tracking-tight text-white"
          />
          <div className="flex items-center gap-5 text-sm text-gray-400">
            <Link to="/movies" className="transition hover:text-white">
              Movies
            </Link>
            <Link to="/series" className="transition hover:text-white">
              Series
            </Link>
          </div>
          <Link
            to="/profile"
            className="ml-auto text-sm text-gray-300 transition hover:text-white"
          >
            Profile
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-[1500px] px-4 pb-12 pt-5 sm:px-6">
        <Link
          to={backTo}
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-300 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          {backLabel}
        </Link>

        <div className="grid overflow-hidden rounded-lg border border-white/10 bg-[#1a1b1f] lg:grid-cols-[minmax(0,1fr)_290px]">
          <section className="min-w-0 bg-black">{player}</section>
          <aside className="min-h-72 border-t border-white/10 bg-[#25262b] lg:border-l lg:border-t-0">
            {sidebar}
          </aside>
        </div>

        {details && <div className="mt-7">{details}</div>}
      </main>
    </div>
  );
}
