import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Calendar } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { useToast } from "@/hooks/use-toast";
import { TwinnifyLogo } from "@/components/TwinnifyLogo";
import { motion } from "framer-motion";


export function Navbar() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();
  const [passedHero, setPassedHero] = useState(false);


  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;

    const handleScroll = () => {
      const heroHeight = hero.offsetHeight;
      setPassedHero(window.scrollY > heroHeight - 80);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Error signing out",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Signed out successfully",
        description: "You have been signed out of your account.",
      });
    }
  };

  return (
    <>
      <style>{`
        @keyframes slideDown {
          from {
            transform: translateY(-8px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes dropDown {
          from {
            transform: translateY(-20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .animate-slide-down {
          animation: slideDown 0.6s ease-out forwards;
        }

        .animate-drop-down {
          animation: dropDown 0.5s ease-out forwards;
          opacity: 0;
        }

       .stagger-1 { animation-delay: 1.1s; }
        .stagger-2 { animation-delay: 1.3s; }
        .stagger-3 { animation-delay: 1.4s; }
        .stagger-4 { animation-delay: 1.5s; }
      `}</style>
      
      {passedHero && (
        <nav
          className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out ${
            mounted ? "animate-slide-down" : "opacity-0"
          } ${
            scrolled
              ? "bg-white/95 backdrop-blur-md shadow-sm py-4"
              : isHome
              ? "bg-transparent py-6"
              : "bg-white shadow-md py-6"
          }`}
        >
          <div
            className="w-full flex justify-between items-center px-6 md:px-12"
            style={{
              maxWidth: "1500px",
              margin: "0 auto",
            }}
          >
            {/* LEFT SIDE */}
            <div className="flex items-center gap-20">
              {/* Logo */}
              <Link
                  to="/"
                  className={`flex items-center gap-2 hover:opacity-80 transition-opacity ${
                    mounted ? "animate-drop-down stagger-1" : "opacity-0"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-4">
                    <div className="grid grid-cols-3 gap-0.5">
                      <div className="w-3.5 h-3.5 bg-[#003e34]"></div>
                      <div className="w-3.5 h-3.5 bg-[#003e34]"></div>
                      <div className="w-3.5 h-3.5 bg-[#003e34]"></div>
                      <div className="w-3.5 h-3.5 bg-[#ffffffff]"></div>
                      <div className="w-3.5 h-3.5 bg-[#003e34]"></div>
                      <div className="w-3.5 h-3.5 bg-transparent"></div>
                    </div>
                    <span className="text-2xl font-bold text-[#003e34] tracking-tight -ml-4 mt-4 font-[Inter]">
                      winnify
                    </span>
                  </div>
                </Link>

              {/* Links */}
              <div className="hidden md:flex items-center">
                <motion.div whileHover="hover" className="inline-block">
                  <Link
                    to="/About"
                    className={`relative text-base font-medium text-[#003e34] hover:text-[#003e34] transition-colors ${
                      mounted ? "animate-drop-down stagger-2" : "opacity-0"
                    }`}
                  >
                    About
                    {/* Animated underline */}
                    <motion.span
                      className="absolute left-0 bottom-0 h-[2px] bg-[#003e34]"
                      initial={{ width: 0 }}
                      variants={{
                        hover: { width: "100%" }
                      }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                    />
                  </Link>
                </motion.div>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="hidden md:flex items-center gap-[20px]">
              {/* Login / User State */}
              <div className={`flex items-center gap-3 ${mounted ? 'animate-drop-down stagger-3' : 'opacity-0'}`}>
                {user ? (
                  <Button
                    onClick={handleSignOut}
    className="rounded-full border-[#003e34] text-[#003e34] bg-transparent hover:bg-[#003e34] hover:text-white h-11 px-8 text-base font-medium"
                  >
                    Sign Out
                  </Button>
                ) : (
                  <>
<Link to="/signin">
  <Button
    variant="outline"
    className="rounded-full border-[#003e34] text-[#003e34] bg-transparent hover:bg-[#003e34] hover:text-white h-11 px-8 text-base font-medium"
  >
    Sign In
  </Button>
</Link>
                  <Link
                    to="/signup"
                    className={`relative text-base font-medium text-[#003e34] hover:text-[#003e34] transition-colors ${
                      mounted ? "animate-drop-down stagger-2" : "opacity-0"
                    }`}
                  >
                      <Button
                        className="bg-[#6AF7C6] hover:bg-[#5ceebb] text-[#003e34] rounded-full px-8 h-11 text-base font-bold transition-all duration-300"
                      >
                        Get Started
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors ${
                mounted ? 'animate-drop-down stagger-3' : 'opacity-0'
              }`}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-[#003e34]" />
              ) : (
                <Menu className="w-6 h-6 text-[#003e34]" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-100 py-6 bg-white absolute left-0 right-0 px-6 shadow-xl">
              <div className="flex flex-col gap-4">
                <Link
                  to="/about"
                  className="text-lg font-medium text-gray-900 py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  About
                </Link>
                <div className="h-px bg-gray-100 my-2"></div>
                <Link
                  to="/demo"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button variant="outline" className="w-full justify-start rounded-xl h-12 text-base">
                    <Calendar className="w-4 h-4 mr-2" />
                    Book a Demo
                  </Button>
                </Link>
                {user ? (
                  <Button 
                    onClick={() => {
                      handleSignOut();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full bg-[#6AF7C6] text-[#003e34] hover:bg-[#5ceebb] rounded-xl h-12 text-base font-bold"
                  >
                    Sign Out
                  </Button>
                ) : (
                  <>
                    <Link
                      to="/signin"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Button variant="outline" className="w-full justify-start rounded-xl h-12 text-base">
                        Sign In
                      </Button>
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Button className="w-full bg-[#6AF7C6] text-[#003e34] hover:bg-[#5ceebb] rounded-xl h-12 text-base font-bold">
                        Get Started
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </nav>
      )}

      {!passedHero && (
        <div className="absolute top-0 left-0 right-0 z-30">
          <nav
            className={`w-full transition-all duration-500 ${
              isHome ? "bg-transparent py-6" : "bg-white py-6 shadow-md"
            }`}
          >
            <div
              className="w-full flex justify-between items-center px-6 md:px-12"
              style={{
                maxWidth: "1500px",
                margin: "0 auto",
              }}
            >
              {/* LEFT SIDE */}
              <div className="flex items-center gap-20 mt-6">
                {/* Logo */}
                <Link
                  to="/"
                  className={`flex items-center gap-2 hover:opacity-80 transition-opacity ${
                    mounted ? "animate-drop-down stagger-1" : "opacity-0"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-4">
                    <div className="grid grid-cols-3 gap-0.5">
                      <div className="w-3.5 h-3.5 bg-[#003e34]"></div>
                      <div className="w-3.5 h-3.5 bg-[#003e34]"></div>
                      <div className="w-3.5 h-3.5 bg-[#003e34]"></div>
                      <div className="w-3.5 h-3.5 bg-[#ffffffff]"></div>
                      <div className="w-3.5 h-3.5 bg-[#003e34]"></div>
                      <div className="w-3.5 h-3.5 bg-transparent"></div>
                    </div>
                    <span className="text-2xl font-bold text-[#003e34] tracking-tight -ml-4 mt-4 font-[Inter]">
                      winnify
                    </span>
                  </div>
                </Link>

                {/* Links */}
                <div className="hidden md:flex items-center">
                  <motion.div whileHover="hover" className="inline-block">
                    <Link
                      to="/About"
                      className={`relative text-base font-medium text-[#003e34] hover:text-[#003e34] transition-colors ${
                        mounted ? "animate-drop-down stagger-2" : "opacity-0"
                      }`}
                    >
                      About
                      {/* Animated underline */}
                      <motion.span
                        className="absolute left-0 bottom-0 h-[2px] bg-[#003e34]"
                        initial={{ width: 0 }}
                        variants={{
                          hover: { width: "100%" }
                        }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                      />
                    </Link>
                  </motion.div>
                </div>
              </div>

              {/* RIGHT SIDE */}
              <div className="hidden md:flex items-center gap-[20px] mt-4">
                {/* Login / User State */}
                <div className={`flex items-center gap-3 ${mounted ? 'animate-drop-down stagger-4' : 'opacity-0'}`}>
                  {user ? (
                    <Button
                      onClick={handleSignOut}
    className="rounded-full border-[#003e34] text-[#003e34] bg-transparent hover:bg-[#003e34] hover:text-white h-11 px-8 text-base font-medium"
                    >
                      Sign Out
                    </Button>
                  ) : (
                    <>
                      <Link to="/signin">
                        <Button
                          variant="outline"
    className="rounded-full border-[#003e34] text-[#003e34] bg-transparent hover:bg-[#003e34] hover:text-white h-11 px-8 text-base font-medium"
                        >
                          Sign In
                        </Button>
                      </Link>
                      
<Link
                    to="/signup"
                    className={`relative text-base font-medium text-[#003e34] hover:text-[#003e34] transition-colors ${
                      mounted ? "animate-drop-down stagger-4" : "opacity-0"
                    }`}
                  >                        <Button
                          className="bg-[#6AF7C6] hover:bg-[#5ceebb] text-[#003e34] rounded-full px-8 h-11 text-base font-bold transition-all duration-300"
                        >
                          Get Started
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors ${
                  mounted ? 'animate-drop-down stagger-3' : 'opacity-0'
                }`}
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6 text-[#003e34]" />
                ) : (
                  <Menu className="w-6 h-6 text-[#003e34]" />
                )}
              </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
              <div className="md:hidden border-t border-gray-100 py-6 bg-white absolute left-0 right-0 px-6 shadow-xl">
                <div className="flex flex-col gap-4">
                  <Link
                    to="/about"
                    className="text-lg font-medium text-gray-900 py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    About
                  </Link>
                  <div className="h-px bg-gray-100 my-2"></div>
                  {user ? (
                    <Button 
                      onClick={() => {
                        handleSignOut();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full bg-[#6AF7C6] text-[#003e34] hover:bg-[#5ceebb] rounded-xl h-12 text-base font-bold"
                    >
                      Sign Out
                    </Button>
                  ) : (
                    <>
                      <Link
                        to="/signin"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Button variant="outline" className="w-full justify-start rounded-xl h-12 text-base">
                          Sign In
                        </Button>
                      </Link>
                      <Link
                        to="/signup"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Button className="w-full bg-[#6AF7C6] text-[#003e34] hover:bg-[#5ceebb] rounded-xl h-12 text-base font-bold">
                          Get Started
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            )}
          </nav>
        </div>
      )}
    </>
  );
}