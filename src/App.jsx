import React, { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LoadingScreen from "./components/LoadingScreen";
import { Spotlight } from "./components/spotlight";

import { ShinyText } from "./components/shiny-text";
import {
  Navbar,
  NavBody,
  NavItems,
  MobileNav,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
  NavbarButton,
} from "./components/resizable-navbar";
import GradientLaptop from "./components/GradientLaptop";
import CardSwap from "./components/CardSwap";
import { GoogleGeminiEffect } from "./components/google-gemini-effect";

gsap.registerPlugin(ScrollTrigger);

const MAGNIFY_SCALE = 2;
const FULL_SCREEN_SCALE = 18;
const ROTATION_THRESHOLD = 0.1;
const FAST_ROTATION_MULTIPLIER = 3;

function App() {
  const [loadingComplete, setLoadingComplete] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [hideNavbar, setHideNavbar] = useState(false);

  const heroRef = useRef(null);
  const heroContentRef = useRef(null);
  const textBlurRef = useRef(null);
  const laptopRef = useRef(null);
  const laptopContainerRef = useRef(null);
  const laptopScreenOverlayRef = useRef(null);
  const laptopPage1Ref = useRef(null);
  const laptopPage2Ref = useRef(null);
  const portfolioBlurRef = useRef(null);
  const portfolioContentRef = useRef(null);
  const aboutPageRef = useRef(null);
  const isFacingFrontRef = useRef(false);
  const contactPageRef = useRef(null);





  const navItems = [{ name: "Features", link: "#features" }];

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      ScrollTrigger.refresh();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!loadingComplete) return;

    ScrollTrigger.getAll().forEach((t) => t.kill());

    const timer = setTimeout(() => {
      const mainTimeline = gsap.timeline({
        scrollTrigger: {
          id: 'heroPin',
          trigger: heroRef.current,
          start: "top top",
          end: "+=900%",
          scrub: 1.5,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const laptop = laptopRef.current?.getLaptop?.();
            if (!laptop) return;

            const progress = self.progress;

            // Hide navbar during pages (40%-70%)
            if (progress >= 0.4 && progress < 0.7) {
              setHideNavbar(true);
            } else {
              setHideNavbar(false);
            }

            if (progress < 0.05) {
              laptopRef.current?.setRotating?.(true);
              laptopRef.current?.setFloating?.(true);
              isFacingFrontRef.current = false;
            } else if (progress < 0.2) {
              // Keep rotating
            } else if (progress < 0.4) {
              laptopRef.current?.setRotating?.(false);

              let currentRotation = laptop.rotation.y % (Math.PI * 2);
              if (currentRotation < 0) currentRotation += Math.PI * 2;

              let distanceToFront = currentRotation;
              if (distanceToFront > Math.PI) {
                distanceToFront = Math.PI * 2 - distanceToFront;
              }

              const isFacingFront = Math.abs(distanceToFront) < ROTATION_THRESHOLD;

              if (!isFacingFront) {
                const rotationSpeed = FAST_ROTATION_MULTIPLIER * 0.02;
                if (currentRotation > Math.PI) {
                  laptop.rotation.y += rotationSpeed;
                } else {
                  laptop.rotation.y -= rotationSpeed;
                }
              } else {
                laptop.rotation.y = 0;
                isFacingFrontRef.current = true;
              }
            } else if (progress >= 0.4 && progress < 0.7) {
              laptopRef.current?.setFloating?.(false);
              if (laptop.rotation.y !== 0) {
                laptop.rotation.y = 0;
              }
            } else if (progress >= 0.7) {
              laptopRef.current?.setRotating?.(false);
              laptopRef.current?.setFloating?.(false);
            }
          },
        },
      });

      // ===== HERO CONTENT FADE =====
      mainTimeline.to(
        heroContentRef.current,
        {
          scale: 1.8,
          opacity: 0,
          duration: 0.15,
          ease: "power2.inOut",
        },
        0
      );

      mainTimeline.to(
        textBlurRef.current,
        {
          backdropFilter: "blur(0px)",
          WebkitBackdropFilter: "blur(0px)",
          opacity: 0,
          duration: 0.08,
        },
        0.08
      );

      // ===== LAPTOP MAGNIFY FOR SERVICES =====
      mainTimeline.to(
        laptopContainerRef.current,
        {
          scale: MAGNIFY_SCALE,
          duration: 0.08,
          ease: "steps(1)",
        },
        0.35
      );

      mainTimeline.to(
        laptopContainerRef.current,
        {
          scale: FULL_SCREEN_SCALE,
          duration: 0.08,
          ease: "power2.inOut",
        },
        0.3
      );

      mainTimeline.to(
        laptopScreenOverlayRef.current,
        {
          opacity: 1,
          duration: 0.08,
          ease: "power2.inOut",
        },
        0.3
      );

      // ===== PAGE 1 - SERVICES =====
      mainTimeline.to(
        laptopPage1Ref.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.04,
          ease: "power2.out",
        },
        0.43
      );

      mainTimeline.to({}, { duration: 0.08 }, 0.47);

      mainTimeline.to(
        laptopPage1Ref.current,
        {
          opacity: 0,
          y: -50,
          duration: 0.04,
          ease: "power2.in",
        },
        0.55
      );

      // ===== PAGE 2 - SPECIALTY =====
      mainTimeline.to(
        laptopPage2Ref.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.04,
          ease: "power2.out",
        },
        0.54
      );

      mainTimeline.to({}, { duration: 0.08 }, 0.58);

      mainTimeline.to(
        laptopPage2Ref.current,
        {
          opacity: 0,
          y: -50,
          duration: 0.04,
          ease: "power2.in",
        },
        0.66
      );

      mainTimeline.to(
        laptopScreenOverlayRef.current,
        {
          opacity: 0,
          duration: 0.04,
        },
        0.7
      );

      // ===== UNMAGNIFY LAPTOP =====
      mainTimeline.to(
        laptopContainerRef.current,
        {
          scale: 1,
          duration: 0.08,
          ease: "power2.inOut",
        },
        0.72
      );

      // ===== PORTFOLIO SECTION =====
      mainTimeline.to(
        portfolioBlurRef.current,
        {
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          opacity: 1,
          duration: 0.03,
          ease: "power2.inOut",
        },
        0.75
      );

      mainTimeline.to({}, { duration: 0.03 }, 0.86);

      mainTimeline.to(
        portfolioContentRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.04,
          ease: "power2.out",
        },
        0.77
      );

      // ===== PORTFOLIO STAYS VISIBLE =====
      mainTimeline.to({}, { duration: 0.06 }, 0.8);

      // ===== PORTFOLIO FADES OUT =====
      mainTimeline.to(
        portfolioContentRef.current,
        {
          opacity: 0,
          y: -30,
          scale: 0.98,
          duration: 0.04,
          ease: "power2.in",
        },
        0.83
      );

      mainTimeline.to(
        portfolioBlurRef.current,
        {
          backdropFilter: "blur(0px)",
          WebkitBackdropFilter: "blur(0px)",
          opacity: 0,
          duration: 0.04,
          ease: "power2.in",
        },
        0.83
      );

      // ===== LONG EMPTY SCROLL GAP =====
      mainTimeline.to({}, { duration: 0.03 }, 0.86);

      // ===== ABOUT US ANIMATION STARTS =====

      // 1. Laptop magnify (emphasis)
      mainTimeline.to(
        laptopContainerRef.current,
        {
          scale: 1.4,
          duration: 0.02,
          ease: "power2.out",
        },
        0.96
      );

      // 2. Laptop rotate X-axis SMOOTHLY with scroll (0 to -45 degrees)
      mainTimeline.to(
        {},
        {
          duration: 0.03,
          ease: "power2.inOut",
          onUpdate: function () {
            const progress = this.progress();
            const targetRotation = progress * (-45 * Math.PI / 180);
            laptopRef.current?.setRotationX?.(targetRotation);
          },
        },
        0.97
      );

      // 3. Laptop shifts down AFTER rotation completes
      mainTimeline.to(
        laptopContainerRef.current,
        {
          y: "35vh",
          duration: 0.015,
          ease: "power2.out",
        },
        0.985
      );

      // 4. About page genie animation
      // Stage 1: Scale up from laptop screen
      mainTimeline.fromTo(
        aboutPageRef.current,
        {
          opacity: 0,
          scale: 0.1,
          y: "35vh",
          transformOrigin: "center bottom",
        },
        {
          opacity: 0.5,
          scale: 0.5,
          y: "28vh",
          duration: 0.015,
          ease: "power1.out",
        },
        0.995
      );

      // Stage 2: Continue growing + move to final position
      mainTimeline.to(
        aboutPageRef.current,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.025,
          ease: "elastic.out(0.8, 0.7)",
        },
        1.0
      );

      // ===== ABOUT US EXIT (REVERSE) =====

      // 0. Optional: Add a breathing gap before next section
      mainTimeline.to({}, { duration: 0.04 }, 1.155);

      // 1. About page shrinks back (reverse of Stage 2)
      mainTimeline.to(
        aboutPageRef.current,
        {
          opacity: 0.5,
          scale: 0.5,
          y: "28vh",
          duration: 0.025,
          ease: "power2.in",
        },
        1.05  // Starts at 105% of timeline
      );

      // 2. About page disappears into laptop (reverse of Stage 1)
      mainTimeline.to(
        aboutPageRef.current,
        {
          opacity: 0,
          scale: 0.1,
          y: "35vh",
          duration: 0.015,
          ease: "power1.in",
        },
        1.075  // Right after step 1
      );

      // 3. Laptop shifts back UP (reverse of step 3)
      mainTimeline.to(
        laptopContainerRef.current,
        {
          y: "0vh",  // Back to original position
          duration: 0.015,
          ease: "power2.inOut",
        },
        1.09
      );

      // 4. Laptop rotate BACK to 0 degrees (reverse of step 2)
      mainTimeline.to(
        {},
        {
          duration: 0.03,
          ease: "power2.inOut",
          onUpdate: function () {
            const progress = this.progress();
            const targetRotation = (-45 + (progress * 45)) * (Math.PI / 180);  // -45° → 0°
            laptopRef.current?.setRotationX?.(targetRotation);
          },
        },
        1.105
      );

      // 5. Laptop scale back to normal (reverse of step 1)
      mainTimeline.to(
        laptopContainerRef.current,
        {
          scale: 1,  // Back to original size
          duration: 0.02,
          ease: "power2.inOut",
        },
        1.135
      );

      // ========================================
      // CONTACT PAGE ANIMATION STARTS
      // ========================================

      // 0. Breathing gap before contact
      mainTimeline.to({}, { duration: 0.04 }, 1.155);

      // 1. Blur overlay fades in
      mainTimeline.to(
        textBlurRef.current,
        {
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          opacity: 1,
          duration: 0.02,
          ease: "power2.inOut",
        },
        1.16
      );

      // 2. Laptop rotates slightly for emphasis
      mainTimeline.to(
        laptopContainerRef.current,
        {
          scale: 1.2,
          duration: 0.02,
          ease: "power2.out",
        },
        1.18
      );

      // 3. Contact card appears FROM CENTER (scale up from 0)
      mainTimeline.fromTo(
        contactPageRef.current,
        {
          opacity: 0,
          scale: 0,
          transformOrigin: 'center center',
        },
        {
          opacity: 1,
          scale: 1,
          duration: 0.04,
          ease: "elastic.out(0.8, 0.7)",
        },
        1.2
      );

      // 4. Hold contact page visible
      mainTimeline.to({}, { duration: 0.08 }, 1.24);

      // ========================================
      // CONTACT PAGE EXIT (optional - for footer)
      // ========================================

      // 1. Contact card shrinks back to center
      mainTimeline.to(
        contactPageRef.current,
        {
          opacity: 0,
          scale: 0,
          duration: 0.03,
          ease: "power2.in",
        },
        1.32
      );

      // 2. Fade out blur
      mainTimeline.to(
        textBlurRef.current,
        {
          backdropFilter: 'blur(0px)',
          WebkitBackdropFilter: 'blur(0px)',
          opacity: 0,
          duration: 0.02,
          ease: "power2.inOut",
        },
        1.33
      );

      // 3. Laptop back to normal
      mainTimeline.to(
        laptopContainerRef.current,
        {
          scale: 1,
          duration: 0.02,
          ease: "power2.inOut",
        },
        1.35
      );

      // 4. Final gap for footer or end
      mainTimeline.to({}, { duration: 0.03 }, 1.37);

    }, 500);



    return () => {
      clearTimeout(timer);
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [isMobile, loadingComplete]);

  if (!loadingComplete) {
    return <LoadingScreen onLoadComplete={() => setLoadingComplete(true)} />;
  }

  return (

    <div className="bg-black text-white antialiased min-h-screen w-screen overflow-x-hidden">
      <style jsx>{`
      @media (max-width: 767px) {
        .mobile-show {
          opacity: 1 !important;
          pointer-events: auto !important;
          visibility: visible !important;
        }
      }
    `}</style>
      <Navbar hideOnPages={hideNavbar}>
        <NavBody>
          <div className="hidden md:flex items-center justify-between w-full py-3 lg:py-4">
            <a href="#" className="relative text-sm lg:text-base font-semibold whitespace-nowrap group tracking-wider">
              <span className="relative text-white">EVERLINE STUDIOS</span>
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white group-hover:w-full transition-all duration-500"></span>
            </a>
            <NavItems items={navItems} />
            <NavbarButton href="#features" variant="primary">
              Get Started
            </NavbarButton>
          </div>

          <MobileNav visible={true}>
            <MobileNavHeader>
              <a href="#" className="text-[10px] xs:text-xs sm:text-sm font-semibold text-white tracking-wide sm:tracking-wider">
                EVERLINE STUDIOS
              </a>
              <MobileNavToggle
                isOpen={mobileMenuOpen}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              />
            </MobileNavHeader>
          </MobileNav>
        </NavBody>

        <MobileNavMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)}>
          {navItems.map((item, index) => (
            <a
              key={index}
              href={item.link}
              onClick={() => setMobileMenuOpen(false)}
              className="text-neutral-300 hover:text-white transition-colors text-sm font-medium block py-2"
            >
              {item.name}
            </a>
          ))}
          <NavbarButton href="#features" variant="primary" className="w-full text-center mt-4">
            Get Started
          </NavbarButton>
        </MobileNavMenu>
      </Navbar>

      <section
        ref={heroRef}
        className="relative min-h-screen w-full bg-black flex items-center justify-center antialiased overflow-hidden"
      >
        <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="white" />

        <div className="absolute top-20 left-20 w-72 md:w-96 h-72 md:h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-72 md:w-96 h-72 md:h-96 bg-white/[0.02] rounded-full blur-3xl"></div>

        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

        <div className="relative z-10 w-full min-h-screen flex items-center justify-center px-4 sm:px-6 md:px-8 py-24">
          <div
            ref={laptopContainerRef}
            className="absolute inset-0 flex items-center justify-center will-change-transform"
            style={{ transformStyle: "preserve-3d", perspective: "1200px" }}
          >
            <div className="w-full max-w-xs sm:max-w-sm md:max-w-2xl h-auto md:h-[500px] flex items-center justify-center">
              <GradientLaptop ref={laptopRef} />
            </div>
          </div>

          <div
            ref={laptopScreenOverlayRef}
            className="fixed inset-0 bg-black opacity-0 pointer-events-none"
            style={{ zIndex: 90 }}
          ></div>

          {/* PAGE 1 - SERVICES */}
          <div
            ref={laptopPage1Ref}
            className="fixed inset-0 flex items-center justify-center opacity-0 translate-y-10 pointer-events-none px-3 sm:px-6 md:px-12 lg:px-20 overflow-hidden"
            style={{ zIndex: 100 }}
          >
            <div className="max-w-6xl w-full py-6 sm:py-10">
              <div className="text-center mb-6 sm:mb-10">
                <div className="flex items-center justify-center space-x-2 sm:space-x-4 mb-3 sm:mb-5">
                  <div className="w-6 sm:w-12 h-[1px] bg-gradient-to-r from-transparent to-white"></div>
                  <span className="text-[8px] sm:text-xs font-light tracking-[0.2em] text-neutral-400 uppercase">
                    What We Offer
                  </span>
                  <div className="w-6 sm:w-12 h-[1px] bg-gradient-to-l from-transparent to-white"></div>
                </div>

                <h2 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-light text-white tracking-tight leading-tight mb-2 sm:mb-3">
                  Our Services
                </h2>

                <p className="text-[10px] sm:text-sm md:text-base font-light text-neutral-300 max-w-xl mx-auto">
                  Premium web solutions crafted for modern businesses
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5 md:gap-6">
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-lg sm:rounded-xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
                  <div className="relative bg-white/[0.02] backdrop-blur-sm border border-white/10 rounded-lg sm:rounded-xl p-3 sm:p-5 md:p-6 hover:border-white/20 transition-all duration-300">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 border border-white/20 rounded-full flex items-center justify-center mb-3 sm:mb-4 bg-white/5">
                      <span className="text-sm sm:text-base font-light text-cyan-400">3D</span>
                    </div>
                    <h3 className="text-sm sm:text-lg md:text-xl font-light text-white mb-1.5 sm:mb-3">
                      3D Model Integration
                    </h3>
                    <p className="text-[10px] sm:text-xs md:text-sm font-light text-neutral-400 leading-relaxed">
                      Immersive 3D experiences with smooth parallax effects
                    </p>
                  </div>
                </div>

                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-lg sm:rounded-xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
                  <div className="relative bg-white/[0.02] backdrop-blur-sm border border-white/10 rounded-lg sm:rounded-xl p-3 sm:p-5 md:p-6 hover:border-white/20 transition-all duration-300">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 border border-white/20 rounded-full flex items-center justify-center mb-3 sm:mb-4 bg-white/5">
                      <span className="text-sm sm:text-base font-light text-emerald-400">⚡</span>
                    </div>
                    <h3 className="text-sm sm:text-lg md:text-xl font-light text-white mb-1.5 sm:mb-3">
                      Smooth Animations
                    </h3>
                    <p className="text-[10px] sm:text-xs md:text-sm font-light text-neutral-400 leading-relaxed">
                      Butter-smooth React scroll animations
                    </p>
                  </div>
                </div>

                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-lg sm:rounded-xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
                  <div className="relative bg-white/[0.02] backdrop-blur-sm border border-white/10 rounded-lg sm:rounded-xl p-3 sm:p-5 md:p-6 hover:border-white/20 transition-all duration-300">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 border border-white/20 rounded-full flex items-center justify-center mb-3 sm:mb-4 bg-white/5">
                      <span className="text-sm sm:text-base font-light text-purple-400">✦</span>
                    </div>
                    <h3 className="text-sm sm:text-lg md:text-xl font-light text-white mb-1.5 sm:mb-3">
                      Premium UI Design
                    </h3>
                    <p className="text-[10px] sm:text-xs md:text-sm font-light text-neutral-400 leading-relaxed">
                      No AI templates, pure craftsmanship
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PAGE 2 - SPECIALTY */}
          <div
            ref={laptopPage2Ref}
            className="fixed inset-0 flex items-center justify-center opacity-0 translate-y-10 pointer-events-none px-3 sm:px-6 md:px-12 lg:px-20 overflow-hidden"
            style={{ zIndex: 100 }}
          >
            <div className="max-w-6xl w-full py-6 sm:py-10">
              <div className="text-center mb-6 sm:mb-10">
                <div className="flex items-center justify-center space-x-2 sm:space-x-4 mb-3 sm:mb-5">
                  <div className="w-6 sm:w-12 h-[1px] bg-gradient-to-r from-transparent to-white"></div>
                  <span className="text-[8px] sm:text-xs font-light tracking-[0.2em] text-neutral-400 uppercase">
                    Why Choose Us
                  </span>
                  <div className="w-6 sm:w-12 h-[1px] bg-gradient-to-l from-transparent to-white"></div>
                </div>

                <h2 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-light text-white tracking-tight leading-tight mb-2 sm:mb-3">
                  Our Specialty
                </h2>

                <p className="text-[10px] sm:text-sm md:text-base font-light text-neutral-300 max-w-xl mx-auto">
                  What makes us different in the digital landscape
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:gap-5">
                <div className="relative group overflow-hidden rounded-lg sm:rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
                  <div className="absolute inset-0 bg-gradient-to-l from-black via-black/60 to-transparent z-10"></div>
                  <img
                    src="/cards/4.png"
                    alt="Modern UI"
                    className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="relative z-20 p-3 sm:p-5 md:p-7 min-h-[120px] sm:min-h-[180px] md:min-h-[220px] flex flex-col justify-end">
                    <h3 className="text-xs sm:text-lg md:text-2xl font-light text-white mb-1 sm:mb-2">
                      Handcrafted Excellence
                    </h3>
                    <p className="text-[8px] sm:text-xs md:text-sm font-light text-neutral-300 leading-relaxed">
                      No AI-generated templates
                    </p>
                  </div>
                </div>

                <div className="relative group overflow-hidden rounded-lg sm:rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
                  <div className="absolute inset-0 bg-gradient-to-l from-black via-black/60 to-transparent z-10"></div>
                  <img
                    src="/cards/2.png"
                    alt="Growth"
                    className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="relative z-20 p-3 sm:p-5 md:p-7 min-h-[120px] sm:min-h-[180px] md:min-h-[220px] flex flex-col justify-end">
                    <h3 className="text-xs sm:text-lg md:text-2xl font-light text-white mb-1 sm:mb-2">
                      Performance Driven
                    </h3>
                    <p className="text-[8px] sm:text-xs md:text-sm font-light text-neutral-300 leading-relaxed">
                      Beautiful yet optimized
                    </p>
                  </div>
                </div>

                <div className="relative group overflow-hidden rounded-lg sm:rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
                  <div className="absolute inset-0 bg-gradient-to-l from-black via-black/60 to-transparent z-10"></div>
                  <img
                    src="/cards/clean-dashboard.png"
                    alt="Dashboard"
                    className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="relative z-20 p-3 sm:p-5 md:p-7 min-h-[120px] sm:min-h-[180px] md:min-h-[220px] flex flex-col justify-end">
                    <h3 className="text-xs sm:text-lg md:text-2xl font-light text-white mb-1 sm:mb-2">
                      Data-Driven Design
                    </h3>
                    <p className="text-[8px] sm:text-xs md:text-sm font-light text-neutral-300 leading-relaxed">
                      Backed by user insights
                    </p>
                  </div>
                </div>

                <div className="relative group overflow-hidden rounded-lg sm:rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
                  <div className="absolute inset-0 bg-gradient-to-l from-black via-black/60 to-transparent z-10"></div>
                  <img
                    src="/cards/3.png"
                    alt="Support"
                    className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="relative z-20 p-3 sm:p-5 md:p-7 min-h-[120px] sm:min-h-[180px] md:min-h-[220px] flex flex-col justify-end">
                    <h3 className="text-xs sm:text-lg md:text-2xl font-light text-white mb-1 sm:mb-2">
                      Affordable Premium
                    </h3>
                    <p className="text-[8px] sm:text-xs md:text-sm font-light text-neutral-300 leading-relaxed">
                      Luxury without the price
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          

          {/* PORTFOLIO CONTENT */}
          <div
            ref={portfolioContentRef}
            className="absolute inset-0 flex items-center justify-center opacity-0 pointer-events-none z-10 px-2 sm:px-6 md:px-12 lg:px-20 overflow-y-auto max-h-screen"
            style={{ zIndex: 50 }}
          >

            <div className="max-w-6xl w-full py-10 sm:py-16 md:py-20">
              <div className="relative group">
                <div className="absolute -inset-6 bg-gradient-to-br from-cyan-500/20 via-blue-500/10 to-purple-500/20 rounded-3xl blur-3xl opacity-60 group-hover:opacity-100 transition-opacity duration-500"></div>

                <div className="relative bg-white/[0.03] backdrop-blur-xl border-2 border-white/20 rounded-3xl p-8 sm:p-10 md:p-12 overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 pointer-events-none"></div>

                  <div className="relative">
                    <div className="text-center mb-10 sm:mb-14">
                      <div className="flex items-center justify-center space-x-4 mb-5">
                        <div className="w-12 sm:w-16 h-[1px] bg-gradient-to-r from-transparent to-white"></div>
                        <span className="text-xs sm:text-sm font-light tracking-[0.3em] text-neutral-400 uppercase">
                          Our Work
                        </span>
                        <div className="w-12 sm:w-16 h-[1px] bg-gradient-to-l from-transparent to-white"></div>
                      </div>
                      <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-white mb-4">
                        Featured Projects
                      </h2>
                      <p className="text-neutral-400 text-sm sm:text-base">
                        Showcasing our latest work
                      </p>
                    </div>

                    <div className="space-y-16 sm:space-y-20">
                      {/* PROJECT 1 - Panda Skill School */}
                      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                        <div className="order-2 lg:order-1 space-y-6">
                          <div>
                            <h3 className="text-2xl sm:text-3xl md:text-4xl font-light text-white mb-3">
                              Panda Skill School
                            </h3>
                            <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
                              Interactive learning platform for creative professionals. Features course management, progress tracking, and modern responsive design.
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <span className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white/5 border border-white/10 rounded-full text-neutral-300 text-xs sm:text-sm backdrop-blur-sm hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                              React
                            </span>
                            <span className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white/5 border border-white/10 rounded-full text-neutral-300 text-xs sm:text-sm backdrop-blur-sm hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                              Tailwind CSS
                            </span>
                            <span className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white/5 border border-white/10 rounded-full text-neutral-300 text-xs sm:text-sm backdrop-blur-sm hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                              Framer Motion
                            </span>
                          </div>

                          <a
                            href="https://pandaskillschool.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-transparent border-2 border-white text-white rounded-full font-medium hover:bg-white hover:text-black transition-all duration-300 text-sm sm:text-base group"
                          >
                            View Live Demo
                            <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
                          </a>
                        </div>

                        <div className="order-1 lg:order-2">
                          <CardSwap
                            images={[
                              '/cards/2.png',
                              '/cards/3.png',
                              '/cards/4.png'
                            ]}
                            interval={3500}
                          />
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="flex items-center justify-center py-4">
                        <div className="w-full max-w-md h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                      </div>

                      {/* PROJECT 2 - Nexus E-Commerce */}
                      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                        <div className="order-1">
                          <CardSwap
                            images={[
                              '/cards/clean-dashboard.png',
                              '/cards/3.png',
                              '/cards/4.png'
                            ]}
                            interval={3500}
                          />
                        </div>

                        <div className="order-2 space-y-6">
                          <div>
                            <h3 className="text-2xl sm:text-3xl md:text-4xl font-light text-white mb-3">
                              Nexus E-Commerce
                            </h3>
                            <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
                              Full-featured e-commerce storefront with product showcase, shopping cart, and seamless checkout flow. Built with modern web standards.
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <span className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white/5 border border-white/10 rounded-full text-neutral-300 text-xs sm:text-sm backdrop-blur-sm hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                              React
                            </span>
                            <span className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white/5 border border-white/10 rounded-full text-neutral-300 text-xs sm:text-sm backdrop-blur-sm hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                              Tailwind CSS
                            </span>
                            <span className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white/5 border border-white/10 rounded-full text-neutral-300 text-xs sm:text-sm backdrop-blur-sm hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                              Node.js
                            </span>
                          </div>

                          <a
                            href="https://nexusecommerce-webcraft.netlify.app/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-transparent border-2 border-white text-white rounded-full font-medium hover:bg-white hover:text-black transition-all duration-300 text-sm sm:text-base group"
                          >
                            View Live Demo
                            <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ABOUT US PAGE */}
          <div
            ref={aboutPageRef}
            className="absolute inset-0 flex items-center justify-center opacity-0 pointer-events-none z-30 px-2 sm:px-6 md:px-12 lg:px-16 overflow-y-auto max-h-screen w-[95vw] mx-auto left-1/2 -translate-x-1/2"
            style={{ zIndex: 90, transformStyle: 'preserve-3d' }}
          >

            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-white/20 via-blue-200/30 to-white/20 rounded-2xl blur-sm"></div>
              <div className="absolute -inset-0.5 bg-gradient-to-br from-white/40 via-blue-100/20 to-white/40 rounded-2xl"></div>
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-2xl"></div>

              <div className="relative bg-[#1a1a1a] rounded-2xl p-6 sm:p-10 md:p-12 lg:p-16 shadow-2xl overflow-hidden">
                <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
                <div className="absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>

                <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-white/30 rounded-tl-lg"></div>
                <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-white/30 rounded-tr-lg"></div>
                <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-white/30 rounded-bl-lg"></div>
                <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-white/30 rounded-br-lg"></div>

                <div className="relative z-10 space-y-8 sm:space-y-10">
                  {/* Header */}
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-4 mb-6">
                      <div className="w-12 sm:w-16 h-[1px] bg-gradient-to-r from-transparent to-white"></div>
                      <span className="text-xs sm:text-sm font-light tracking-[0.3em] text-neutral-400 uppercase">
                        About Us
                      </span>
                      <div className="w-12 sm:w-16 h-[1px] bg-gradient-to-l from-transparent to-white"></div>
                    </div>

                    <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-white mb-4 sm:mb-6">
                      Who We Are
                    </h2>

                    <p className="text-neutral-300 text-sm sm:text-base md:text-lg max-w-3xl mx-auto leading-relaxed">
                      We're a creative studio specializing in <span className="text-white font-medium">3D-driven web experiences</span>.
                      From concept to launch, we craft digital products that captivate, perform, and convert.
                    </p>
                  </div>

                  {/* Philosophy */}
                  <div className="max-w-4xl mx-auto text-center">
                    <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
                      No templates. No shortcuts. Just <span className="text-white">precision-engineered websites</span> built
                      with React, Three.js, and GSAP ScrollTrigger. Every project is handcrafted with performance,
                      purpose, and pixel-perfect attention to detail.
                    </p>
                  </div>

                  {/* What We Do - Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative bg-white/[0.03] border border-white/10 rounded-xl p-4 sm:p-6 hover:border-white/20 transition-all duration-300">
                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 border border-white/20 rounded-lg flex items-center justify-center bg-white/5 flex-shrink-0">
                            <span className="text-lg sm:text-xl text-cyan-400">3D</span>
                          </div>
                          <div>
                            <h3 className="text-base sm:text-lg font-light text-white mb-2">3D Integration</h3>
                            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                              Real-time 3D models that bring depth and life to every project
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative bg-white/[0.03] border border-white/10 rounded-xl p-4 sm:p-6 hover:border-white/20 transition-all duration-300">
                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 border border-white/20 rounded-lg flex items-center justify-center bg-white/5 flex-shrink-0">
                            <span className="text-lg sm:text-xl text-emerald-400">⚡</span>
                          </div>
                          <div>
                            <h3 className="text-base sm:text-lg font-light text-white mb-2">Scroll Magic</h3>
                            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                              Cinematic scroll-based animations using GSAP ScrollTrigger
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative bg-white/[0.03] border border-white/10 rounded-xl p-4 sm:p-6 hover:border-white/20 transition-all duration-300">
                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 border border-white/20 rounded-lg flex items-center justify-center bg-white/5 flex-shrink-0">
                            <span className="text-lg sm:text-xl text-purple-400">✨</span>
                          </div>
                          <div>
                            <h3 className="text-base sm:text-lg font-light text-white mb-2">60fps Always</h3>
                            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                              Optimized for performance without sacrificing visual quality
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative bg-white/[0.03] border border-white/10 rounded-xl p-4 sm:p-6 hover:border-white/20 transition-all duration-300">
                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 border border-white/20 rounded-lg flex items-center justify-center bg-white/5 flex-shrink-0">
                            <span className="text-lg sm:text-xl text-cyan-400">☁️</span>
                          </div>
                          <div>
                            <h3 className="text-base sm:text-lg font-light text-white mb-2">Serverless Backend</h3>
                            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                              Firebase & Appwrite integration with one-click Google Auth
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Why Serverless - Highlight */}
                  <div className="max-w-3xl mx-auto">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-cyan-500/10 to-white/5 rounded-xl blur-xl"></div>
                      <div className="relative bg-white/[0.02] border border-white/10 rounded-xl p-4 sm:p-6">
                        <div className="flex items-start space-x-3 sm:space-x-4">
                          <span className="text-2xl sm:text-3xl">🔥</span>
                          <div>
                            <h4 className="text-sm sm:text-base font-medium text-white mb-2">Modern Cloud-Native Architecture</h4>
                            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed mb-3">
                              We leverage <span className="text-cyan-400">Firebase</span> and <span className="text-pink-400">Appwrite</span> for
                              serverless backend solutionsâ€”giving you instant scalability, real-time data sync, and seamless
                              Google authentication. No server management overhead, just results.
                            </p>
                            <div className="flex flex-wrap gap-2 text-xs">
                              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-300">Instant OAuth</span>
                              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-300">Real-time Sync</span>
                              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-300">Auto-scaling</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tech Stack with Logos */}
                  <div className="w-full py-8">
                    <div className="text-center mb-8">
                      <div className="flex items-center justify-center space-x-4 mb-4">
                        <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-white/40"></div>
                        <span className="text-xs font-light tracking-[0.3em] text-neutral-400 uppercase">
                          Our Tech Stack
                        </span>
                        <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-white/40"></div>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-light text-white mb-3">
                        Built with Modern Tools
                      </h3>
                      <p className="text-sm text-neutral-400 max-w-2xl mx-auto">
                        Industry-leading technologies for exceptional performance
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
                      {/* React */}
                      <div className="bg-white/[0.03] border border-white/10 rounded-lg p-4 text-center hover:border-white/20 transition-all group">
                        <div className="flex justify-center mb-2">
                          <svg className="w-8 h-8 text-[#61DAFB] group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 10.11c1.03 0 1.87.84 1.87 1.89 0 1-.84 1.85-1.87 1.85S10.13 13 10.13 12c0-1.05.84-1.89 1.87-1.89M7.37 20c.63.38 2.01-.2 3.6-1.7-.52-.59-1.03-1.23-1.51-1.9a22.7 22.7 0 0 1-2.4-.36c-.51 2.14-.32 3.61.31 3.96m.71-5.74l-.29-.51c-.11.29-.22.58-.29.86.27.06.57.11.88.16l-.3-.51m6.54-.76l.81-1.5-.81-1.5c-.3-.53-.62-1-.91-1.47C13.17 9 12.6 9 12 9s-1.17 0-1.71.03c-.29.47-.61.94-.91 1.47L8.57 12l.81 1.5c.3.53.62 1 .91 1.47.54.03 1.11.03 1.71.03s1.17 0 1.71-.03c.29-.47.61-.94.91-1.47M12 6.78c-.19.22-.39.45-.59.72h1.18c-.2-.27-.4-.5-.59-.72m0 10.44c.19-.22.39-.45.59-.72h-1.18c.2.27.4.5.59.72M16.62 4c-.62-.38-2 .2-3.59 1.7.52.59 1.03 1.23 1.51 1.9.82.08 1.63.2 2.4.36.51-2.14.32-3.61-.32-3.96m-.7 5.74l.29.51c.11-.29.22-.58.29-.86-.27-.06-.57-.11-.88-.16l.3.51m1.45-7.05c1.47.84 1.63 3.05 1.01 5.63 2.54.75 4.37 1.99 4.37 3.68s-1.83 2.93-4.37 3.68c.62 2.58.46 4.79-1.01 5.63-1.46.84-3.45-.12-5.37-1.95-1.92 1.83-3.91 2.79-5.38 1.95-1.46-.84-1.62-3.05-1-5.63-2.54-.75-4.37-1.99-4.37-3.68s1.83-2.93 4.37-3.68c-.62-2.58-.46-4.79 1-5.63 1.47-.84 3.46.12 5.38 1.95 1.92-1.83 3.91-2.79 5.37-1.95M17.08 12c.34.75.64 1.5.89 2.26 2.1-.63 3.28-1.53 3.28-2.26s-1.18-1.63-3.28-2.26c-.25.76-.55 1.51-.89 2.26M6.92 12c-.34-.75-.64-1.5-.89-2.26-2.1.63-3.28 1.53-3.28 2.26s1.18 1.63 3.28 2.26c.25-.76.55-1.51.89-2.26m9 2.26l-.3.51c.31-.05.61-.10.88-.16-.07-.28-.18-.57-.29-.86l-.29.51m-2.89 4.04c1.59 1.5 2.97 2.08 3.59 1.7.64-.35.83-1.82.32-3.96-.77.16-1.58.28-2.4.36-.48.67-.99 1.31-1.51 1.9M8.08 9.74l.3-.51c-.31.05-.61.10-.88.16.07.28.18.57.29.86l.29-.51m2.89-4.04C9.38 4.2 8 3.62 7.37 4c-.63.35-.82 1.82-.31 3.96a22.7 22.7 0 0 1 2.4-.36c.48-.67.99-1.31 1.51-1.9z" />
                          </svg>
                        </div>
                        <p className="text-sm text-white font-medium">React</p>
                        <p className="text-xs text-neutral-500 mt-1">UI Library</p>
                      </div>

                      {/* Three.js */}
                      <div className="bg-white/[0.03] border border-white/10 rounded-lg p-4 text-center hover:border-white/20 transition-all group">
                        <div className="flex justify-center mb-2">
                          <svg className="w-8 h-8 text-white group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M.38 0a.268.268 0 0 0-.256.332l2.894 11.716a.268.268 0 0 0 .01.04l2.89 11.708a.268.268 0 0 0 .447.128L23.802 7.15a.268.268 0 0 0-.112-.45l-5.784-1.667a.268.268 0 0 0-.123-.035L6.38 1.715a.268.268 0 0 0-.144-.04L.456.01A.268.268 0 0 0 .38 0z" />
                          </svg>
                        </div>
                        <p className="text-sm text-white font-medium">Three.js</p>
                        <p className="text-xs text-neutral-500 mt-1">3D Graphics</p>
                      </div>

                      {/* GSAP */}
                      <div className="bg-white/[0.03] border border-white/10 rounded-lg p-4 text-center hover:border-white/20 transition-all group">
                        <div className="flex justify-center mb-2">
                          <svg className="w-8 h-8 text-[#88CE02] group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 22.5C6.201 22.5 1.5 17.799 1.5 12S6.201 1.5 12 1.5 22.5 6.201 22.5 12 17.799 22.5 12 22.5z" />
                            <path d="M12 6c-3.309 0-6 2.691-6 6s2.691 6 6 6 6-2.691 6-6-2.691-6-6-6zm0 10.5c-2.481 0-4.5-2.019-4.5-4.5S9.519 7.5 12 7.5s4.5 2.019 4.5 4.5-2.019 4.5-4.5 4.5z" />
                          </svg>
                        </div>
                        <p className="text-sm text-white font-medium">GSAP</p>
                        <p className="text-xs text-neutral-500 mt-1">Animation</p>
                      </div>

                      {/* Tailwind */}
                      <div className="bg-white/[0.03] border border-white/10 rounded-lg p-4 text-center hover:border-white/20 transition-all group">
                        <div className="flex justify-center mb-2">
                          <svg className="w-8 h-8 text-[#06B6D4] group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z" />
                          </svg>
                        </div>
                        <p className="text-sm text-white font-medium">Tailwind</p>
                        <p className="text-xs text-neutral-500 mt-1">Styling</p>
                      </div>

                      {/* Framer Motion */}
                      <div className="bg-white/[0.03] border border-white/10 rounded-lg p-4 text-center hover:border-white/20 transition-all group">
                        <div className="flex justify-center mb-2">
                          <svg className="w-8 h-8 text-[#0055FF] group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z" />
                          </svg>
                        </div>
                        <p className="text-sm text-white font-medium">Framer</p>
                        <p className="text-xs text-neutral-500 mt-1">Motion</p>
                      </div>

                      {/* Vite */}
                      <div className="bg-white/[0.03] border border-white/10 rounded-lg p-4 text-center hover:border-white/20 transition-all group">
                        <div className="flex justify-center mb-2">
                          <svg className="w-8 h-8 text-[#646CFF] group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M14.746.094L12.004 9.15l-2.742-9.056-8.215 2.49 10.015 12.742L8.12 24l13.845-4.2L24 7.567z" />
                          </svg>
                        </div>
                        <p className="text-sm text-white font-medium">Vite</p>
                        <p className="text-xs text-neutral-500 mt-1">Build Tool</p>
                      </div>

                      {/* Firebase */}
                      <div className="bg-white/[0.03] border border-white/10 rounded-lg p-4 text-center hover:border-white/20 transition-all group">
                        <div className="flex justify-center mb-2">
                          <svg className="w-8 h-8 text-[#FFCA28] group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M3.89 15.672L6.255.461A.542.542 0 0 1 7.27.288l2.543 4.771zm16.794 3.692l-2.25-14a.54.54 0 0 0-.919-.295L3.316 19.365l7.856 4.427a1.621 1.621 0 0 0 1.588 0zM14.3 7.147l-1.82-3.482a.542.542 0 0 0-.96 0L3.53 17.984z" />
                          </svg>
                        </div>
                        <p className="text-sm text-white font-medium">Firebase</p>
                        <p className="text-xs text-neutral-500 mt-1">Backend</p>
                      </div>

                      {/* Appwrite */}
                      <div className="bg-white/[0.03] border border-white/10 rounded-lg p-4 text-center hover:border-white/20 transition-all group">
                        <div className="flex justify-center mb-2">
                          <svg className="w-8 h-8 text-[#F02E65] group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M13.153 11.007q.279-.013.556-.013c5.445 0 9.885 4.44 9.885 9.885h-3.153c0-3.712-3.019-6.732-6.732-6.732q-.273 0-.543.014c.346.626.543 1.343.543 2.109 0 2.447-1.984 4.43-4.431 4.43-2.448 0-4.432-1.983-4.432-4.43 0-2.448 1.984-4.432 4.432-4.432a4.4 4.4 0 0 1 2.012.484q.005-.314.044-.622a6.6 6.6 0 0 0-2.056-.329c-3.712 0-6.731 3.02-6.731 6.732s3.019 6.731 6.731 6.731 6.732-3.019 6.732-6.731a6.7 6.7 0 0 0-.857-3.296M9.278 0a4.432 4.432 0 1 0 0 8.863 4.432 4.432 0 0 0 0-8.863m0 6.731a2.3 2.3 0 1 1 0-4.598 2.3 2.3 0 0 1 0 4.598" />
                          </svg>
                        </div>
                        <p className="text-sm text-white font-medium">Appwrite</p>
                        <p className="text-xs text-neutral-500 mt-1">Backend</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CONTACT PAGE */}
          <div
            ref={contactPageRef}
            className="absolute top-20 left-1/2 -translate-x-1/2 w-[90vw] max-w-4xl opacity-0 pointer-events-none z-20 mx-auto"

            style={{ zIndex: 80, transformStyle: 'preserve-3d' }}
          >


            <div className="relative">
              {/* Outer glow */}
              <div className="absolute -inset-1 bg-gradient-to-r from-white/20 via-blue-200/30 to-white/20 rounded-2xl blur-sm"></div>

              {/* Middle glow */}
              <div className="absolute -inset-0.5 bg-gradient-to-br from-white/40 via-blue-100/20 to-white/40 rounded-2xl"></div>

              {/* Subtle gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-2xl"></div>

              {/* Main card */}
              <div className="relative bg-[#1a1a1a] rounded-2xl p-6 sm:p-10 md:p-12 lg:p-16 shadow-2xl overflow-hidden">

                {/* Top and bottom lines */}
                <div className="absolute top-0 left-14 right-14 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
                <div className="absolute bottom-0 left-14 right-14 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>

                {/* Corner decorations */}
                <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-white/30 rounded-tl-lg"></div>
                <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-white/30 rounded-tr-lg"></div>
                <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-white/30 rounded-bl-lg"></div>
                <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-white/30 rounded-br-lg"></div>

                {/* Content */}
                <div className="relative z-10 text-center">

                  {/* Header */}
                  <div className="flex items-center justify-center space-x-4 mb-6">
                    <div className="w-12 sm:w-16 h-[1px] bg-gradient-to-r from-transparent to-white"></div>
                    <span className="text-xs sm:text-sm font-light tracking-[0.3em] text-neutral-400 uppercase">
                      Get In Touch
                    </span>
                    <div className="w-12 sm:w-16 h-[1px] bg-gradient-to-l from-transparent to-white"></div>
                  </div>

                  <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-white mb-4 sm:mb-6">
                    Contact Us
                  </h2>

                  <p className="text-neutral-300 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                    Let's create something extraordinary together.
                  </p>
                  <div className="mt-[1px] scale-100 sm:scale-110 md:scale-125 lg:scale-150">
                    <GoogleGeminiEffect />
                  </div>

                </div>
              </div>
            </div>
          </div>


          <div
            ref={textBlurRef}
            className="fixed inset-0 backdrop-blur-[6px] bg-black/20 pointer-events-none"
            style={{ zIndex: 60 }}
          ></div>

          <div
            ref={heroContentRef}
            className="relative flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8 md:space-y-10 px-4 mx-auto w-full max-w-5xl z-[70] block"
            style={{ minHeight: "60vh" }}
          >
            <div className="relative space-y-4 md:space-y-5 w-full overflow-visible">
              <h1 className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-light text-white leading-[1.15] tracking-tighter py-2 sm:py-4">
                EVERLINE
                <br />
                <span className="font-extralight tracking-wider">STUDIOS</span>
              </h1>
              <div className="w-24 xs:w-32 sm:w-40 md:w-48 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent mx-auto"></div>
            </div>

            <h2 className="text-base xs:text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-extralight text-neutral-200 leading-relaxed max-w-3xl tracking-wide px-2">
              Crafting digital excellence through{" "}
              <span className="font-light text-white italic">precision</span> and{" "}
              <span className="font-light text-white italic">innovation</span>
            </h2>

            <div className="font-light text-xs xs:text-sm sm:text-base md:text-lg text-neutral-400 max-w-2xl leading-loose tracking-wide px-2">
              <ShinyText className="text-neutral-300">
                Where minimalist design meets cutting-edge technology.
                <br className="hidden sm:block" />
                Transforming visions into extraordinary digital realities.
              </ShinyText>
            </div>
          </div>
        </div>
      </section>


    </div>
  );
}

export default App;