import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { LockKeyhole, Mail } from "lucide-react";
import { toast } from "sonner";
import { useAdminAuth } from "../context/AdminAuthContext";

export default function AdminLogin() {
  const { login, isAdmin } = useAdminAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "admin@spaceandsiment.com", password: "SpaceSiment@123" });

  if (isAdmin) return <Navigate to="/admin" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(form);
      toast.success("Admin login successful");
      navigate("/admin");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F3F0] px-5 py-10" data-testid="admin-login-page">
      <main className="mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl items-center gap-10 lg:grid-cols-[1fr_460px]">
        <section className="hidden lg:block" data-testid="admin-login-brand-panel">
          <p className="text-xs uppercase tracking-[0.24em] text-[#8C857B]" data-testid="admin-login-eyebrow">Studio Backoffice</p>
          <h1 className="mt-5 max-w-2xl font-heading text-6xl font-light leading-tight text-[#2C2C2C]" data-testid="admin-login-title">A separate space to care for Spaces and Siment.</h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-[#5C5B57]" data-testid="admin-login-copy">Manage handcrafted objects, therapy dates, workshops, orders, and studio inventory with a calm dedicated admin panel.</p>
        </section>
        <form onSubmit={submit} className="border border-[#E5E4E0] bg-white p-7 shadow-[0_24px_70px_rgba(44,44,44,0.06)] sm:p-10" data-testid="admin-login-form">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="admin-login-form-eyebrow">Admin login</p>
          <h2 className="mt-3 font-heading text-4xl text-[#2C2C2C]" data-testid="admin-login-form-title">Sign in</h2>
          <label className="mt-8 block" data-testid="admin-login-email-label">
            <span className="mb-2 block text-sm text-[#5C5B57]">Email</span>
            <div className="flex items-center gap-3 border border-[#E5E4E0] px-4 py-3">
              <Mail size={17} strokeWidth={1.5} />
              <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full outline-none" data-testid="admin-login-email-input" />
            </div>
          </label>
          <label className="mt-5 block" data-testid="admin-login-password-label">
            <span className="mb-2 block text-sm text-[#5C5B57]">Password</span>
            <div className="flex items-center gap-3 border border-[#E5E4E0] px-4 py-3">
              <LockKeyhole size={17} strokeWidth={1.5} />
              <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full outline-none" data-testid="admin-login-password-input" />
            </div>
          </label>
          <button disabled={loading} className="mt-7 w-full bg-[#8C857B] px-6 py-4 text-sm text-white transition-colors hover:bg-[#70695F] disabled:opacity-60" data-testid="admin-login-submit-button">{loading ? "Signing in..." : "Enter admin panel"}</button>
          <p className="mt-5 text-xs leading-5 text-[#8A8984]" data-testid="admin-login-default-note">Default access: admin@spaceandsiment.com / SpaceSiment@123</p>
        </form>
      </main>
    </div>
  );
}