import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/auth.api";
import { useAuth } from "../context/AuthContext";
import { message, toast } from "../api/axios";
export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" }),
    [busy, setBusy] = useState(false),
    nav = useNavigate(),
    { save } = useAuth();
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await login(form);
      save(r.data.data);
      nav("/");
    } catch (e) {
      toast.error(message(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="max-w-md mx-auto p-6 pt-20">
      <form onSubmit={submit} className="card p-6 space-y-4">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <input
          required
          type="email"
          placeholder="Email"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          required
          minLength="8"
          type="password"
          placeholder="Password"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button disabled={busy} className="btn w-full">
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p className="muted text-sm">
          New here?{" "}
          <Link className="text-emerald-300" to="/register">
            Create an account
          </Link>
        </p>
      </form>
    </main>
  );
}
