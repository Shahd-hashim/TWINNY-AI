import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play } from "lucide-react";

export function PremiumDemoVideo() {
  const [play, setPlay] = useState(false);

  return (
    <div className="mt-10 flex justify-center">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative w-full max-w-5xl"
      >
        {/* soft glow */}
        <div className="pointer-events-none absolute -inset-6 rounded-[28px] blur-2xl opacity-40"
             style={{
               background:
                 "radial-gradient(60% 60% at 50% 30%, rgba(95,255,193,0.55) 0%, rgba(0,77,64,0.0) 70%)"
             }}
        />

        {/* animated border shimmer */}
        <div className="absolute -inset-[2px] rounded-[26px] opacity-70"
             style={{
               background:
                 "linear-gradient(90deg, rgba(95,255,193,0.0), rgba(95,255,193,0.9), rgba(95,255,193,0.0))"
             }}
        >
          <motion.div
            className="h-full w-1/2 rounded-[26px] opacity-70"
            style={{
              background:
                "linear-gradient(90deg, rgba(95,255,193,0.0), rgba(95,255,193,0.85), rgba(95,255,193,0.0))"
            }}
            animate={{ x: ["-60%", "160%"] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
          />
        </div>

        {/* main card */}
        <motion.button
          type="button"
          onClick={() => setPlay(true)}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.99 }}
          className="group relative w-full overflow-hidden rounded-[24px] border border-emerald-900/10 bg-white/80 backdrop-blur-xl shadow-[0_18px_60px_rgba(0,0,0,0.12)]"
        >
          {/* floating effect */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="relative"
          >
            <div className="relative aspect-video w-full overflow-hidden">
              <AnimatePresence mode="wait">
                {!play ? (
                  <motion.img
                    key="poster"
                    src="/demo-poster.jpg"
                    alt="Twinnify demo preview"
                    className="h-full w-full object-cover"
                    initial={{ opacity: 0.8, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  />
                ) : (
                  <motion.video
                    key="video"
                    className="h-full w-full object-cover"
                    src="/demo.mp4"
                    autoPlay
                    controls
                    playsInline
                    initial={{ opacity: 0, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  />
                )}
              </AnimatePresence>

              {/* hover overlay (premium) */}
              {!play && (
                <>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#004d40]/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                  <motion.div
                    className="pointer-events-none absolute inset-0 grid place-items-center"
                    initial={false}
                  >
                    <motion.div
                      className="flex items-center gap-2 rounded-full border border-white/40 bg-[#5FFFC1]/90 px-5 py-3 text-[#004d40] shadow-lg opacity-0 group-hover:opacity-100"
                      initial={{ scale: 0.96, y: 8 }}
                      whileHover={{}}
                      animate={{}}
                      transition={{ duration: 0.2 }}
                    >
                      <Play className="h-5 w-5" />
                      <span className="text-sm font-semibold">Watch Demo</span>
                    </motion.div>
                  </motion.div>
                </>
              )}
            </div>

            {/* small caption */}
            {!play && (
              <div className="px-5 py-4 text-left">
                <p className="text-sm font-semibold text-[#004d40]">
                  See how Twinnify works
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  Click to play the demo — smooth preview first.
                </p>
              </div>
            )}
          </motion.div>
        </motion.button>
      </motion.div>
    </div>
  );
}
