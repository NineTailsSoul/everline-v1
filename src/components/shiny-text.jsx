import React from "react";
import { motion } from "framer-motion";

export const ShinyText = ({ children, className = "" }) => {
  return (
    <motion.span
      className={`inline-block text-neutral-300 ${className}`}
      style={{
        backgroundImage: "linear-gradient(90deg, #a3a3a3 0%, #ffffff 50%, #a3a3a3 100%)",
        backgroundSize: "200% 100%",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
      animate={{
        backgroundPosition: ["200% center", "-200% center"],
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: "linear",
      }}
    >
      {children}
    </motion.span>
  );
};
