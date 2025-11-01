import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Leaf } from "lucide-react";
import { AdminCard, AdminCardContent, AdminCardHeader, AdminCardTitle } from "@/components/AdminCard";
import { AdminButton } from "@/components/AdminButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      setEmailSent(true);
      toast({
        title: "Email Sent",
        description: "Check your email for the password reset link.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-background flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <AdminCard className="shadow-strong">
          <AdminCardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="flex items-center justify-center w-16 h-16 bg-primary rounded-full">
                <Leaf className="h-8 w-8 text-primary-foreground" />
              </div>
            </div>
            <AdminCardTitle className="text-2xl font-bold text-center">
              {emailSent ? "Check Your Email" : "Forgot Password"}
            </AdminCardTitle>
            <p className="text-muted-foreground text-center">
              {emailSent 
                ? "We've sent you a password reset link" 
                : "Enter your email to reset your password"}
            </p>
          </AdminCardHeader>
          <AdminCardContent>
            {!emailSent ? (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@urbangrow.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="rounded-lg"
                  />
                </div>
                <AdminButton
                  type="submit"
                  variant="primary"
                  className="w-full"
                  size="lg"
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send Reset Link"}
                </AdminButton>
              </form>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground text-center">
                  We've sent a password reset link to <strong>{email}</strong>. 
                  Please check your email and click the link to reset your password.
                </p>
                <AdminButton
                  type="button"
                  variant="primary"
                  className="w-full"
                  size="lg"
                  onClick={() => navigate("/")}
                >
                  Back to Login
                </AdminButton>
              </div>
            )}
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="text-sm text-primary hover:text-primary-dark transition-colors inline-flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Login
              </button>
            </div>
          </AdminCardContent>
        </AdminCard>
      </div>
    </div>
  );
}
