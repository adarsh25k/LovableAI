import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SiGoogle } from "react-icons/si";
import { Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const { signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Login Failed",
        description: "Unable to sign in with Google. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 text-primary">
            <Sparkles className="h-8 w-8" />
            <h1 className="text-4xl font-bold">Lovable++ AI</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Multi-model AI platform with full control
          </p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Welcome back</CardTitle>
            <CardDescription>
              Sign in with your Google account to continue
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleGoogleLogin}
              className="w-full gap-2"
              size="lg"
              disabled={loading}
              data-testid="button-google-login"
            >
              <SiGoogle className="h-5 w-5" />
              {loading ? 'Signing in...' : 'Continue with Google'}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-3 gap-4 text-center text-sm">
          <div className="space-y-1">
            <div className="text-2xl font-bold text-primary">5+</div>
            <div className="text-muted-foreground">AI Models</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold text-primary">Free</div>
            <div className="text-muted-foreground">API Usage</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold text-primary">100%</div>
            <div className="text-muted-foreground">Control</div>
          </div>
        </div>
      </div>
    </div>
  );
}
