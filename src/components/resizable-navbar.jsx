import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../lib/utils";

export const Navbar = ({ children, className, hideOnPages = false }) => {
  const [scrolled, setScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      setScrolled(currentScrollY > 20);
      
      // Hide navbar if hideOnPages prop is true
      if (hideOnPages) {
        setIsVisible(false);
        return;
      }
      
      if (currentScrollY < 10) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 150) {
        // INCREASED threshold from 100 to 150 (more scroll needed)
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY) {
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY, hideOnPages]);

  return (
    <motion.nav
      initial={{ y: 0, opacity: 1 }}
      animate={{ 
        y: isVisible ? 0 : -100,
        opacity: isVisible ? 1 : 0
      }}
      transition={{ 
        duration: 0.2, // FASTER animation (was 0.3)
        ease: "easeOut" // Snappier easing
      }}
      className={cn(
        "fixed top-4 sm:top-6 left-4 sm:left-6 right-4 sm:right-6 z-50 transition-all duration-500 rounded-xl sm:rounded-2xl border-[2px] sm:border-[3px]",
        scrolled
          ? "bg-black/70 backdrop-blur-2xl shadow-2xl shadow-white/10 border-white/40"
          : "bg-black/40 backdrop-blur-xl border-white/30",
        className
      )}
      style={{
        boxShadow: scrolled 
          ? "0 25px 50px -12px rgba(255, 255, 255, 0.1), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)" 
          : "0 10px 30px -10px rgba(255, 255, 255, 0.05), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)"
      }}
    >
      {children}
    </motion.nav>
  );
};

export const NavBody = ({ children, className }) => {
  return (
    <div className={cn("max-w-7xl mx-auto px-3 sm:px-6 lg:px-10", className)}>
      {children}
    </div>
  );
};

export const NavItems = ({ items, className }) => {
  return (
    <div className={cn("flex items-center space-x-6 lg:space-x-10", className)}>
      {items.map((item, index) => (
        <a
          key={index}
          href={item.link}
          className="text-neutral-300 hover:text-white transition-all duration-300 text-xs sm:text-sm font-medium tracking-wide hover:scale-105"
        >
          {item.name}
        </a>
      ))}
    </div>
  );
};

export const MobileNav = ({ children, visible, className }) => {
  if (!visible) return null;
  
  return (
    <div className={cn("md:hidden py-3", className)}>
      {children}
    </div>
  );
};

export const MobileNavHeader = ({ children, className }) => {
  return (
    <div className={cn("flex items-center justify-between px-2 sm:px-4", className)}>
      {children}
    </div>
  );
};

export const MobileNavToggle = ({ isOpen, onClick, className }) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative w-9 h-9 sm:w-10 sm:h-10 flex flex-col items-center justify-center focus:outline-none hover:scale-110 transition-transform",
        className
      )}
      aria-label="Toggle menu"
    >
      <motion.span
        animate={isOpen ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }}
        className="w-5 sm:w-6 h-0.5 bg-white block mb-1.5"
      />
      <motion.span
        animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
        className="w-5 sm:w-6 h-0.5 bg-white block mb-1.5"
      />
      <motion.span
        animate={isOpen ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
        className="w-5 sm:w-6 h-0.5 bg-white block"
      />
    </button>
  );
};

export const MobileNavMenu = ({ isOpen, onClose, children, className }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className={cn("overflow-hidden md:hidden border-t border-white/20", className)}
        >
          <div className="px-4 py-6 space-y-4 bg-black/50 backdrop-blur-xl">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const NavbarButton = ({ children, href, variant, className }) => {
  return (
    <a
      href={href}
      className={cn(
        "px-4 sm:px-6 py-2 sm:py-2.5 rounded-full font-medium transition-all duration-300 inline-block text-xs sm:text-sm border-2",
        "bg-white text-black border-white hover:bg-transparent hover:text-white backdrop-blur-sm transform hover:scale-105 active:scale-95 shadow-lg shadow-white/20",
        className
      )}
    >
      {children}
    </a>
  );
};
