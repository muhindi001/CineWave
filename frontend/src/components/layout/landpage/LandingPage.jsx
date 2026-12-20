import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MovieCard from "../../movies/MovieCard";
import { useAuth } from "../../../context/AuthContext";
import catalogueService from "../../../services/catalogueService";
import Footer from "../Footer";
import Brand from "../Brand";

const posterTiles = [
    { title: "AFTERLIGHT", art: "linear-gradient(145deg, #253c68, #a55f57 58%, #e2a35a)" },
    { title: "WILD COUNTRY", art: "linear-gradient(145deg, #102d26, #50744b 56%, #d2a65e)" },
    { title: "THE DEEP", art: "linear-gradient(145deg, #071b38, #126274 60%, #57b2b5)" },
    { title: "NIGHT SHIFT", art: "linear-gradient(145deg, #261526, #93494a 56%, #e5a56b)" },
    { title: "LAST SIGNAL", art: "linear-gradient(145deg, #1a1b29, #55566a 56%, #d2b988)" },
    { title: "GOLDEN HOUR", art: "linear-gradient(145deg, #582d20, #bd6842 54%, #f0c271)" },
    { title: "ORBITAL", art: "linear-gradient(145deg, #101c42, #5c4d91 55%, #c07cb0)" },
    { title: "BLUE MILE", art: "linear-gradient(145deg, #172c41, #4a7891 58%, #d4b481)" },
    { title: "HOLLOW CITY", art: "linear-gradient(145deg, #181b24, #59605b 54%, #a98d65)" },
    { title: "EMBER", art: "linear-gradient(145deg, #451d20, #b34a32 58%, #f0a04b)" },
    { title: "STILL WATER", art: "linear-gradient(145deg, #102b32, #377b78 56%, #b2c7a2)" },
    { title: "THE PASSAGE", art: "linear-gradient(145deg, #28243b, #68648b 54%, #d3a889)" },
];

export default function LandingPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [trendingMovies, setTrendingMovies] = useState([]);
    const [trendingLoading, setTrendingLoading] = useState(true);
    const [trendingError, setTrendingError] = useState("");

    useEffect(() => {
        let isActive = true;

        catalogueService.getMovies({ ordering: "-rating" })
            .then((data) => {
                if (!isActive) return;
                const movies = Array.isArray(data) ? data : data.results || [];
                setTrendingMovies(movies.slice(0, 6));
            })
            .catch(() => {
                if (isActive) {
                    setTrendingError("Trending titles are unavailable right now.");
                }
            })
            .finally(() => {
                if (isActive) setTrendingLoading(false);
            });

        return () => {
            isActive = false;
        };
    }, []);

    return (
        <main className="bg-[#08080D] text-white">
            <section className="relative flex min-h-screen flex-col overflow-hidden">
                <div
                    aria-hidden="true"
                    className="absolute inset-[-12%] grid rotate-[-7deg] scale-110 grid-cols-3 gap-3 opacity-60 sm:grid-cols-4 md:grid-cols-6"
                >
                    {posterTiles.map((poster) => (
                        <div
                            key={poster.title}
                            className="relative flex aspect-[3/4] items-end overflow-hidden rounded-md border border-white/10 p-3 shadow-2xl sm:p-5"
                            style={{ background: poster.art }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />
                            <span className="relative text-[10px] font-black tracking-[0.18em] text-white/90 sm:text-xs">
                                {poster.title}
                            </span>
                        </div>
                    ))}
                </div>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.38)_0%,rgba(0,0,0,0.74)_58%,rgba(0,0,0,0.9)_100%)]" />
                <svg
                    aria-hidden="true"
                    viewBox="0 0 1200 48"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 w-full"
                >
                    <defs>
                        <linearGradient id="landing-curve-gradient" x1="0" x2="1200">
                            <stop offset="0%" stopColor="#a21caf" />
                            <stop offset="50%" stopColor="#dc2626" />
                            <stop offset="100%" stopColor="#6d28d9" />
                        </linearGradient>
                        <linearGradient id="landing-curve-shadow-mask" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="black" />
                            <stop offset="35%" stopColor="white" stopOpacity="0.35" />
                            <stop offset="50%" stopColor="white" stopOpacity="0.85" />
                            <stop offset="65%" stopColor="white" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="black" />
                        </linearGradient>
                        <mask id="landing-curve-shadow-center">
                            <rect width="100%" height="100%" fill="url(#landing-curve-shadow-mask)" />
                        </mask>
                        <filter
                            id="landing-curve-glow"
                            x="-10%"
                            y="-100%"
                            width="120%"
                            height="300%"
                        >
                            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blurred-line" />
                            <feOffset in="blurred-line" dx="0" dy="8" result="downward-shadow" />
                            <feMerge>
                                <feMergeNode in="downward-shadow" />
                            </feMerge>
                        </filter>
                    </defs>
                    <path
                        d="M0 27 Q600 -13 1200 27"
                        fill="none"
                        stroke="url(#landing-curve-gradient)"
                        strokeWidth="8"
                        opacity="0.7"
                        filter="url(#landing-curve-glow)"
                        mask="url(#landing-curve-shadow-center)"
                    />
                    <path
                        d="M0 27 Q600 -13 1200 27"
                        fill="none"
                        stroke="url(#landing-curve-gradient)"
                        strokeWidth="2"
                    />
                </svg>
                <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 sm:px-10">
                    <Brand
                        to="/"
                        className="text-xl font-black tracking-tight text-red-600 sm:text-2xl"
                    >
                        CINEWAVE
                    </Brand>
                    <nav className="flex items-center gap-3">
                        <Link
                            to="/login"
                            className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-700"
                        >
                            Sign In
                        </Link>
                    </nav>
                </header>
                <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 pb-20 text-center">
                    <h1 className="max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl md:text-5xl">
                        Movies, series, and stories worth staying in for.
                    </h1>
                    <p className="mt-5 text-base font-semibold text-gray-100 sm:text-lg">
                        Your next favourite is waiting on CineWave.
                    </p>
                    {user ? (
                        <>
                            <p className="mt-4 text-gray-300">
                                Welcome{user.first_name ? `, ${user.first_name}` : ""}.
                            </p>
                            <Link
                                to="/movies"
                                className="mt-7 rounded-md bg-red-600 px-7 py-3 text-base font-bold hover:bg-red-700"
                            >
                                Explore movies
                            </Link>
                        </>
                    ) : (
                        <>
                            <p className="mt-8 text-xs sm:text-sm">
                                Ready to watch? Enter your email to create your account.
                            </p>
                            <form
                                className="mt-4 flex w-full max-w-xl flex-col gap-3 sm:flex-row"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    navigate("/register", { state: { email } });
                                }}
                            >
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="Email address"
                                    aria-label="Email address"
                                    required
                                    className="min-w-0 flex-1 rounded-md border border-white/30 bg-black/50 px-4 py-3 text-white outline-none placeholder:text-gray-300 focus:border-white"
                                />
                                <button
                                    type="submit"
                                    className="rounded-md bg-red-600 px-6 py-3 text-base font-bold hover:bg-red-700"
                                >
                                    Get started <span aria-hidden="true">›</span>
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </section>
            <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
                <div className="mb-7 flex items-end justify-between gap-4">
                    <div>
                        {/* <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
                            Curated for you
                        </p> */}
                        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                            Trending Now
                        </h2>
                    </div>
                    <Link
                        to={user ? "/movies" : "/login"}
                        className="hidden text-xs font-semibold text-gray-300 hover:text-white sm:inline"
                    >
                        Browse all
                    </Link>
                </div>
                {trendingLoading ? (
                    <p className="py-12 text-center text-gray-400">
                        Loading trending movies...
                    </p>
                ) : trendingError ? (
                    <p role="status" className="py-12 text-center text-red-300">
                        {trendingError}
                    </p>
                ) : trendingMovies.length ? (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                        {trendingMovies.map((movie) => (
                            <MovieCard key={movie.id} movie={movie} />
                        ))}
                    </div>
                ) : (
                    <p className="py-12 text-center text-gray-400">
                        No trending movies are available yet.
                    </p>
                )}
            </section>
            <section className="border-y border-white/10 bg-white/[0.03]">
                <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
                    <h2 className="mb-8 text-center text-2xl font-bold sm:text-3xl">
                        Frequently Asked Questions
                    </h2>
                    <div className="space-y-3">
                        <details className="group rounded-lg bg-white/[0.07] p-5">
                            <summary className="cursor-pointer list-none text-base font-semibold">
                                What can I find on CineWave?
                                <span className="float-right text-xl text-red-500 transition group-open:rotate-45">+</span>
                            </summary>
                            <p className="mt-4 leading-relaxed text-gray-300">
                                Discover movies and TV series, browse details, and find something new to watch.
                            </p>
                        </details>
                        <details className="group rounded-lg bg-white/[0.07] p-5">
                            <summary className="cursor-pointer list-none text-base font-semibold">
                                How do I create an account?
                                <span className="float-right text-xl text-red-500 transition group-open:rotate-45">+</span>
                            </summary>
                            <p className="mt-4 leading-relaxed text-gray-300">
                                Enter your email above and choose Get started, or use the Create account option on the sign-in page.
                            </p>
                        </details>
                        <details className="group rounded-lg bg-white/[0.07] p-5">
                            <summary className="cursor-pointer list-none text-base font-semibold">
                                Do I need to sign in to browse?
                                <span className="float-right text-xl text-red-500 transition group-open:rotate-45">+</span>
                            </summary>
                            <p className="mt-4 leading-relaxed text-gray-300">
                                You can preview trending titles here. Sign in to browse the full movie and series catalogue.
                            </p>
                        </details>
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
}
