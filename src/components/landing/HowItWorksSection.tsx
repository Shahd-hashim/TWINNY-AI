import { Upload, Brain, MessageCircle, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

/**
 * HowItWorks Component - Staggered Layout
 * 
 * Design Philosophy: Flecto.io inspired with staggered animation
 * - Light ethereal background gradient
 * - Teal/cyan accents
 * - Step numbers positioned outside cards in badges
 * - Single column staggered layout with alternating positioning
 * - Icons integrated with titles
 * - Smooth animations and transitions
 */

interface Step {
  number: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const steps: Step[] = [
  {
    number: "01",
    title: "Upload Your Content",
    description:
      "Share emails, messages, or documents that represent your communication style. The more you share, the better your twin understands you.",
    icon: <Upload size={20} />,
  },
  {
    number: "02",
    title: "AI Analyzes Your Persona",
    description:
      "Our AI analyzes your writing to identify tone, formality, empathy, decision-making style, and unique personality traits.",
    icon: <Brain size={20} />,
  },
  {
    number: "03",
    title: "Interact with Your Twin",
    description:
      "Chat with your AI twin, get email drafts in your voice, receive task suggestions, and collaborate on decisions.",
    icon: <MessageCircle size={20} />,
  },
  {
    number: "04",
    title: "Review & Approve",
    description:
      "Every action your twin takes requires your approval. You maintain complete control while saving hours of work.",
    icon: <CheckCircle size={20} />,
  },
];

export  function HowItWorksSection() {
  const navigate = useNavigate();
  return (
    <section id="how-it-works" className="relative py-12 overflow-hidden">
      {/* Background gradient - light ethereal */}
      <div 
        className="absolute inset-0" 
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

      {/* Subtle animated background elements */}
      <div className="absolute top-20 right-20 w-64 h-64 bg-[#5FFFC1] rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" />
      <div className="absolute bottom-20 left-20 w-64 h-64 bg-[#004737] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-pulse" />

      <div className="relative z-10 container mx-auto px-4 max-w-4xl">
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3 tracking-tight">
            How twinny.ai Works
          </h2>
          <p className="text-base md:text-lg text-gray-700 max-w-2xl mx-auto leading-relaxed">
            Creating your digital twin is simple. Follow these four steps to get started.
          </p>
        </motion.div>

        {/* Steps - Staggered Layout */}
        <div className="space-y-8 md:space-y-12">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className={`flex items-start gap-6 md:gap-8 ${
                index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
              }`}
            >
              {/* Step Badge - Number */}
              <motion.div 
                className="flex-shrink-0 pt-1"
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-[#004737] shadow-lg flex items-center justify-center backdrop-blur-sm hover:shadow-xl transition-all duration-300 group">
                  <span className="text-2xl md:text-3xl font-black text-[#5FFFC1]">
                    {step.number}
                  </span>
                </div>
              </motion.div>

              {/* Step Card Content */}
              <div className="flex-1 pt-2">
                <div className="rounded-lg bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] shadow-md hover:shadow-xl p-5 md:p-6 transition-all duration-300 group">
                  {/* Title with Icon */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="text-[#004737] group-hover:text-[#5FFFC1] transition-all duration-300">
                      {step.icon}
                    </div>
                    <h3 className="text-lg md:text-xl font-bold text-[#004737] group-hover:text-[#5FFFC1] transition-colors duration-300">
                      {step.title}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-sm md:text-base text-gray-700 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-12 text-center"
              onClick={() => navigate("/signup")} // هنا تضبط المسار الصحيح

        >
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400 }}
            className="group relative px-6 py-3 bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold text-base rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Get Started
          </motion.button>
          <p className="text-gray-700 mt-4 text-xs md:text-sm">
            Join thousands of users who have already created their digital twin
          </p>
        </motion.div>
      </div>
    </section>
  );
}