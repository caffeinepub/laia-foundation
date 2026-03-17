import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import ParticleCanvas from "../components/ParticleCanvas";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function Login() {
  const { login, isLoggingIn, identity } = useInternetIdentity();
  const { actor } = useActor();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity) {
      login();
      return;
    }
    if (!actor) return;
    try {
      const isAdmin = await actor.isCallerAdmin();
      if (isAdmin) {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch {
      toast.error("Failed to verify role");
    }
  };

  const handleConnect = () => {
    if (identity && actor) {
      actor
        .isCallerAdmin()
        .then((isAdmin) => {
          navigate(isAdmin ? "/admin" : "/dashboard");
        })
        .catch(() => navigate("/dashboard"));
    } else {
      login();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden"
    >
      <div className="absolute inset-0 opacity-40">
        <ParticleCanvas showOrb={false} />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, oklch(0.55 0.25 290 / 0.1) 0%, transparent 70%)",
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
              Welcome Back
            </h1>
            <p className="text-muted-foreground font-body text-sm">
              Sign in to continue your learning journey
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Label
                htmlFor="email"
                className="text-foreground/80 font-body text-sm"
              >
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="student@laia.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 bg-muted/50 border-border focus:border-primary/60 focus:ring-primary/20"
                data-ocid="login.email_input"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-muted/50 border-border focus:border-primary/60 focus:ring-primary/20 pr-10"
                  data-ocid="login.password_input"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="pt-2 space-y-3"
            >
              {identity ? (
                <Button
                  type="button"
                  onClick={handleConnect}
                  className="w-full btn-glow bg-primary text-primary-foreground py-5 font-semibold"
                  data-ocid="login.submit_button"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Continue to Dashboard
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleConnect}
                  disabled={isLoggingIn}
                  className="w-full btn-glow bg-primary text-primary-foreground py-5 font-semibold"
                  data-ocid="login.submit_button"
                >
                  {isLoggingIn ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Connecting...
                    </div>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4 mr-2" />
                      Sign In with Internet Identity
                    </>
                  )}
                </Button>
              )}
            </motion.div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-muted-foreground font-body text-sm">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-primary hover:underline font-medium"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
