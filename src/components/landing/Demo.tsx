import { motion } from "framer-motion";
import { PremiumDemoVideo } from "./DemoVideo";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export function Demo() {
  return (
    <section className="pt-0 pb-8 -mt-20 sm:-mt-16 md:-mt-20">
      <motion.div
        className="max-w-7xl mx-auto px-4 sm:px-6"
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        {/* Proudly Mentioned In */}
        <motion.p
          variants={item}
          className="text-center text-[10px] sm:text-xs text-gray-300 uppercase tracking-[0.15em] mb-6 sm:mb-8"
        >
          Proudly Mentioned In
        </motion.p>

        {/* Logos */}
        {/* <motion.div
          variants={container}
          className="flex flex-wrap items-center justify-center gap-8 sm:gap-10 md:gap-12 lg:gap-16 mb-16 sm:mb-20 md:mb-24"
        >
          {["Forbes", "TC", "O Jornal Económico", "ECO"].map((logo, i) => (
            <motion.div
              key={i}
              variants={item}
              whileHover={{ scale: 1.05 }}
              className="opacity-100 hover:opacity-70 transition-all duration-300"
            >
              {logo === "ECO" ? (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full border-[2px] border-[#004d40]" />
                  <span className="text-lg sm:text-xl md:text-[22px] font-bold text-[#004d40]">
                    ECO
                  </span>
                </div>
              ) : logo === "O Jornal Económico" ? (
                <div className="text-center font-serif font-bold text-[#004d40]">
                  <div>O Jornal</div>
                  <div>Económico</div>
                </div>
              ) : (
                <span className="text-xl sm:text-2xl md:text-[28px] font-bold text-[#004d40]">
                  {logo}
                </span>
              )}
            </motion.div>
          ))}
        </motion.div> */}

        {/* Badge */}
        <motion.div
          variants={item}
          className="flex justify-center mb-6 sm:mb-8"
        >
          <span className="px-4 sm:px-5 py-1.5 sm:py-2 border-[1.5px] border-[#00695c] text-[#00695c] rounded-full text-[11px] sm:text-xs font-medium">
            For your Business
          </span>
        </motion.div>

        {/* Heading */}
        <motion.div
          variants={item}
          className="text-center max-w-5xl mx-auto px-4"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-[68px] font-normal mb-3 leading-[1.2] sm:leading-[1.1]">
            <span className="text-[#004d40]">The </span>
            <span className="text-[#5FFFC1]">twinny</span>
            <sup className="text-[#4db6ac] text-sm sm:text-base md:text-lg lg:text-[20px]">
              ®
            </sup>
            <br />
            <span className="text-[#004d40]">Everything you need to</span>
            <br />
            <span className="text-[#004d40]">automate communication</span>
          </h2>

          <p className="text-xs sm:text-sm md:text-[14px] text-gray-400 max-w-2xl mx-auto leading-relaxed px-4">
            twinny creates an AI-powered digital twin that learns your personality,
            writing style, and preferences. Automate your communication workflow while
            maintaining your authentic voice.
          </p>
 <PremiumDemoVideo />

        </motion.div>
      </motion.div>
    </section>
  );
}
