import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="bg-[#08080D] px-5 py-8 text-xs text-gray-400 sm:px-8">
            <div className="mx-auto flex max-w-6xl flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p>© {new Date().getFullYear()} CineWave. All rights reserved.</p>
                <nav className="flex gap-5">
                    <Link to="/login" className="hover:text-white">
                        Sign In
                    </Link>
                    <Link to="/register" className="hover:text-white">
                        Create account
                    </Link>
                </nav>
            </div>
        </footer>
    );
}