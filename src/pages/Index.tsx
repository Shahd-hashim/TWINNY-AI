import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { ChatWidget } from "@/components/landing/ChatWidget";
import { Demo } from "@/components/landing/Demo";
import { WhyChooseTwinnify } from "@/components/landing/WhyChooseTwinnify";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { CTASection } from "@/components/landing/CTASection";
import { Footer } from "@/components/landing/Footer";
import { useEffect, useState } from "react";


const Index = () => {
  const [showNavbar, setShowNavbar] = useState(false);

    useEffect(() => {
    const timer = setTimeout(() => {
      setShowNavbar(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);
  
  return (
    <div className="min-h-screen relative overflow-hidden" style={{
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
          `,
        position: "relative",
        zIndex: 1,
      }}>
        {showNavbar && <Navbar />}
      <ChatWidget />
      <main>
        <HeroSection />
        <Demo />
        <FeaturesSection />
        <HowItWorksSection />
        <WhyChooseTwinnify />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
