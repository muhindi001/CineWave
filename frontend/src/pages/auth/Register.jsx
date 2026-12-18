import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import AuthLayout from "../../components/auth/AuthLayout";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
    const navigate = useNavigate();
    const location = useLocation();
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: location.state?.email || "",
        password: "",
        password_confirm: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (formData.password !== formData.password_confirm) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await register(formData);
            setSuccess("Your account has been created. You can now sign in.");

            setTimeout(() => {
                navigate("/login");
            }, 1200);
        } catch (err) {
            const data = err.response?.data;

            if (data && typeof data === "object") {
                const firstError = Object.values(data).flat()[0];
                setError(firstError || "Registration failed.");
            } else {
                setError("Registration failed. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Create account"
            subtitle="Join CineWave and discover your next favourite movie."
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">
                        {success}
                    </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-2 block text-sm text-gray-300">
                            First name
                        </label>
                        <input
                            type="text"
                            name="first_name"
                            value={formData.first_name}
                            onChange={handleChange}
                            required
                            autoComplete="given-name"
                            className="w-full rounded-lg border border-white/10 bg-[#08080D] px-3 py-3 outline-none focus:border-red-600"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-gray-300">
                            Last name
                        </label>
                        <input
                            type="text"
                            name="last_name"
                            value={formData.last_name}
                            onChange={handleChange}
                            required
                            autoComplete="family-name"
                            className="w-full rounded-lg border border-white/10 bg-[#08080D] px-3 py-3 outline-none focus:border-red-600"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm text-gray-300">
                        Email address
                    </label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                        autoComplete="email"
                        className="w-full rounded-lg border border-white/10 bg-[#08080D] px-4 py-3 outline-none focus:border-red-600"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm text-gray-300">
                        Password
                    </label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        minLength={8}
                        required
                        autoComplete="new-password"
                        className="w-full rounded-lg border border-white/10 bg-[#08080D] px-4 py-3 outline-none focus:border-red-600"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm text-gray-300">
                        Confirm password
                    </label>
                    <input
                        type="password"
                        name="password_confirm"
                        value={formData.password_confirm}
                        onChange={handleChange}
                        minLength={8}
                        required
                        autoComplete="new-password"
                        className="w-full rounded-lg border border-white/10 bg-[#08080D] px-4 py-3 outline-none focus:border-red-600"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-red-600 py-3 font-semibold hover:bg-red-700 disabled:opacity-60"
                >
                    {loading ? "Creating account..." : "Create Account"}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-400">
                Already have an account?{" "}
                <Link to="/login" className="text-red-500 hover:text-red-400">
                    Sign in
                </Link>
            </p>
        </AuthLayout>
    );
}