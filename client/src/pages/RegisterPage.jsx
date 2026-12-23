import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth.api";
import { useAuth } from "../context/AuthContext";
import { message, toast } from "../api/axios";
export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" }),
    [busy, setBusy] = useState(false),
    nav = useNavigate(),
    { save } = useAuth();
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await register(form);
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
        <h1 className="text-2xl font-bold">Create your workspace</h1>
        {["name", "email", "password"].map((k) => (
          <input
            key={k}
            required
            minLength={k === "password" ? 8 : undefined}
            type={
              k === "password" ? "password" : k === "email" ? "email" : "text"
            }
            placeholder={k[0].toUpperCase() + k.slice(1)}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
          />
        ))}
        <button disabled={busy} className="btn w-full">
          {busy ? "Creating…" : "Create account"}
        </button>
        <p className="muted text-sm">
          Already registered?{" "}
          <Link className="text-emerald-300" to="/login">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
