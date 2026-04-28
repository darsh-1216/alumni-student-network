import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from "@/components/ui";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/services/axios";

const getPasswordStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  return score;
};

const SetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (!auth.loading && (!auth.isLoggedIn || !auth.token)) {
      toast.error("Please log in first");
      navigate("/login", { replace: true });
      return;
    }

    if (!auth.loading && auth.alumni?.isFirstLogin === false) {
      navigate(
        auth.alumni?.isProfileComplete ? "/profile/me" : "/complete-profile",
        { replace: true }
      );
    }
  }, [auth.alumni?.isFirstLogin, auth.alumni?.isProfileComplete, auth.isLoggedIn, auth.loading, auth.token, navigate]);

  const passwordStrength = getPasswordStrength(formData.newPassword);
  const passwordsMatch =
    Boolean(formData.confirmPassword) &&
    formData.newPassword === formData.confirmPassword;

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.newPassword || !formData.confirmPassword) {
      toast.error("Please fill in both password fields");
      return;
    }

    if (formData.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await api.put("/auth/set-password-protected", {
        newPassword: formData.newPassword,
      });

      auth.updateAlumni(response.data?.alumni || {
        ...auth.alumni,
        isFirstLogin: false,
        isProfileComplete: false,
      });

      toast.success("Password saved. Complete your profile next.");
      navigate("/complete-profile", {
        replace: true,
        state: {
          fromSetPassword: true,
          email: location.state?.email || auth.alumni?.email,
        },
      });
    } catch (error) {
      console.error("[SetPassword] Failed:", error);
      toast.error(error.response?.data?.message || "Failed to save password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-t-lg">
          <CardTitle className="text-2xl">Set Your Permanent Password</CardTitle>
          <CardDescription className="text-green-100">
            Finish first-time setup for your alumni account.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-900">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
              <div>
                <p className="font-semibold">Temporary password verified</p>
                <p className="text-xs text-green-800 mt-1">
                  Save a new password here. After this, only your permanent password will work.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  value={formData.newPassword}
                  onChange={(event) => handleChange("newPassword", event.target.value)}
                  placeholder="Create a strong password"
                  className="pl-10 pr-10"
                  autoComplete="new-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((value) => (
                  <div
                    key={value}
                    className={`h-2 flex-1 rounded-full ${
                      passwordStrength >= value ? "bg-green-500" : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-slate-500">
                Use at least 8 characters with uppercase letters and numbers if possible.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={(event) => handleChange("confirmPassword", event.target.value)}
                  placeholder="Re-enter your password"
                  className="pl-10 pr-10"
                  autoComplete="new-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  disabled={loading}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {formData.confirmPassword && (
                <p className={`text-xs ${passwordsMatch ? "text-green-600" : "text-red-600"}`}>
                  {passwordsMatch ? "Passwords match" : "Passwords do not match"}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading || !passwordsMatch || formData.newPassword.length < 6}
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              {loading ? "Saving Password..." : "Save Password & Continue"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default SetPassword;
