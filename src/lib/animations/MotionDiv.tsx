"use client";

import { motion, type Variants } from "framer-motion";
import { type ReactNode } from "react";

interface MotionDivProps {
  children: ReactNode;
  className?: string;
  variant?: Variants;
}

const MotionDiv = ({
  children,
  className,
  variant,
}: MotionDivProps) => {
  return (
    <motion.div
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
    </motion.div>
  );
};

export default MotionDiv;
