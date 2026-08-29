import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { extractFieldErrors, firstApiMessage } from "../utils/apiErrors.js";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", bio: "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  async function submit(event) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    try {
      await register(form);
      navigate("/chat");
    } catch (err) {
      const fe = extractFieldErrors(err);
      setFieldErrors(fe);

      const status = err.response?.status;
      const apiMsg = firstApiMessage(err);

      if (Object.keys(fe).length > 0) {
        setError("");
      } else if (status === 409) {
        setError("An account with this email or username already exists.");
      } else {
        setError(apiMsg || "Registration failed");
      }
    }
  }

  function fieldClass(name) {
    return fieldErrors[name] ? "field ring-2 ring-red-300" : "field";
  }

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="brand-lockup">
          <span className="brand-icon">
            <ShieldCheck size={22} />
          </span>
          <span>SentinelChat</span>
        </div>
        <h1>Create your account</h1>
        <p className="auth-tagline">Messaging with built-in link and file protection.</p>
        <form className="grid gap-4" onSubmit={submit} noValidate>
          <div className="grid gap-1">
            <label className="text-sm font-semibold text-slate-700" htmlFor="register-username">
              Username
            </label>
            <input
              id="register-username"
              autoComplete="username"
              aria-invalid={fieldErrors.username ? "true" : "false"}
              className={fieldClass("username")}
              placeholder="3–32 characters"
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
            />
            {fieldErrors.username ? (
              <p className="text-xs font-medium text-red-600" role="alert">
                {fieldErrors.username}
              </p>
            ) : null}
          </div>

          <div className="grid gap-1">
            <label className="text-sm font-semibold text-slate-700" htmlFor="register-email">
              Email
            </label>
            <input
              id="register-email"
              autoComplete="email"
              className={fieldClass("email")}
              placeholder="you@example.com"
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
            {fieldErrors.email ? <p className="text-xs font-medium text-red-600">{fieldErrors.email}</p> : null}
          </div>

          <div className="grid gap-1">
            <label className="text-sm font-semibold text-slate-700" htmlFor="register-password">
              Password
            </label>
            <input
              id="register-password"
              autoComplete="new-password"
              className={fieldClass("password")}
              placeholder="At least 8 characters"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
            {fieldErrors.password ? <p className="text-xs font-medium text-red-600">{fieldErrors.password}</p> : null}
          </div>

          <div className="grid gap-1">
            <label className="text-sm font-semibold text-slate-700" htmlFor="register-bio">
              Bio <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <textarea
              id="register-bio"
              className={`${fieldClass("bio")} min-h-20`}
              placeholder="A short intro"
              value={form.bio}
              onChange={(event) => setForm({ ...form, bio: event.target.value })}
            />
          </div>

          {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}

          <button className="primary-button" type="submit">
            Create account
          </button>
        </form>
        <p className="text-sm text-slate-500">
          Already have an account?{" "}
          <Link className="link-accent" to="/login">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
