import { useEffect, useRef, useState, useCallback, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Terminal from './components/Terminal';
import Education from './components/Education';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Logs from './components/Logs';
import Contact from './components/Contact';
import ActionDock from './components/ActionDock';
import Preloader from './components/Preloader';
import ScrollCue from './components/ScrollCue';
import CustomCursor from './components/utils/CustomCursor';
import { ThemeProvider } from './context/ThemeContext';
import { MotionProvider, useMotion } from './context/MotionContext';
import { TOTAL_SCROLL_VH } from './motion/cinemaConfig';
import './App.css';

const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));

function CinemaScene({ id, fullBleed = false, className = '', children }) {
  return (
    <div
      data-cinema-scene={id}
      className={`absolute inset-0 w-full h-full flex flex-col items-center overflow-hidden ${
        fullBleed ? 'justify-center' : 'px-5 sm:px-6 md:px-12 pt-[84px] pb-[100px]'
      } ${className}`}
    >
      <div
        className={`w-full flex flex-col justify-center ${
          fullBleed ? 'h-full' : 'max-w-[1440px] mx-auto my-auto'
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function PortfolioShell({ onOpenProjects }) {
  const { cinemaMode, registerCinemaElements } = useMotion();
  const trackRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    registerCinemaElements(trackRef.current, stageRef.current);
  }, [cinemaMode, registerCinemaElements]);

  return (
    <div className="app">
      <Preloader />
      <div className="telemetry-grid-bg" data-camera-backdrop></div>
      <CustomCursor />
      <Navbar />

      {cinemaMode ? (
        /* DESKTOP SINGLE-STAGE 3D CINEMA VIEWPORT (strictly one section at a time) */
        <>
          <div
            ref={trackRef}
            id="cinema-track"
            style={{ height: `${TOTAL_SCROLL_VH}vh` }}
            className="w-full relative pointer-events-none"
            aria-hidden="true"
          />
          <main
            ref={stageRef}
            id="cinema-stage"
            className="fixed inset-0 z-10 w-screen h-screen overflow-hidden bg-transparent"
          >
            <CinemaScene id="about">
              <Hero />
            </CinemaScene>

            <CinemaScene id="terminal">
              <Terminal />
            </CinemaScene>

            <CinemaScene id="education">
              <Education />
            </CinemaScene>

            <CinemaScene id="projects" className="!pt-[74px] !pb-[96px]">
              <Projects onOpenProjects={onOpenProjects} />
            </CinemaScene>

            <CinemaScene id="skills" fullBleed>
              <Skills />
            </CinemaScene>

            <CinemaScene id="logs" className="bg-[#050505]">
              <Logs />
            </CinemaScene>

            <CinemaScene id="contact" className="bg-[#050505] border-b border-[#00ADD8]/25">
              <Contact />
            </CinemaScene>
          </main>
        </>
      ) : (
        /* MOBILE / TABLET / REDUCED-MOTION CLEAN VERTICAL FLOW */
        <main className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 pt-24 pb-28 flex flex-col gap-16 md:gap-24 overflow-x-hidden">
          <Hero />
          <Terminal />
          <Education />
          <Projects onOpenProjects={onOpenProjects} />
          <Skills />
          <Logs />
          <Contact />
        </main>
      )}

      <ScrollCue />
      <ActionDock />
    </div>
  );
}

function App() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setPathname(to);
  }, []);

  const navigateHome = useCallback(
    (sectionId = 'about') => {
      navigate('/');
      if (sectionId && sectionId !== 'about') {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [navigate]
  );

  const isProjectsRoute = pathname.replace(/\/+$/, '') === '/projects';

  return (
    <ThemeProvider>
      {isProjectsRoute ? (
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#050505] flex items-center justify-center font-mono text-xs text-[#6E737D] tracking-widest">
              LOADING_ARCHITECTURE_NODES...
            </div>
          }
        >
          <ProjectsPage onNavigateHome={navigateHome} />
        </Suspense>
      ) : (
        <MotionProvider>
          <PortfolioShell onOpenProjects={() => navigate('/projects')} />
        </MotionProvider>
      )}
    </ThemeProvider>
  );
}

export default App;
