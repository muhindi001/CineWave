import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import personalizationService from "../../services/personalizationService";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    personalizationService
      .getProfile()
      .then((response) => setProfile(response.data))
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="p-6 text-white">Loading profile...</p>;
  }

  if (!profile) {
    return <p className="p-6 text-red-400">Unable to load profile.</p>;
  }

  return (
    <main className="mx-auto max-w-4xl p-6 text-white">
      <div className="rounded-xl bg-gray-900 p-6">
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt="Profile"
            className="h-28 w-28 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-gray-700 text-3xl">
            {profile.username?.charAt(0).toUpperCase()}
          </div>
        )}

        <h1 className="mt-4 text-2xl font-bold">
          {profile.display_name || profile.username}
        </h1>

        <p className="mt-1 text-gray-400">{profile.email}</p>

        <p className="mt-4 text-gray-300">
          {profile.bio || "No biography added yet."}
        </p>

        <Link
          to="/profile/edit"
          className="mt-5 inline-block rounded-lg bg-red-600 px-5 py-2"
        >
          Edit Profile
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <Link
          to="/profile/favorites"
          className="rounded-lg bg-gray-900 p-5"
        >
          My Favorites
        </Link>

        <Link
          to="/profile/recommendations"
          className="rounded-lg bg-gray-900 p-5"
        >
          Recommendations
        </Link>
      </div>
    </main>
  );
}