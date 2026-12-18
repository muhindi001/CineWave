import { Link } from "react-router-dom";

export default function AuthLayout({ children, title, subtitle }) {
    return (
        <div className="min-h-screen bg-[#08080D] text-white flex flex-col">
            <header className="px-6 py-5">
                <Link
                    to="/"
                    className="text-3xl font-bold text-red-600"
                >
                    CineWave
                </Link>
            </header>

            <main className="flex flex-1 items-center justify-center px-4 py-10">
                <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#14141C] p-8 shadow-xl">
                    <h1 className="text-3xl font-bold">{title}</h1>

                    <p className="mt-2 mb-7 text-sm text-gray-400">
                        {subtitle}
                    </p>

                    {children}
                </div>
            </main>

            <footer className="py-5 text-center text-sm text-gray-500">
                © {new Date().getFullYear()} CineWave. All rights reserved.
            </footer>
        </div>
    );
}