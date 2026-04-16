import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  const [mounted, setMounted] = useState(false);

  
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-transparent">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className={`text-2xl font-bold text-[#004737] ${mounted ? "animate-fade-in" : "opacity-0"}`}>
            twinny
          </div>
          <div className="flex items-center gap-8">
            <a
              href="/"
              className={`text-base font-medium text-[#003e34] hover:text-[#5FFFC1] transition-colors ${
                mounted ? "animate-fade-in" : "opacity-0"
              }`}
            >
              Home
            </a>
            <a
              href="/about"
              className={`text-base font-medium text-[#003e34] hover:text-[#5FFFC1] transition-colors ${
                mounted ? "animate-fade-in" : "opacity-0"
              }`}
            >
              About
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

const About = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background gradient - light ethereal */}
      <div 
        className="fixed inset-0 -z-10" 
        style={{
          background: `
            linear-gradient(-145deg,
              #fdfefe 0%,
              #e3fffbff 10%,
              #f3f8ffff 12%,
              #ffffff 20%,
              #e3fffbff 25%,
              #ffffffff 35%,
              #e3fffbff 45%,
              #ffffffff 60%,
              #e3fffbff 80%,
              #ffffffff 100%)
          `
        }}
      />

      <Navbar />
      <div className="fixed top-20 right-20 w-64 h-64 bg-[#5FFFC1] rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse -z-10" />
      <div className="fixed bottom-20 left-20 w-64 h-64 bg-[#004737] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-pulse -z-10" />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto max-w-4xl px-4">
          {/* Header */}
          <div
            className="text-center mb-16 animate-fade-in"
            style={{ animationDelay: "0ms" }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-[#004737]">
              About twinny
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-[#5FFFC1] to-[#5FFFC1]/50 mx-auto rounded-full" />
          </div>

          {/* Content Cards */}
          <div className="space-y-8">
            {/* Introduction Card */}
            <div
              className="bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] rounded-2xl p-8 md:p-10 shadow-md hover:shadow-xl transition-all duration-300 group animate-fade-in"
              style={{ animationDelay: "150ms" }}
            >
              <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
                twinny is a next-generation AI platform designed to create a precise digital extension of every user, capturing their communication style, preferences, and decision-making patterns. By combining advanced language modeling, behavioral analytics, and enterprise-grade data security, twinny empowers individuals and organizations to automate communication, streamline workflows, and amplify productivity at scale.
              </p>
            </div>

            {/* Mission Card */}
            <div
              className="bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] rounded-2xl p-8 md:p-10 shadow-md hover:shadow-xl transition-all duration-300 group animate-fade-in"
              style={{ animationDelay: "300ms" }}
            >
              <h2 className="text-2xl md:text-3xl font-semibold mb-4 text-[#004737] group-hover:text-[#5FFFC1] transition-colors duration-300">
                Our Mission
              </h2>
              <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
                Our mission is to make intelligent support personal. We believe AI should adapt to people, not the other way around. twinny delivers tailored assistance that feels intuitive, consistent, and uniquely yours, transforming how teams manage tasks, emails, documentation, and day-to-day operations.
              </p>
            </div>

            {/* Future Card */}
            <div
              className="bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] rounded-2xl p-8 md:p-10 shadow-md hover:shadow-xl transition-all duration-300 group animate-fade-in"
              style={{ animationDelay: "450ms" }}
            >
              <h2 className="text-2xl md:text-3xl font-semibold mb-4 text-[#004737] group-hover:text-[#5FFFC1] transition-colors duration-300">
                Built for the Future
              </h2>
              <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
                Built with modern architecture, strict privacy standards, and continuous learning capabilities, twinny is shaping a future where everyone has a trusted digital twin working by their side.
              </p>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-16 text-center animate-fade-in" style={{ animationDelay: "600ms" }}>
            <Link to="/signup"> {/* ضع المسار الصحيح هنا */}
    <button className="px-8 py-4 bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold text-lg rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl">
      Get Started with twinny
    </button>
  </Link>
</div>
        </div>
      </main>

      {/* Custom animation */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fadeIn 0.6s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
};

export default About;