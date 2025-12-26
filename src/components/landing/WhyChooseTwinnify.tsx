import { motion } from 'framer-motion';

export  function WhyChooseTwinnify() {
  const cards = [
    {
      title: "AI-Powered Productivity",
      description: "Leverage cutting-edge AI to automate your communication workflow"
    },
    {
      title: "Personalized Experience",
      description: "Your digital twin learns and adapts to your unique style over time"
    },
    {
      title: "Secure & Private",
      description: "Your data is protected with enterprise-grade security measures"
    },
    {
      title: "Lightning Fast",
      description: "Generate personalized responses in seconds, not minutes"
    }
  ];

  return (
    <section
      className="relative px-4 py-16 sm:py-24 md:py-32 sm:px-6 lg:px-8 overflow-hidden"
      style={{
        backgroundImage: "url('/beforcontact.svg')",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center center", // Changed from "top right"
        backgroundSize: "cover", // Changed from "100% auto" - KEY FIX
      }}
    >
      {/* Optional: Add subtle overlay for better text contrast on mobile */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-transparent sm:hidden"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Text Section - Fully Responsive */}
<div className="text-white max-w-7xl mb-12 sm:mb-16 md:mb-20">
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6 }}
    className="inline-block px-4 sm:px-5 py-1.5 sm:py-2 rounded-full border border-white -mt-8 sm:-mt-12 md:-mt-16 mb-6 sm:mb-8 text-sm sm:text-base"
  >
    Protect
  </motion.div>

  <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 lg:gap-12">
    {/* Left side - Heading */}
    <motion.h2 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, delay: 0.2 }}
      className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight"
    >
      Why Choose{" "}
      <motion.span 
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="text-[#5FFFC1] inline-block"
      >
        Twinnify?
      </motion.span>
    </motion.h2>

    {/* Right side - Description */}
    <motion.p 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed lg:max-w-xl"
    >
      Join thousands of professionals transforming their{" "}
      <motion.span 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="text-[#5FE3B8]"
      >
        communication workflow
      </motion.span>
    </motion.p>
  </div>
</div>
<br />
<br />
<br />
<br />
<br />

        {/* Cards Grid - Fully Responsive */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
          {cards.map((card, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.6,
                delay: index * 0.15,
                ease: [0.21, 0.45, 0.27, 0.9]
              }}
              whileHover={{
                y: -8,
                scale: 1.02,
                transition: { duration: 0.3 }
              }}
              className="bg-white/10 backdrop-blur-lg border border-white/20 p-6 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl w-full hover:bg-white/15 hover:border-white/30 transition-all duration-300 cursor-pointer"
            >
              <div className="flex gap-3 sm:gap-4 mb-3 sm:mb-4">
                <motion.h3 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.15 + 0.2
                  }}
                  className="text-white font-bold text-lg sm:text-xl"
                >
                  {card.title}
                </motion.h3>
              </div>
              <motion.p 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 0.8 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.15 + 0.3
                }}
                className="text-white/80 text-sm sm:text-base leading-relaxed"
              >
                {card.description}
              </motion.p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Responsive CSS for different breakpoints */}
      <style>{`
        /* Mobile devices (up to 640px) */
        @media (max-width: 640px) {
          section[style*="beforcontact.svg"] {
            background-size: cover !important;
            background-position: center !important;
          }
        }

        /* Tablets (641px to 1024px) */
        @media (min-width: 641px) and (max-width: 1024px) {
          section[style*="beforcontact.svg"] {
            background-size: cover !important;
            background-position: center center !important;
          }
        }

        /* Desktop (1025px and up) */
        @media (min-width: 1025px) {
          section[style*="beforcontact.svg"] {
            background-size: cover !important;
            background-position: top right !important;
          }
        }

        /* Extra large screens */
        @media (min-width: 1440px) {
          section[style*="beforcontact.svg"] {
            background-size: 100% auto !important;
            background-position: top right !important;
          }
        }
      `}</style>
    </section>
  );
}