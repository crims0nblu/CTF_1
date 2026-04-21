import { FormEvent, useState, useEffect } from "react"; // Added useEffect
import { Link, useNavigate, useSearchParams } from "react-router"; // Added useSearchParams
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Separator } from "../components/ui/separator";
import { Palette, Github, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export function Login() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode");

  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(mode === "signup"); // Initialize from URL
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const navigate = useNavigate();
  const { login, register, verifyEmail } = useAuth();

  // THIS IS THE KEY: Sync internal state when the URL changes
  useEffect(() => {
    if (mode === "signup") {
      setIsSignUp(true);
    } else {
      setIsSignUp(false);
    }
    // Reset verification state if user toggles modes via nav
    setIsVerifying(false);
  }, [mode]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      if (isSignUp) {
        if (isVerifying) {
          // Verify email
          await verifyEmail({ userId: userId!, verificationCode });
          toast.success("Email verified successfully! You are now logged in.");
          navigate("/");
        } else {
          // Register user
          const result = await register({ displayName, username, email, password });
          setUserId(result.userId);
          setIsVerifying(true);
          toast.success("Registration successful! Please check your email for verification code.");
        }
      } else {
        await login({ email, password });
        toast.success("Signed in successfully");
        navigate("/");
      }
    } catch (error) {
      const message = isAxiosError(error)
        ? error.response?.data?.message ?? error.message
        : error instanceof Error
        ? error.message
        : "Unable to complete authentication";

      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 pt-16">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#6366F1]/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#8B5CF6]/10 rounded-full blur-3xl animate-pulse delay-700" />
      </div>

      <div className="w-full max-w-md">

        <Card className="border-border/50 shadow-2xl">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl text-center">
              {isSignUp
                ? isVerifying
                  ? "Verify your email"
                  : "Create your account"
                : "Welcome back"}
            </CardTitle>
            <p className="text-sm text-muted-foreground text-center">
              {isSignUp
                ? isVerifying
                  ? "Enter the verification code sent to your email"
                  : "Join the creator economy and start designing today"
                : "Sign in to continue to Custom Forge"}
            </p>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Button variant="outline" className="w-full" size="lg">
                <Github className="w-5 h-5 mr-2" />
                Continue with GitHub
              </Button>
              <Button variant="outline" className="w-full" size="lg">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              {isSignUp && !isVerifying && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="displayName">Full Name</Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="johncreator"
                    />
                  </div>
                </>
              )}

              {isVerifying && (
                <div className="space-y-2">
                  <Label htmlFor="verificationCode">Verification Code</Label>
                  <Input
                    id="verificationCode"
                    value={verificationCode}
                    onChange={(event) => setVerificationCode(event.target.value)}
                    placeholder="Enter 6-digit code"
                    maxLength={6}
                  />
                  <p className="text-xs text-muted-foreground">
                    Check your email for the verification code
                  </p>
                </div>
              )}

              {!isVerifying && (
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              )}

              {!isVerifying && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] shadow-lg hover:shadow-xl"
                size="lg"
                disabled={isSubmitting}
              >
                {isSignUp
                  ? isVerifying
                    ? "Verify Email"
                    : "Create account"
                  : "Sign in"}
              </Button>
            </form>

            {isVerifying && (
              <div className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => setIsVerifying(false)}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  ← Back to sign up
                </Button>
              </div>
            )}

            {!isVerifying && (
              <p className="text-xs text-muted-foreground text-center">
                By signing up, you agree to our{" "}
                <a href="#" className="text-primary hover:underline">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#" className="text-primary hover:underline">
                  Privacy Policy
                </a>
              </p>
            )}

            <div className="text-center text-sm">
              <span className="text-muted-foreground">
                {isSignUp ? "Already have an account?" : "Don't have an account?"}
              </span>{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    navigate(isSignUp ? "/login" : "/login?mode=signup"); // Sync URL with manual clicks
                  }}
                  className="text-primary hover:underline font-semibold"
                >
                  {isSignUp ? "Sign in" : "Sign up"}
                </button>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-8">
          © 2026 Custom Forge. All rights reserved.
        </p>
      </div>
    </div>
  );
}
