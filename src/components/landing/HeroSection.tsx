import React from "react";
import { motion } from "framer-motion";
import MorphComponent from "./MorphComponent";

export function HeroSection() {
  // Enhanced animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay: 4.5,
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: [0.21, 0.45, 0.27, 0.9],
      },
    },
  };

  const headlineVariants = {
    hidden: { y: 40, opacity: 0, scale: 0.95 },
    visible: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 1,
        ease: [0.21, 0.45, 0.27, 0.9],
      },
    },
  };

  return (
    <section
      id="hero"
      className="
        relative w-full overflow-visible
        pb-16 sm:pb-20

        min-h-[720px]
        sm:min-h-[760px]
        lg:min-h-[820px]
        xl:min-h-[860px]
        2xl:min-h-[900px]
      "
    >
      {/* BACKGROUND MORPH SHAPE */}
      <div
        className="
          absolute inset-x-0 top-0 -z-20 pointer-events-none
          h-[520px] sm:h-[580px] lg:h-[640px] xl:h-[720px] 2xl:h-[760px]
        "
      >
        <MorphComponent className="w-full h-full" />
      </div>

      {/* Content wrapper */}
      <motion.div
        className="relative z-10 mx-auto max-w-7xl px-6 pt-28 sm:pt-32 pb-16 sm:pb-20"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Headline */}
        <div className="text-center">
          <motion.h1
            className="
              text-center font-[Inter] font-extrabold text-white tracking-tight leading-[1.05]
              text-5xl sm:text-6xl lg:text-7xl xl:text-7xl 2xl:text-8xl
              mb-8
            "
            variants={headlineVariants}
          >
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 4.8 }}
            >
              Unlock your digital
            </motion.span>
            <br />
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 5.0 }}
              className="relative inline-block"
            >
              twin
            </motion.span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            className="
              text-white/90 leading-relaxed mx-auto
              text-lg sm:text-xl lg:text-2xl
              max-w-3xl
              mb-10 sm:mb-12
            "
            variants={itemVariants}
          >
            Create a persistent AI persona that mirrors your personality,
            automates tasks, drafts communications, and makes decisions all while
            keeping you in control.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 sm:mt-10"
            variants={itemVariants}
          >
            <button
              onClick={() => {
                console.log("Create clicked");
                window.location.href = "/signup";
              }}
              className="
                group bg-[#6AF7C6] hover:bg-[#5ceebb] text-[#003e34]
                rounded-full px-10 sm:px-12 h-14 text-lg font-bold
                transition-all duration-300 flex items-center gap-3 shadow-xl cursor-pointer
                w-full sm:w-auto justify-center
              "
            >
              <svg
                className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              Create Your Twin
            </button>

            <button
              onClick={() => {
                console.log("How it works clicked");
                window.location.href = "/how-it-works";
              }}
              className="
                border-2 border-white/90 hover:border-white text-white
                rounded-full px-10 sm:px-12 h-14 text-lg font-bold
                transition-all duration-300 cursor-pointer
                w-full sm:w-auto
              "
            >
              See How It Works
            </button>
          </motion.div>
        </div>
      </motion.div>

      {/* ✅ Scroll Arrow — bottom-left white cutout (NOT inside content wrapper) */}
      <motion.div
        className="
          absolute z-30
          left-[clamp(10px,2.2vw,28px)]
          bottom-[clamp(14px,3vw,44px)]
        "
        initial={{ opacity: 0, y: -10 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { duration: 0.8, delay: 6.0 },
        }}
      >
        {/* <motion.button
          onClick={() =>
            window.scrollBy({ top: window.innerHeight, behavior: "smooth" })
          }
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          animate={{ y: [0, 10, 0] }}
          transition={{
            y: { duration: 2, repeat: Infinity, ease: "easeInOut" },
          }}
          className="w-14 h-14 rounded-full border-2 border-gray-300 bg-white flex items-center justify-center shadow-lg"
          aria-label="Scroll down"
        >
          <svg
            className="w-5 h-5 text-black"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </motion.button> */}
      </motion.div>
    </section>
  );
}
