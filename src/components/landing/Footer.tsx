import { Link } from "react-router-dom";

export  function Footer() {
  return (
    <footer
      className="relative w-full px-4 sm:px-6 md:px-8 lg:px-12 py-12 sm:py-16 md:py-20 overflow-hidden"
      style={{
        backgroundImage: "url('/contact.svg')",
        backgroundRepeat: "no-repeat",
        backgroundSize: "100% auto",
        backgroundPosition: "top center",
      }}
    >
      {/* Main Content */}
      <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-16 md:gap-20 lg:gap-24 px-4 sm:px-6 md:px-8 lg:px-12 pt-12 sm:pt-16 md:pt-20">

        {/* LEFT area - Responsive */}
        <div className="lg:pr-10">

          {/* Logo - Responsive positioning */}
          <div className="flex items-center gap-2 mb-6 sm:mb-8 md:ml-0 lg:ml-16">
            <div className="grid grid-cols-3 gap-0.5">
              <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#003e34]"></div>
              <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#003e34]"></div>
              <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#003e34]"></div>
              <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#ffffffff]"></div>
              <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#003e34]"></div>
              <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 bg-transparent"></div>
            </div>
            <span className="text-xl sm:text-2xl font-bold text-[#003e34] tracking-tight -ml-3 sm:-ml-4 mt-3 sm:mt-4 font-[Inter]">
              winnify
            </span>
          </div>

          {/* Title - Responsive text */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#004434] leading-snug mb-6 sm:mb-8 max-w-md md:pl-0 lg:pl-16">
            Subscribe to our newsletter
            to stay in touch with our
            latest news
          </h2>

          {/* Input - Responsive width */}
          <div className="border-b border-[#CFCFCF] w-full sm:w-80 pb-2 flex items-center gap-3 mb-10 sm:mb-14 md:pl-0 lg:pl-16">
            <input
              type="text"
              placeholder="Start Here"
              className="bg-transparent placeholder-[#C7C7C7] text-[#004434] outline-none flex-1 text-sm sm:text-base"
            />
            <span className="text-[#004434] opacity-60">→</span>
          </div>

          {/* Social Media - Responsive */}
          <div className="flex gap-3 sm:gap-4 md:pl-0 lg:pl-16">
            <a 
              href="https://linkedin.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-[#004434] text-white w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm hover:bg-[#00695c] transition-colors"
            >
              in
            </a>
            <a 
              href="https://facebook.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-[#004434] text-white w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm hover:bg-[#00695c] transition-colors"
            >
              f
            </a>
            <a 
              href="https://instagram.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-[#004434] text-white w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm hover:bg-[#00695c] transition-colors"
            >
              ig
            </a>
          </div>

        </div>

        {/* RIGHT area - Responsive alignment */}
        <div className="flex flex-col items-start lg:items-end md:pr-0 lg:pr-20">

          {/* Button - Responsive */}
          <Link to="/demo">
            <button className="bg-[#004434] text-white px-5 sm:px-6 md:px-7 py-2.5 sm:py-3 rounded-full flex items-center gap-2 mb-10 sm:mb-14 shadow-md text-sm sm:text-base hover:bg-[#00695c] transition-colors">
              <span>📅</span> Book a Demo
            </button>
          </Link>

          {/* Links - Responsive text */}
          <div className="text-[#004434] text-base sm:text-lg flex flex-col gap-2.5 sm:gap-3 mb-10 sm:mb-14">
            <Link to="/about" className="hover:text-[#00695c] transition-colors">About</Link>
            <Link to="/blog" className="hover:text-[#00695c] transition-colors">Blog</Link>
            <Link to="/careers" className="hover:text-[#00695c] transition-colors">Careers</Link>
            <Link to="/contact" className="hover:text-[#00695c] transition-colors">Contact Sales</Link>
            <Link to="/support" className="hover:text-[#00695c] transition-colors">Support / Feedback</Link>
          </div>

        </div>

      </div>
    </footer>
  );
}