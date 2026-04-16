import React from "react";
import { motion } from "framer-motion";
import MorphComponent from "./MorphComponent";
import { useNavigate } from "react-router-dom";

export function HeroSection() {
  const navigate = useNavigate();

  // ✅ نفس توقيت الانيميشن القديم
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delay: 4.5, // ✅ زي الأصلي
        staggerChildren: 0.2, // ✅ زي الأصلي
      },
    },
  };

  const itemVariants = {
    hidden: { y: 18, opacity: 0, filter: "blur(6px)" },
    visible: {
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      transition: { duration: 0.85, ease: [0.21, 0.45, 0.27, 0.9] },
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
        relative w-full overflow-hidden
        min-h-[720px] sm:min-h-[760px] lg:min-h-[820px] xl:min-h-[860px]
        pb-16 sm:pb-20
      "
    >
      {/* BACKGROUND MORPH */}
      <div className="absolute inset-x-0 top-0 -z-30 pointer-events-none h-[560px] sm:h-[620px] lg:h-[690px] xl:h-[760px]">
        <MorphComponent className="w-full h-full" />
      </div>

      {/* Premium glow blobs */}
      {/* <div className="absolute -z-20 inset-0 pointer-events-none">
        <div className="absolute left-1/2 top-[140px] -translate-x-1/2 w-[520px] h-[520px] rounded-full blur-[90px] opacity-30 bg-[#61eebc]" />
        <div className="absolute right-[-120px] top-[120px] w-[420px] h-[420px] rounded-full blur-[110px] opacity-25 bg-[#6a958b]" />
        <div className="absolute left-[-140px] bottom-[-160px] w-[420px] h-[420px] rounded-full blur-[110px] opacity-25 bg-[#1c5b4c]" />
      </div> */}

      {/* subtle noise (premium feel) */}
      <div
        className="absolute inset-0 -z-10 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22300%22%3E%3Cfilter id=%22n%22 x=%220%22 y=%220%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22300%22 height=%22300%22 filter=%22url(%23n)%22 opacity=%220.35%22/%3E%3C/svg%3E')",
        }}
      />

      <motion.div
        className="relative z-10 mx-auto max-w-7xl px-6 pt-28 sm:pt-32 pb-16 sm:pb-20"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="text-center">
          {/* Small badge */}
          <motion.div variants={itemVariants} className="flex justify-center mb-6">
            <span
              className="
                inline-flex items-center gap-2
                px-4 py-2 rounded-full
                border border-white/20
                bg-white/10 backdrop-blur
                text-white/80 text-xs sm:text-sm
              "
            >
              <span className="w-2 h-2 rounded-full bg-[#61eebc]" />
              AI-powered communication automation
            </span>
          </motion.div>

          {/* Headline (بنفس تايمينج القديم) */}
          <motion.h1
            className="
              text-center font-[Inter] font-extrabold tracking-tight leading-[1.05]
              text-white
              text-5xl sm:text-6xl lg:text-7xl xl:text-7xl 2xl:text-8xl
              mb-7
            "
            variants={headlineVariants}
          >
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 4.8 }} // ✅ زي الأصلي
              className="text-white/95"
            >
              Unlock your{" "}
              <span className="relative inline-block">
                <span className="text-white">digital</span>
                <span className="absolute left-1/2 -translate-x-1/2 -bottom-2 w-[90%] h-[10px] blur-[18px] opacity-70 bg-[#61eebc]" />
              </span>
            </motion.span>

            <br />

            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 5.0 }} // ✅ زي الأصلي
              className="relative inline-block"
            >
              <span className="text-[#61eebc] drop-shadow-[0_0_30px_rgba(97,238,188,0.35)]">
                twin
              </span>
            </motion.span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={itemVariants}
            className="
              text-white/80 leading-relaxed mx-auto
              text-base sm:text-lg lg:text-xl
              max-w-3xl
              mb-10
            "
          >
            Create a persistent AI persona that mirrors your personality, drafts replies,
            automates tasks, and keeps every conversation aligned with your voice.
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6"
          >
            {/* Primary */}
            <motion.button
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/signin")}
              className="
                relative group overflow-hidden
                bg-[#61eebc] hover:bg-[#56e3b2]
                text-[#003e34]
                rounded-full px-10 sm:px-12 h-14
                text-base sm:text-lg font-bold
                transition-all duration-300
                flex items-center justify-center gap-3
                shadow-[0_18px_50px_rgba(97,238,188,0.25)]
                w-full sm:w-auto
              "
            >
              {/* shine */}
              <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <span className="absolute -left-1/3 top-0 w-1/2 h-full rotate-12 bg-white/25 blur-xl animate-[shine_1.2s_ease-in-out_infinite]" />
              </span>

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
            </motion.button>

            {/* Secondary */}
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                const el = document.getElementById("how-it-works");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="
                border border-white/30 hover:border-white/60
                bg-white/5 hover:bg-white/10
                text-white rounded-full px-10 sm:px-12 h-14
                text-base sm:text-lg font-bold
                transition-all duration-300
                w-full sm:w-auto
              "
            >
              See How It Works
            </motion.button>
          </motion.div>
        </div>
      </motion.div>

      {/* ✅ نفس توقيت السهم القديم (6.0) */}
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
          transition: { duration: 0.8, delay: 6.0 }, // ✅ زي الأصلي
        }}
      />

      {/* shine keyframes */}
      <style>
        {`
          @keyframes shine {
            0% { transform: translateX(-120%) rotate(12deg); opacity: 0; }
            30% { opacity: 1; }
            100% { transform: translateX(220%) rotate(12deg); opacity: 0; }
          }
        `}
      </style>
    </section>
  );
}
