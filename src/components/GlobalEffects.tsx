import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export default function GlobalEffects() {
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [clicks, setClicks] = useState<{id: number, x: number, y: number}[]>([]);

  useEffect(() => {
    // Check if it is a touch device, if it is, do not show custom cursor
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    if (isTouchDevice) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    
    const handleClick = (e: MouseEvent) => {
      const id = Date.now();
      setClicks(prev => [...prev, { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setClicks(prev => prev.filter(c => c.id !== id));
      }, 800);
    };

    // Hide default cursor in body if not touch
    document.body.classList.add('custom-cursor');
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);
    
    return () => {
      document.body.classList.remove('custom-cursor');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <>
      {/* Custom Cursor Ring */}
      <motion.div
        className="fixed top-0 left-0 w-10 h-10 rounded-full border border-cyan-500/50 pointer-events-none z-[99999] hidden md:block"
        style={{
          boxShadow: '0 0 15px rgba(0,210,255,0.3), inset 0 0 10px rgba(167,66,255,0.2)'
        }}
        animate={{
          x: mousePos.x - 20,
          y: mousePos.y - 20,
        }}
        transition={{ type: "spring", stiffness: 400, damping: 28, mass: 0.5 }}
      />
      {/* Custom Cursor Dot */}
      <motion.div
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-cyan-400 pointer-events-none z-[99999] hidden md:block"
        style={{
          boxShadow: '0 0 10px rgba(0,210,255,0.8), 0 0 20px rgba(167,66,255,0.6)'
        }}
        animate={{
          x: mousePos.x - 4,
          y: mousePos.y - 4,
        }}
        transition={{ type: "tween", duration: 0 }}
      />

      {/* VFX Click Burst */}
      <AnimatePresence>
        {clicks.map(click => (
           <motion.div
             key={`ripple-${click.id}`}
             initial={{ scale: 0, opacity: 1, borderWidth: '3px' }}
             animate={{ scale: 4, opacity: 0, borderWidth: '0px' }}
             exit={{ opacity: 0 }}
             transition={{ duration: 0.6, ease: "easeOut" }}
             style={{ 
               left: click.x - 20, 
               top: click.y - 20, 
               boxShadow: '0 0 20px rgba(0,210,255,0.6), inset 0 0 20px rgba(167,66,255,0.6)'
             }}
             className="fixed w-10 h-10 rounded-full border-cyan-400 pointer-events-none z-[99998]"
           />
        ))}
      </AnimatePresence>
    </>
  );
}
