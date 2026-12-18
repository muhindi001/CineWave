import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import personalizationService from "../../services/personalizationService";

export default function EditProfilePage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    display_name: "",
    bio: "",
    preferred_languages: ["en"],
  });

  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    personalizationService.getProfile()
      .then(({ data }) => {
        setForm({
          display_name: data.display_name || "",
          bio: data.bio || "",
          preferred_languages: data.preferred_languages || [],
        });
      })
      .catch(() => setError("Could not load profile."))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const data = new FormData();

    data.append("display_name", form.display_name);
    data.append("bio", form.bio);

    data.append(
      "preferred_languages",
      JSON.stringify(form.preferred_languages)
    );

    if (avatar) {
      data.append("avatar", avatar);
    }

    try {
      await personalizationService.updateProfile(data);
      navigate("/profile");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-6 text-white">Loading...</p>;
  }

  return (
    <main className="mx-auto max-w-2xl p-6 text-white">
      <h1 className="mb-6 text-2xl font-bold">Edit Profile</h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl bg-gray-900 p-6"
      >
        <div>
          <label className="mb-2 block">Display Name</label>
          <input
            value={form.display_name}
            onChange={(e) =>
              setForm({ ...form, display_name: e.target.value })
            }
            className="w-full rounded bg-gray-800 p-3"
          />
        </div>

        <div>
          <label className="mb-2 block">Biography</label>
          <textarea
            value={form.bio}
            onChange={(e) =>
              setForm({ ...form, bio: e.target.value })
            }
            maxLength={500}
            rows={4}
            className="w-full rounded bg-gray-800 p-3"
          />
        </div>

        <div>
          <label className="mb-2 block">Profile Picture</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatar(e.target.files?.[0] || null)}
            className="w-full"
          />
        </div>

        <div>
          <label className="mb-2 block">Preferred Languages</label>

          <select
            multiple
            value={form.preferred_languages}
            onChange={(e) => {
              const values = Array.from(
                e.target.selectedOptions,
                (option) => option.value
              );

              setForm({
                ...form,
                preferred_languages: values,
              });
            }}
            className="w-full rounded bg-gray-800 p-3"
          >
            <option value="en">English</option>
            <option value="sw">Swahili</option>
            <option value="fr">French</option>
            <option value="es">Spanish</option>
            <option value="ar">Arabic</option>
          </select>
        </div>

        {error && (
          <p className="text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-red-600 px-6 py-3"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </main>
  );
}