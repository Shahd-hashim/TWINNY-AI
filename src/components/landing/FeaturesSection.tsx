import { motion } from "framer-motion";
import MorphShape from "./mmm";

export function FeaturesSection() {
  const features = [
    {
      title: "Smart Context Understanding",
      description:
        "Your twin analyzes conversation context to provide relevant, thoughtful responses",
    },
    {
      title: "Voice & Tone Matching",
      description: "Mimics your unique communication style, from formal to casual",
    },
    {
      title: "Real-time Learning",
      description:
        "Continuously improves by learning from your feedback and corrections",
    },
    {
      title: "Multi-channel Support",
      description: "Works seamlessly across email, chat, and social media platforms",
    },
  ];

  return (
    <section className="relative px-4 py-24 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto relative min-h-[760px]">
<br />
<br />
<br />
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12 relative z-20"
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed"
          >
            Everything you need to create, train, and deploy your personalized AI assistant
          </motion.p>
        </motion.div>

        {/* SVG Background */}
        <div className="absolute inset-x-0 top-24 z-0 mx-auto w-full max-w-[1400px] h-[560px] sm:h-[600px] lg:h-[640px] pointer-events-none">
          <MorphShape className="w-full h-full" />
        </div>

        {/* ✅ LEFT TEXT (ثابت جوه الشكل) */}
        <div className="absolute left-8 lg:left-20 top-[260px] z-10 max-w-xs hidden lg:block">
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: -30 }}
            whileInView={{ opacity: 1, scale: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-block px-5 py-2 rounded-full border-2 border-gray-800 bg-[#5FFFC1] mb-6"
          >
            <span className="text-sm font-medium text-gray-800">
              For your Digital Twin
            </span>
          </motion.div>

          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="text-3xl lg:text-4xl font-bold text-gray-900 leading-snug"
          >
            And it's just as simple for your customers
          </motion.h3>
        </div>

        {/* ✅ FEATURES LIST (من غير mr-80) */}
        <div className="relative z-10 max-w-md mx-auto lg:mx-0 lg:ml-auto lg:mr-auto pt-10 pr:8 lg:pt-12">
          <div className="space-y-12">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.15,
                  ease: [0.21, 0.45, 0.27, 0.9],
                }}
                whileHover={{
                  x: 8,
                  transition: { duration: 0.3 },
                }}
                className="flex items-start gap-4 group cursor-pointer"
              >
                <div className="flex-shrink-0 mt-1">
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.15 + 0.2,
                      type: "spring",
                      stiffness: 200,
                    }}
                    whileHover={{
                      scale: 1.3,
                      transition: { duration: 0.2 },
                    }}
                    className="w-3 h-3 rounded-full bg-gray-800 group-hover:bg-gray-900 transition-colors duration-300"
                  />

                  {index < features.length - 1 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      whileInView={{ height: "3rem", opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.4,
                        delay: index * 0.15 + 0.3,
                      }}
                      className="w-0.5 mt-2 ml-1 border-l-2 border-dotted border-gray-600"
                    />
                  )}
                </div>

                <div className="flex-1">
                  <motion.h3
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.15 + 0.2,
                    }}
                    className="text-xl font-semibold text-gray-900 mb-1 group-hover:text-gray-700 transition-colors"
                  >
                    {feature.title}
                  </motion.h3>

                  <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.6,
                      delay: index * 0.15 + 0.3,
                    }}
                    className="text-gray-700 text-sm leading-relaxed"
                  >
                    {feature.description}
                  </motion.p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
