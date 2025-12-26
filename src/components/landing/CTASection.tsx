import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export const CTASection = () => {
  return (
    
    <section className="relative py-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
  <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#5FFFC1]/20 rounded-full blur-3xl" />
  <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#004737]/10 rounded-full blur-3xl" />
</div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--primary)/0.05)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary)/0.05)_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#5FFFC1]/20 border border-[#5FFFC1]/30 mb-8">
  <Sparkles className="w-4 h-4 text-[#5FFFC1]" />
  <span className="text-sm font-medium text-[#004737]">
    Start Today
  </span>
</div>

          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-[#004737] mb-6">
  Ready to Meet Your
  <br />
  <span className="text-[#5FFFC1]">Digital Twin?</span>
</h2>
<p className="text-lg text-gray-700 mb-10 max-w-xl mx-auto">            Join thousands of professionals who have transformed their productivity 
            with an AI that truly understands them.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup">
  <Button className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
    Create Your Twin Free
    <ArrowRight className="ml-2 h-5 w-5" />
  </Button>
</Link>
           <Link to="/signin">
  <Button 
    className="bg-white border-2 border-[#5FFFC1] text-[#004737] hover:bg-[#5FFFC1]/10 font-semibold px-8 py-6 text-lg rounded-xl transition-all duration-300"
  >
    Sign In
  </Button>
</Link>
          </div>

<p className="text-sm text-gray-600 mt-6">            No credit card required • Free tier available
          </p>
        </motion.div>
      </div>
    </section>
  );
};
