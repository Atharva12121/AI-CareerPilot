import { useState } from "react";
import PageShell from "../ui/PageShell";
import { useFlash } from "../ui/FlashMessageContext";

export default function AuthPage({ mode = "login", onSubmit, onSwitchMode, onCancel }) {
  const [formMode, setFormMode] = useState(mode);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { showFlash } = useFlash();
  const isLogin = formMode === "login";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await onSubmit(formData, formMode);
    } catch (err) {
      showFlash(err.message || "Authentication failed. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    const nextMode = isLogin ? "signup" : "login";
    setFormMode(nextMode);
    if (onSwitchMode) onSwitchMode(nextMode);
  };

  return (
    <PageShell>
      <section className="section-pad auth-page">
        <div className="auth-card glass-panel">
          <div className="auth-intro">
            <span className="eyebrow">Secure access</span>
            <h2>{isLogin ? "Welcome back" : "Create your account"}</h2>
            <p>{isLogin ? "Sign in to unlock Start, mock interviews, and your personalized career workspace." : "Register to start your preparation journey with AI guidance and backend sync."}</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {!isLogin ? (
              <label className="auth-field">
                <span>Name</span>
                <input name="name" value={formData.name} onChange={handleChange} placeholder="Your name" required />
              </label>
            ) : null}

            <label className="auth-field">
              <span>Email</span>
              <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Enter password" minLength={8} required />
            </label>

            <div className="auth-actions">
              <button className="primary-btn" type="submit" disabled={loading}>
                {loading ? (isLogin ? "Signing in..." : "Creating account...") : isLogin ? "Login" : "Sign up"}
              </button>
              {onCancel ? (
                <button className="secondary-btn" type="button" onClick={onCancel}>Cancel</button>
              ) : null}
            </div>
          </form>

          <div className="auth-switch-row">
            <span>{isLogin ? "New here?" : "Already registered?"}</span>
            <button type="button" className="text-link" onClick={toggleMode}>
              {isLogin ? "Create account" : "Login instead"}
            </button>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
