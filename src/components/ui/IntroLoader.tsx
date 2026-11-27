"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function IntroLoader() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hasSeen = sessionStorage.getItem("chamdan_intro_seen");
    if (!hasSeen) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        sessionStorage.setItem("chamdan_intro_seen", "true");
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#F4EBDC] text-[#241A15] select-none"
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: [0.7, 1.05, 1], opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex items-center justify-center w-28 h-28 rounded-full bg-[#A63D22] border-4 border-[#241A15] shadow-[6px_6px_0_#241A15]"
          >
            <span className="font-serif font-bold text-6xl text-[#FFFDF8] leading-none">
              C
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.35, duration: 0.45 }}
            className="mt-6 text-center"
          >
            <p className="font-mono tracking-widest uppercase text-xs text-[#241A15] font-bold">
              Ahmad Chamdan Yuwafin
            </p>
            <p className="font-arabic text-[#A63D22] text-base font-bold mt-1">
              خادم العلم
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
