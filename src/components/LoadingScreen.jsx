import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GradientLaptop from './GradientLaptop';

const LoadingScreen = ({ onLoadComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentScreen, setCurrentScreen] = useState(0);
  const [loadingComplete, setLoadingComplete] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [domLoaded, setDomLoaded] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [loadError, setLoadError] = useState(false);

  const isMobile = window.innerWidth < 768;

  const screens = [
    { lines: [30, 50, 45, 60, 40] },
    { blocks: ['sidebar', 'header', 'card1', 'card2'] },
    { blocks: ['sidebar', 'main', 'aside'] },
  ];

  // Check DOM loaded
  useEffect(() => {
    if (document.readyState === 'complete') {
      setDomLoaded(true);
    } else {
      const handleLoad = () => setDomLoaded(true);
      window.addEventListener('load', handleLoad);
      return () => window.removeEventListener('load', handleLoad);
    }
  }, []);

  // Listen for model loading events
  useEffect(() => {
    let retryTimeoutId;

    const handleModelLoad = () => {
      console.log('✅ Model loaded successfully');
      setModelLoaded(true);
      if (retryTimeoutId) clearTimeout(retryTimeoutId);
    };

    const handleModelError = () => {
      console.log('❌ Model load error detected');
      
      if (retryAttempt < 1) {
        console.log('🔄 Will retry after timeout...');
        setRetryAttempt(1);
        
        retryTimeoutId = setTimeout(() => {
          if (!modelLoaded) {
            console.log('❌ Retry timeout - showing error');
            setLoadError(true);
          }
        }, 20000);
      } else {
        console.log('❌ All retries failed');
        setLoadError(true);
      }
    };

    window.addEventListener('model-loaded', handleModelLoad);
    window.addEventListener('model-error', handleModelError);

    return () => {
      window.removeEventListener('model-loaded', handleModelLoad);
      window.removeEventListener('model-error', handleModelError);
      if (retryTimeoutId) clearTimeout(retryTimeoutId);
    };
  }, [retryAttempt, modelLoaded]);

  // Simulate loading progress
  useEffect(() => {
    if (loadError) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }

        if (!domLoaded) {
          return Math.min(prev + Math.random() * 2, 40);
        }

        if (!modelLoaded) {
          const increment = Math.random() * 0.8;
          return Math.min(prev + increment, 95);
        }

        return 100;
      });
    }, 200);

    return () => clearInterval(interval);
  }, [domLoaded, modelLoaded, loadError]);

  // Screen rotation animation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentScreen((prev) => (prev + 1) % screens.length);
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  // Check if loading complete
  useEffect(() => {
    if (progress >= 100 && domLoaded && modelLoaded) {
      console.log('✅ All loading complete!');
      setLoadingComplete(true);
      setTimeout(() => {
        if (isMobile) {
          setShowMessage(true);
        } else {
          onLoadComplete();
        }
      }, 800);
    }
  }, [progress, domLoaded, modelLoaded, isMobile, onLoadComplete]);

  const handleContinue = () => {
    onLoadComplete();
  };

  const handleReload = () => {
    window.location.reload();
  };

  // Error Screen
  if (loadError) {
    return (
      <motion.div
        initial={{ opacity: 1 }}
        className="fixed inset-0 z-[9999] bg-black flex items-center justify-center px-6"
      >
        <div className="max-w-md text-center">
          <div className="w-20 h-20 mx-auto mb-6 border-2 border-red-500/30 rounded-full flex items-center justify-center">
            <span className="text-3xl">⚠</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-light text-white mb-4">
            Connection Issue
          </h2>
          <p className="text-sm sm:text-base text-neutral-400 mb-8 leading-relaxed">
            Unable to load 3D content. Please check your internet connection and ensure you have a stable network.
          </p>
          <button
            onClick={handleReload}
            className="px-8 py-3 bg-white text-black rounded-full font-medium hover:bg-neutral-200 transition-colors"
          >
            Reload Page
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <>
      {/* HIDDEN LAPTOP RENDERER */}
      <div style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100vw', 
        height: '100vh',
        opacity: 0, 
        pointerEvents: 'none',
        zIndex: -1 
      }}>
        <GradientLaptop />
      </div>

      {/* LOADING SCREEN UI */}
      <AnimatePresence>
        {!showMessage && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden"
          >
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
              <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
            </div>

            <div className="relative z-10 flex flex-col items-center px-4">
              <div className="relative w-full max-w-4xl px-6 mb-12">
                <div className="flex items-center justify-center gap-8 sm:gap-12 md:gap-16">
                  <motion.div
                    key={`left-${currentScreen}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.5 }}
                    className="hidden sm:block relative"
                  >
                    <WireframeScreen data={screens[(currentScreen + 2) % screens.length]} size="small" />
                    
                    <motion.div
                      animate={{
                        x: [0, 10, 0],
                        opacity: [0.5, 1, 0.5],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute -right-12 top-1/2 -translate-y-1/2"
                    >
                      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="text-white/60">
                        <path d="M10 20 L30 20 M30 20 L24 14 M30 20 L24 26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </motion.div>
                  </motion.div>

                  <motion.div
                    key={`center-${currentScreen}`}
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -20 }}
                    transition={{ duration: 0.5 }}
                    className="relative"
                  >
                    <WireframeScreen data={screens[currentScreen]} size="large" />
                    
                    <motion.div
                      animate={{
                        x: [0, 10, 0],
                        opacity: [0.5, 1, 0.5],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.3,
                      }}
                      className="absolute -right-12 top-1/2 -translate-y-1/2 hidden md:block"
                    >
                      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="text-white/60">
                        <path d="M10 20 L30 20 M30 20 L24 14 M30 20 L24 26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </motion.div>
                  </motion.div>

                  <motion.div
                    key={`right-${currentScreen}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.5 }}
                    className="hidden md:block"
                  >
                    <WireframeScreen data={screens[(currentScreen + 1) % screens.length]} size="small" />
                  </motion.div>
                </div>
              </div>

              {/* Progress Section */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-center mb-8"
              >
                <div className="relative h-24 sm:h-28 md:h-32 flex items-center justify-center">
                  <motion.h1
                    animate={{ 
                      scale: [1, 1.05, 1],
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: Infinity,
                      repeatType: "reverse",
                    }}
                    className="text-6xl sm:text-7xl md:text-8xl font-light text-white"
                  >
                    <motion.span
                      key={Math.floor(progress / 5) * 5}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ 
                        duration: 0.3,
                        ease: "easeOut"
                      }}
                    >
                      {Math.floor(progress)}%
                    </motion.span>
                  </motion.h1>
                </div>
                
                <motion.p 
                  className="text-sm sm:text-base text-neutral-400 font-light tracking-wider"
                  animate={{ opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {progress < 40 
                    ? 'Initializing...' 
                    : progress < 95 
                      ? retryAttempt > 0 
                        ? 'Retrying 3D Load...' 
                        : 'Loading 3D Experience...'
                      : 'Almost Ready...'}
                </motion.p>
              </motion.div>

              {/* Tips Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="max-w-md text-center space-y-3"
              >
                {/* 3D Model Badge */}
                <motion.div
                  animate={{ 
                    opacity: [0.7, 1, 0.7],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30"
                >
                  <span className="text-lg">🎨</span>
                  <span className="text-xs sm:text-sm font-light text-white">
                    Contains <span className="font-medium text-cyan-400">Interactive 3D Model</span>
                  </span>
                </motion.div>

                {/* Scroll Tip */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="text-xs sm:text-sm text-neutral-500 font-light flex items-center justify-center gap-2"
                >
                  <span className="text-base">💡</span>
                  <span>Scroll <span className="text-neutral-400 font-medium">slowly</span> for best experience</span>
                </motion.p>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Mobile Message Screen */}
        {showMessage && isMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[9999] bg-black flex items-center justify-center px-6"
          >
            <div className="max-w-md text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="w-16 h-16 mx-auto mb-6 border-2 border-white/20 rounded-full flex items-center justify-center"
              >
                <span className="text-2xl">💻</span>
              </motion.div>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-2xl sm:text-3xl font-light text-white mb-4"
              >
                Best on Larger Screens
              </motion.h2>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-sm sm:text-base text-neutral-400 mb-6 leading-relaxed"
              >
                For the ultimate experience with our <span className="text-cyan-400 font-medium">interactive 3D elements</span>, we recommend viewing on a desktop or laptop with a larger screen.
              </motion.p>

              {/* Tips for Mobile */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-white/[0.03] border border-white/10 rounded-xl p-4 mb-8"
              >
                <div className="flex items-start gap-3 text-left mb-3">
                  <span className="text-base mt-0.5">🎨</span>
                  <div>
                    <p className="text-xs sm:text-sm text-neutral-300 font-light">
                      <span className="font-medium text-white">Contains 3D Model:</span> Fully interactive laptop animation
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 text-left">
                  <span className="text-base mt-0.5">💡</span>
                  <div>
                    <p className="text-xs sm:text-sm text-neutral-300 font-light">
                      <span className="font-medium text-white">Pro Tip:</span> Scroll slowly for smooth animations
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                onClick={handleContinue}
                disabled={!loadingComplete}
                className="px-8 py-3 bg-white text-black rounded-full font-medium hover:bg-neutral-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingComplete ? 'Continue Anyway' : 'Loading...'}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const WireframeScreen = ({ data, size }) => {
  const isSmall = size === 'small';
  const width = isSmall ? 120 : 180;
  const height = isSmall ? 90 : 135;

  return (
    <div 
      className="relative border-2 border-white/30 rounded-lg bg-black/50 backdrop-blur-sm"
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-12 h-1 bg-white/20"></div>
      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-16 h-2 bg-white/20 rounded-full"></div>

      <div className="absolute top-2 left-2 flex gap-1">
        <div className="w-1.5 h-1.5 rounded-full bg-white/40"></div>
        <div className="w-1.5 h-1.5 rounded-full bg-white/40"></div>
        <div className="w-1.5 h-1.5 rounded-full bg-white/40"></div>
      </div>

      <div className="p-4 pt-6 h-full">
        {data.lines && (
          <div className="space-y-2">
            {data.lines.map((width, i) => (
              <motion.div
                key={i}
                initial={{ width: 0 }}
                animate={{ width: `${width}%` }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="h-1 bg-white/30 rounded"
              />
            ))}
          </div>
        )}

        {data.blocks && (
          <div className="grid gap-2 h-full" style={{ gridTemplateColumns: data.blocks.includes('sidebar') ? '1fr 2fr' : '1fr' }}>
            {data.blocks.map((block, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className={`bg-white/20 rounded ${block === 'header' ? 'col-span-2 h-4' : ''}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoadingScreen;
