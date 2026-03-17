import { type ReactNode, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: "student" | "admin";
}

export default function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const { identity, isInitializing } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (isInitializing || isFetching) return;
    if (!identity) {
      navigate("/login");
      return;
    }
    if (!requiredRole || !actor) {
      setChecked(true);
      return;
    }
    actor
      .isCallerAdmin()
      .then((isAdmin) => {
        if (requiredRole === "admin" && !isAdmin) {
          navigate("/dashboard");
        } else if (requiredRole === "student" && isAdmin) {
          navigate("/admin");
        } else {
          setChecked(true);
        }
      })
      .catch(() => setChecked(true));
  }, [identity, isInitializing, actor, isFetching, navigate, requiredRole]);

  if (isInitializing || isFetching || !checked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground font-body text-sm">
            Verifying access...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
