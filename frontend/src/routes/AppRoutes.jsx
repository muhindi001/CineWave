import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "../components/auth/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import LandingPage from "../components/layout/landpage/LandingPage";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import MoviesPage from "../pages/movies/MoviesPage";
import MovieDetailPage from "../pages/movies/MovieDetailPage";
import SeasonsPage from "../pages/series/SeasonsPage";
import EpisodeDetailPage from "../pages/series/EpisodeDetailPage";
import SeriesPage from "../pages/series/SeriesPage";
import SeriesDetailPage from "../pages/series/SeriesDetailPage";
import SeasonEpisodesPage from "../pages/series/SeasonEpisodesPage";
import MovieWatchPage from "../pages/streaming/MovieWatchPage";
import EpisodeWatchPage from "../pages/streaming/EpisodeWatchPage";
import ProfilePage from "../pages/profile/ProfilePage";
import EditProfilePage from "../pages/profile/EditProfilePage";
import FavoritesPage from "../pages/profile/FavoritesPage";
import RecommendationsPage from "../pages/profile/RecommendationsPage";
import Dashboard from "../components/dashboard/dashboard";
import MovieManagementPage from "../pages/movies/MovieManagementPage";
import SeriesManagementPage from "../pages/series/SeriesManagementPage";


function HomeRoute() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-[#08080D] flex items-center justify-center text-white">
                <p>Checking authentication...</p>
            </div>
        );
    }

    return isAuthenticated
        ? <Navigate to="/dashboard" replace />
        : <LandingPage />;
}

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<HomeRoute />} />
            <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard/movies" element={<MovieManagementPage />} />
                <Route path="/dashboard/series" element={<SeriesManagementPage />} />
                <Route path="/movies" element={<MoviesPage />} />
                <Route path="/movies/:id" element={<MovieDetailPage />} />
                <Route path="/series" element={<SeriesPage />} />
                <Route path="/series/:id" element={<SeriesDetailPage />} />
                <Route path="/series/:id/seasons" element={<SeasonsPage />} />
                <Route path="/series/seasons/:id" element={<SeasonEpisodesPage />} />
                <Route path="/series/episodes/:id" element={<EpisodeDetailPage />} />
                <Route path="/watch/movie/:id" element={<MovieWatchPage />} />
                <Route path="/watch/episode/:id" element={<EpisodeWatchPage />} />
                <Route path="/watch/:id" element={<MovieWatchPage />}/>
               <Route path="/watch/episode/:id" element={<EpisodeWatchPage />}/>
               <Route path="/profile" element={<ProfilePage />}/>
                <Route path="/profile/edit" element={<EditProfilePage />}/>
                <Route path="/profile/favorites" element={<FavoritesPage />}/>
               <Route path="/profile/recommendations" element={<RecommendationsPage />}/>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
