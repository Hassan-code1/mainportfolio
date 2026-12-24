import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowLeft, Play, ExternalLink } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Navbar from '../components/Navbar';
import ActionDock from '../components/ActionDock';
import CustomCursor from '../components/utils/CustomCursor';
import { PROJECTS, PROJECT_FILTERS } from '../data/projects';

const ProjectsPage = ({ onNavigateHome }) => {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState(null);
  const suppressHoverRef = useRef(false);
  const suppressTimerRef = useRef(null);

  const closeDetailPanel = () => {
    suppressHoverRef.current = true;
    clearTimeout(suppressTimerRef.current);
    setSelectedProject(null);
    suppressTimerRef.current = setTimeout(() => {
      suppressHoverRef.current = false;
    }, 500);
  };

  useEffect(() => () => clearTimeout(suppressTimerRef.current), []);

  const filteredProjects =
    activeFilter === 'ALL'
      ? PROJECTS
      : PROJECTS.filter((p) => p.tags.includes(activeFilter));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="app min-h-screen bg-[#050505] text-[#EDEDED]">
      <div className="telemetry-grid-bg" />
      <CustomCursor />
      <Navbar isProjectsPage onNavigateHome={onNavigateHome} />

      <main className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12 pt-24 pb-32">
        {/* Top Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <button
            type="button"
            onClick={() => onNavigateHome?.('projects')}
            className="inline-flex items-center gap-2 font-mono text-xs px-3.5 py-2 border border-[#222222] bg-[#0E0E11] text-[#EDEDED] hover:border-[#00ADD8] hover:text-[#00ADD8] transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>[ BACK TO PORTFOLIO ]</span>
          </button>

          <span className="font-mono text-[11px] text-[#6E737D]">
            TOTAL_NODES: <span className="text-[#00ADD8]">{filteredProjects.length}</span> / {PROJECTS.length}
          </span>
        </div>

        <SectionHeader id="04" title="ALL_ARCHITECTURE_NODES" />

        <p className="font-mono text-xs text-[#6E737D] mb-5 -mt-3">
          Hover or select any project node to inspect its 15-second video preview and architecture breakdown.
        </p>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-[#222222] pb-3 mb-6">
          <span className="text-[#6E737D] font-mono text-xs">FILTER:</span>
          <div className="flex flex-wrap gap-1.5">
            {PROJECT_FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`font-mono text-[11px] px-2.5 py-1 border transition-colors cursor-pointer ${
                  activeFilter === filter
                    ? 'border-[#00ADD8] text-[#00ADD8] bg-[#0E0E11]'
                    : 'border-[#222222] text-[#6E737D] hover:text-[#EDEDED] hover:border-[#444]'
                }`}
              >
                [ {filter} ]
              </button>
            ))}
          </div>
        </div>

        {/* Main Split Layout: Grid + Right Preview Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Project List Grid */}
          <div
            className={`grid grid-cols-1 ${
              selectedProject ? 'md:grid-cols-2 lg:col-span-7' : 'md:grid-cols-2 xl:grid-cols-3 lg:col-span-12'
            } gap-4 transition-all duration-300`}
          >
            {filteredProjects.map((project) => {
              const isSelected = selectedProject?.id === project.id;
              return (
                <article
                  key={project.id}
                  onMouseEnter={() => {
                    if (
                      !suppressHoverRef.current &&
                      window.matchMedia('(hover: hover) and (pointer: fine)').matches
                    ) {
                      setSelectedProject(project);
                    }
                  }}
                  onClick={() => setSelectedProject(project)}
                  className={`group relative border flex flex-col cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-[#0E0E11] border-[#00ADD8] shadow-[0_0_20px_rgba(0,173,216,0.14)]'
                      : 'bg-[#050505] border-[#222222] hover:border-[#00ADD8]/70 hover:bg-[#0E0E11]/70'
                  }`}
                >
                  {/* Top Bar */}
                  <div className="flex justify-between items-center border-b border-[#222222] px-3.5 py-2 font-mono text-[11px]">
                    <div className="flex gap-3">
                      <span className="text-[#6E737D]">NODE_{project.id.toString().padStart(2, '0')}</span>
                      <span className={isSelected ? 'text-[#00ADD8]' : 'text-[#47A248]'}>
                        {project.status}
                      </span>
                    </div>
                    <span className="text-[#6E737D] text-[10px]">{project.latency}</span>
                  </div>

                  {/* Body */}
                  <div className="p-4 flex flex-col flex-1 gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`text-base font-bold leading-snug transition-colors ${
                          isSelected ? 'text-[#00ADD8]' : 'text-[#EDEDED] group-hover:text-[#00ADD8]'
                        }`}
                      >
                        {project.name}
                      </h3>
                      {project.featured && (
                        <span className="shrink-0 font-mono text-[9px] px-1.5 py-0.5 border border-[#00ADD8]/50 text-[#00ADD8]">
                          CORE
                        </span>
                      )}
                    </div>

                    <p className="text-[#6E737D] text-xs leading-relaxed line-clamp-3">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-auto pt-1">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="px-1.5 py-0.5 font-mono text-[10px] border border-[#222222] bg-[#0A0A0C] text-[#EDEDED]/90"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between border-t border-[#222222] px-3.5 py-2 font-mono text-[10px] bg-[#0A0A0C]">
                    <span className="text-[#6E737D] inline-flex items-center gap-1.5">
                      <Play size={10} className="text-[#00ADD8]" />
                      {project.videoDuration} PREVIEW
                    </span>
                    <span className="text-[#00ADD8]">
                      {isSelected ? '[ INSPECTING ]' : '[ INSPECT → ]'}
                    </span>
                  </div>

                  <div
                    className={`absolute top-0 left-0 w-2 h-2 border-t border-l transition-colors ${
                      isSelected ? 'border-[#00ADD8]' : 'border-transparent group-hover:border-[#00ADD8]'
                    }`}
                  />
                  <div
                    className={`absolute bottom-0 right-0 w-2 h-2 border-b border-r transition-colors ${
                      isSelected ? 'border-[#00ADD8]' : 'border-transparent group-hover:border-[#00ADD8]'
                    }`}
                  />
                </article>
              );
            })}
          </div>

          {/* Right Detail & 15s Video Preview Card */}
          <AnimatePresence mode="wait">
            {selectedProject && (
              <motion.aside
                key={selectedProject.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="lg:col-span-5 lg:sticky lg:top-24 border border-[#00ADD8]/60 bg-[#0E0E11] shadow-[0_0_32px_rgba(0,173,216,0.12)] flex flex-col overflow-hidden"
              >
                {/* Header with Close Button */}
                <div className="flex items-center justify-between border-b border-[#222222] bg-[#0A0A0C] px-4 py-2.5 font-mono text-[11px]">
                  <span className="text-[#00ADD8] flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#00ADD8] animate-pulse" />
                    NODE_{selectedProject.id.toString().padStart(2, '0')} // DETAILS
                  </span>
                  <button
                    type="button"
                    onClick={closeDetailPanel}
                    aria-label="Close project details"
                    className="inline-flex items-center gap-1 px-2 py-0.5 border border-[#222222] text-[#6E737D] hover:text-[#DC2626] hover:border-[#DC2626] transition-colors cursor-pointer"
                  >
                    <X size={12} />
                    <span>CLOSE</span>
                  </button>
                </div>

                {/* 15s Video Preview Area */}
                <div className="relative aspect-video w-full bg-[#050505] border-b border-[#222222] overflow-hidden">
                  {selectedProject.videoUrl ? (
                    <video
                      key={selectedProject.videoUrl}
                      src={selectedProject.videoUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-6 text-center bg-[radial-gradient(circle_at_center,rgba(0,173,216,0.08),transparent_65%)]">
                      <div className="w-11 h-11 rounded-full border border-[#00ADD8]/50 flex items-center justify-center text-[#00ADD8] bg-[#0E0E11]">
                        <Play size={16} />
                      </div>
                      <span className="font-mono text-[11px] text-[#EDEDED] tracking-widest">
                        {selectedProject.videoDuration} DEMO_CLIP // STANDBY
                      </span>
                      <span className="font-mono text-[10px] text-[#6E737D]">
                        Add clip at /public/videos/{selectedProject.slug}.mp4
                      </span>
                    </div>
                  )}
                  <div className="absolute top-2.5 left-2.5 font-mono text-[10px] px-2 py-0.5 bg-[#050505]/80 border border-[#222222] text-[#00ADD8]">
                    PREVIEW • {selectedProject.videoDuration}
                  </div>
                </div>

                {/* Rich Details */}
                <div className="p-5 flex flex-col gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#EDEDED] mb-1.5">
                      {selectedProject.name}
                    </h2>
                    <p className="text-xs text-[#6E737D] leading-relaxed">
                      {selectedProject.description}
                    </p>
                  </div>

                  {/* Architecture Tree */}
                  {selectedProject.tree?.length > 0 && (
                    <div className="border border-[#222222] bg-[#050505] p-3 font-mono text-[11px]">
                      <div className="text-[#00ADD8] mb-1.5">{'// ARCHITECTURE_FLOW'}</div>
                      <div className="flex flex-col gap-1 text-[#EDEDED]/85">
                        {selectedProject.tree.map((node, i) => (
                          <div key={node} className="flex items-center gap-2">
                            <span className="text-[#6E737D]">
                              {i === selectedProject.tree.length - 1 ? '└──' : '├──'}
                            </span>
                            <span>{node}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Engineering Highlights */}
                  {selectedProject.highlights?.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      <span className="font-mono text-[10px] text-[#6E737D] tracking-widest">
                        KEY_ENGINEERING_DETAILS
                      </span>
                      <ul className="flex flex-col gap-1.5 text-xs text-[#EDEDED]/80">
                        {selectedProject.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2 leading-snug">
                            <span className="text-[#47A248] mt-0.5 shrink-0">▸</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Action Links */}
                  <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#222222] font-mono text-[11px]">
                    {selectedProject.links.repos ? (
                      selectedProject.links.repos.map((r) => (
                        <a
                          key={r.label}
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#222222] bg-[#050505] text-[#EDEDED] hover:border-[#00ADD8] hover:text-[#00ADD8] transition-colors"
                        >
                          <span>{r.label}</span>
                          <ExternalLink size={11} />
                        </a>
                      ))
                    ) : (
                      selectedProject.links.repo && (
                        <a
                          href={selectedProject.links.repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#222222] bg-[#050505] text-[#EDEDED] hover:border-[#00ADD8] hover:text-[#00ADD8] transition-colors"
                        >
                          <span>REPOSITORY</span>
                          <ExternalLink size={11} />
                        </a>
                      )
                    )}
                    {selectedProject.links.demo && (
                      <a
                        href={selectedProject.links.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#00ADD8] bg-[#050505] text-[#00ADD8] hover:bg-[#00ADD8] hover:text-[#050505] transition-colors"
                      >
                        <span>LIVE DEMO</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </main>

      <ActionDock />
    </div>
  );
};

export default ProjectsPage;
