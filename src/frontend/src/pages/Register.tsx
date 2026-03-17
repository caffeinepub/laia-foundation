import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { UserRole } from "../backend";
import ParticleCanvas from "../components/ParticleCanvas";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function Register() {
  const { login, isLoggingIn, identity } = useInternetIdentity();
  const { actor } = useActor();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user" as "user" | "admin",
    standard: "8th",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity) {
      login();
      return;
    }
    if (!actor) return;
    setSaving(true);
    try {
      const role = form.role === "admin" ? UserRole.admin : UserRole.user;
      await actor.saveCallerUserProfile({
        name: form.name,
        email: form.email,
        role,
        standard: form.role === "user" ? form.standard : "",
        scores: { math: 0n, science: 0n, english: 0n, socialStudies: 0n },
      });
      toast.success("Account created successfully!");
      navigate(form.role === "admin" ? "/admin" : "/dashboard");
    } catch {
      toast.error("Registration failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const isStudent = form.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden py-8"
    >
      <div className="absolute inset-0 opacity-40">
        <ParticleCanvas showOrb={false} />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, oklch(0.78 0.2 195 / 0.08) 0%, transparent 70%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <div className="glass-card rounded-3xl p-8 shadow-glass">
          <div className="text-center mb-8">
            <Link to="/">
              <img
                src="/assets/generated/laia-logo-transparent.dim_200x80.png"
                alt="LAIA"
                className="h-10 w-auto mx-auto mb-4"
              />
            </Link>
            <h1 className="font-display font-bold text-3xl gradient-text mb-2">
              Join LAIA
            </h1>
            <p className="text-muted-foreground font-body text-sm">
              Create your account and start learning
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {(
              [
                {
                  id: "name",
                  label: "Full Name",
                  type: "text",
                  placeholder: "Arjun Sharma",
                  ocid: "register.name_input",
                  key: "name",
                },
                {
                  id: "email",
                  label: "Email Address",
                  type: "email",
                  placeholder: "arjun@example.com",
                  ocid: "register.email_input",
                  key: "email",
                },
              ] as const
            ).map((field, i) => (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.1 }}
              >
                <Label
                  htmlFor={field.id}
                  className="text-foreground/80 font-body text-sm"
                >
                  {field.label}
                </Label>
                <Input
                  id={field.id}
                  type={field.type}
                  placeholder={field.placeholder}
                  value={form[field.key]}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, [field.key]: e.target.value }))
                  }
                  className="mt-1.5 bg-muted/50 border-border focus:border-primary/60"
                  data-ocid={field.ocid}
                />
              </motion.div>
            ))}

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 }}
            >
              <Label
                htmlFor="password"
                className="text-foreground/80 font-body text-sm"
              >
                Password
              </Label>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  className="bg-muted/50 border-border pr-10"
                  data-ocid="register.password_input"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.45 }}
            >
              <Label className="text-foreground/80 font-body text-sm">
                Role
              </Label>
              <Select
                value={form.role}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, role: v as "user" | "admin" }))
                }
              >
                <SelectTrigger
                  className="mt-1.5 bg-muted/50 border-border"
                  data-ocid="register.role_select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="user">Student</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>

            {isStudent && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Label className="text-foreground/80 font-body text-sm">
                  Standard
                </Label>
                <Select
                  value={form.standard}
                  onValueChange={(v) => setForm((f) => ({ ...f, standard: v }))}
                >
                  <SelectTrigger
                    className="mt-1.5 bg-muted/50 border-border"
                    data-ocid="register.standard_select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="8th">8th Standard</SelectItem>
                    <SelectItem value="10th">10th Standard</SelectItem>
                  </SelectContent>
                </Select>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="pt-2"
            >
              {!identity ? (
                <Button
                  type="button"
                  onClick={() => login()}
                  disabled={isLoggingIn}
                  className="w-full btn-glow bg-primary text-primary-foreground py-5 font-semibold"
                  data-ocid="register.submit_button"
                >
                  {isLoggingIn
                    ? "Connecting..."
                    : "Connect Identity to Register"}
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={saving || !form.name || !form.email}
                  className="w-full btn-glow bg-primary text-primary-foreground py-5 font-semibold"
                  data-ocid="register.submit_button"
                >
                  {saving ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Creating Account...
                    </div>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Create Account
                    </>
                  )}
                </Button>
              )}
            </motion.div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-muted-foreground font-body text-sm">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-primary hover:underline font-medium"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
