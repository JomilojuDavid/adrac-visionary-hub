"use client";

import { motion, type Variants } from "framer-motion";
import { type ReactNode } from "react";

interface MotionSectionProps {
  children: ReactNode;
  className?: string;
  variant?: Variants;
}

const MotionSection = ({
  children,
  className,
  variant,
}: MotionSectionProps) => {
  return (
    <motion.section
      variants={variant}
      initial="hidden"
      whileInView="visible"
      viewport={{
        once: false,
        amount: 0.2,
      }}
      className={className}
    >
      {children}
    </motion.section>
  );
};

export default MotionSection;
