import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/authApi";
import Button from "../components/common/Button";
import Input from "../components/common/Input";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = form.email.trim().toLowerCase();
    if (!normalizedEmail.endsWith("@gmail.com")) {
      setError("Email must finish with @gmail.com.");
      return;
    }

    setSubmitting(true);

    try {
      await register({ ...form, email: normalizedEmail });
      navigate("/");
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        setError(detail[0]?.msg || "Registration failed.");
      } else {
        setError(detail || "Registration failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0d0a24] via-[#120e33] to-[#0b091e] p-4">
      <div className="w-full max-w-md rounded-3xl border border-indigo-400/20 bg-[#18143a]/95 p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Towers of Hanoi
          </p>
          <h1 className="mt-1.5 text-2xl font-bold text-white">
            Create an account
          </h1>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username"
            name="username"
            placeholder="Choose a username"
            minLength={3}
            maxLength={50}
            value={form.username}
            onChange={handleChange}
            required
          />

          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="you@gmail.com"
            value={form.email}
            onChange={handleChange}
            required
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="At least 8 characters"
            minLength={8}
            maxLength={128}
            value={form.password}
            onChange={handleChange}
            required
          />

          <Button
            type="submit"
            disabled={submitting}
            className="w-full mt-2"
          >
            {submitting ? "Creating account..." : "Register"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-indigo-200/75">
          Already have an account?{" "}
          <Link
            to="/"
            className="font-semibold text-amber-400 hover:text-amber-300 hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
