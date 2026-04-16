import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TwinnifyLogo } from "@/components/TwinnifyLogo";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signIn, user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      setIsLoading(false);
      toast({
        title: "Sign in failed",
        description:
          error.message === "Invalid login credentials"
            ? "Invalid email or password. Please try again."
            : error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Welcome back!",
      description: "You've successfully signed in.",
    });
    navigate("/dashboard");
  };

  return (
    <div
      className="min-h-screen flex"
      style={{
        background:
          "linear-gradient(-145deg, #fdfefe 0%, #e3fffb 10%, #f3f8ff 12%, #ffffff 20%, #e3fffb 25%, #ffffff 35%, #e3fffb 45%, #ffffff 60%, #e3fffb 80%, #ffffff 100%)",
      }}
    >
      {/* Left Panel - Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto w-full max-w-sm lg:max-w-md"
        >
          <Link to="/">
<div className="flex items-center gap-3">
                  <div className="grid grid-cols-3 gap-0.5">
                    <div className="w-2.5 h-2.5 bg-emerald-300 rounded-[2px]" />
                    <div className="w-2.5 h-2.5 bg-emerald-300 rounded-[2px]" />
                    <div className="w-2.5 h-2.5 bg-emerald-300 rounded-[2px]" />
                    <div className="w-2.5 h-2.5 bg-white/20 rounded-[2px]" />
                    <div className="w-2.5 h-2.5 bg-emerald-300 rounded-[2px]" />
                    <div className="w-2.5 h-2.5 bg-transparent rounded-[2px]" />
                  </div>

                  <div>
                    <p className="text-[#004737] font-semibold leading-tight">twinny.ai</p>
                    
                  </div>
                </div>          </Link>

          <h1 className="font-display text-3xl font-bold mb-2 text-[#004737]">
            Welcome back
          </h1>
          <p className="mb-8 text-[#004737]/70">
            Sign in to continue to your digital twin
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#004737]">
                Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#004737]/50" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 bg-white border-[#004737]/20 focus:border-[#5FFFC1] focus:ring-[#5FFFC1]/40"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-[#004737]">
                  Password
                </Label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-[#004737] hover:text-[#5FFFC1] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#004737]/50" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-12 bg-white border-[#004737]/20 focus:border-[#5FFFC1] focus:ring-[#5FFFC1]/40"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#004737]/50 hover:text-[#004737]"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isLoading}
              className="w-full h-12 bg-[#5FFFC1] hover:bg-[#4eedb0] text-[#004737] rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-[#004737]/30 border-t-[#004737] rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-[#004737]/70">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-[#004737] font-medium hover:text-[#5FFFC1] transition-colors"
            >
              Sign up
            </Link>
          </p>
        </motion.div>
      </div>

     {/* Right Panel - Visual */}
      <div className="hidden lg:flex lg:flex-1 relative overflow-hidden bg-[#004737]">
        {/* Animated Background Blobs */}
        <div className="absolute inset-0">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{ 
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#5FFFC1]/20 rounded-full blur-3xl"
          />
          <motion.div 
            animate={{ 
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.4, 0.2]
            }}
            transition={{ 
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2
            }}
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#5FFFC1]/10 rounded-full blur-3xl"
          />
        </div>

        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div 
            className="w-full h-full"
            style={{
              backgroundImage: `linear-gradient(#5FFFC1 1px, transparent 1px), linear-gradient(to right, #5FFFC1 1px, transparent 1px)`,
              backgroundSize: '4rem 4rem'
            }}
          />
        </div>
        
        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center p-12 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div 
              animate={{ 
                y: [0, -20, 0]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-32 h-32 rounded-3xl bg-gradient-to-br from-[#5FFFC1] to-[#5FFFC1]/60 flex items-center justify-center mb-8 shadow-2xl"
            >
              <span className="text-5xl font-bold text-[#004737]">T</span>
            </motion.div>
            <h2 className="text-3xl font-bold text-white mb-4">
              Your Twin Awaits
            </h2>
            <p className="text-[#5FFFC1]/80 max-w-sm text-lg">
              Sign in to access your personalized AI companion that works the way you do.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;



