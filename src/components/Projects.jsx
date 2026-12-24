import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import SectionHeader from './SectionHeader';
import { FEATURED_PROJECTS, PROJECTS } from '../data/projects';

const Projects = ({ onOpenProjects }) => {
  const [hoveredProject, setHoveredProject] = useState(null);

  const handleOpenAll = (e) => {
    if (onOpenProjects) {
      e.preventDefault();
      onOpenProjects();
    }
  };

  return (
    <section id="projects" className="flex flex-col w-full">
      <div data-cinema-inner className="flex flex-col gap-2.5 w-full">
        <div data-proj-title className="w-full will-change-transform [&>div]:!mb-1">
          <SectionHeader id="04" title="ARCHITECTURE_NODES" />
        </div>

        {/* Subtitle + View All CTA bar */}
        <div
          data-proj-filters
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222222] pb-2 will-change-transform"
        >
          <span className="text-[#6E737D] font-mono text-[11px]">
            CORE_SELECTION: <span className="text-[#EDEDED]">TOP 3 BACKEND &amp; SYSTEMS</span>
          </span>
          <a
            href="/projects"
            onClick={handleOpenAll}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] px-3 py-1 border border-[#00ADD8] bg-[#0E0E11] text-[#00ADD8] hover:bg-[#00ADD8] hover:text-[#050505] hover:shadow-[0_0_14px_rgba(0,173,216,0.3)] transition-all cursor-pointer group"
          >
            <span>VIEW ALL PROJECTS ({PROJECTS.length})</span>
            <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

        {/* 3 FEATURED BACKEND & SYSTEMS PROJECTS GRID */}
        <div className="py-1">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {FEATURED_PROJECTS.map((project, idx) => {
              const isWide = idx === 0;
              return (
                <div
                  key={project.id}
                  data-proj-card={idx}
                  onMouseEnter={() => setHoveredProject(project.id)}
                  onMouseLeave={() => setHoveredProject(null)}
                  className={`group relative border interactive-node cursor-crosshair flex flex-col h-full will-change-transform ${
                    isWide ? 'lg:col-span-2' : ''
                  } ${
                    hoveredProject === project.id
                      ? 'bg-[#0E0E11] border-[#00ADD8] shadow-[0_0_15px_rgba(0,173,216,0.1)]'
                      : 'bg-[#050505] border-[#222222]'
                  } transition-colors duration-300`}
                >
                  {/* Top Bar metrics */}
                  <div className="flex justify-between items-center border-b border-[#222222] px-3 py-1 font-mono text-[11px]">
                    <div className="flex gap-4">
                      <span className="text-[#6E737D]">
                        NODE_{project.id.toString().padStart(2, '0')}
                      </span>
                      <span
                        className={`${
                          hoveredProject === project.id ? 'text-[#00ADD8]' : 'text-[#47A248]'
                        } transition-colors`}
                      >
                        STAT: {project.status}
                      </span>
                    </div>
                    <span className="text-[#6E737D] text-[10px]">{project.latency}</span>
                  </div>

                  <div
                    className={`flex flex-col flex-1 p-3 md:p-3.5 ${
                      isWide ? 'md:flex-row gap-4' : ''
                    }`}
                  >
                    <div className="flex-1 flex flex-col">
                      <h3
                        className={`text-sm md:text-base font-bold mb-1 transition-colors ${
                          hoveredProject === project.id ? 'text-[#00ADD8]' : 'text-[#EDEDED]'
                        }`}
                      >
                        {project.name}
                      </h3>
                      <p className="text-[#6E737D] text-xs mb-2.5 leading-snug">
                        {project.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-auto">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className={`px-1.5 py-0.5 font-mono text-[10px] border transition-colors ${
                              hoveredProject === project.id
                                ? 'border-[#00ADD8] text-[#00ADD8] bg-[#0E0E11]'
                                : 'bg-[#050505] border-[#222222] text-[#EDEDED]'
                            }`}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Architecture Tree for wide lead card */}
                    {isWide && project.tree?.length > 0 && (
                      <div className="md:w-1/3 flex flex-col items-start justify-center font-mono text-xs text-[#6E737D] border-t md:border-t-0 md:border-l border-[#222222] pt-3 md:pt-0 md:pl-6">
                        <div className="w-full flex flex-col gap-1">
                          <div
                            className={`transition-colors font-bold ${
                              hoveredProject === project.id ? 'text-[#00ADD8]' : 'text-[#EDEDED]'
                            }`}
                          >
                            NODE_{project.id.toString().padStart(2, '0')}
                          </div>
                          <div
                            className={`transition-colors ${
                              hoveredProject === project.id ? 'text-[#00ADD8]' : 'text-[#6E737D]'
                            }`}
                          >
                            │
                          </div>
                          {project.tree.map((node, i) => (
                            <div key={node} className="flex gap-2 items-center">
                              <span
                                className={`transition-colors ${
                                  hoveredProject === project.id ? 'text-[#00ADD8]' : 'text-[#6E737D]'
                                }`}
                              >
                                {i === project.tree.length - 1 ? '└──' : '├──'}
                              </span>
                              <span
                                className={`transition-colors ${
                                  hoveredProject === project.id ? 'text-[#EDEDED]' : 'text-[#6E737D]'
                                }`}
                              >
                                {node}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Metric Visualization for Text Compressor */}
                    {!isWide && project.type === 'metric' && (
                      <div className="flex flex-col items-start font-mono mt-2.5 pt-1.5 border-t border-[#222222]">
                        <span className="text-[#6E737D] text-[10px]">COMPRESSION</span>
                        <span
                          className={`text-2xl font-bold transition-colors ${
                            hoveredProject === project.id ? 'text-[#00ADD8]' : 'text-[#EDEDED]'
                          }`}
                        >
                          45%
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Action Links */}
                  <div className="flex flex-wrap justify-end gap-3 border-t border-[#222222] px-3 py-1 font-mono text-[11px] mt-auto bg-[#0A0A0C]">
                    {project.links.repos
                      ? project.links.repos.map((r) => (
                          <a
                            key={r.label}
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#6E737D] hover:text-[#00ADD8] transition-colors z-10 cursor-pointer"
                          >
                            [ {r.label} ↗ ]
                          </a>
                        ))
                      : project.links.repo && (
                          <a
                            href={project.links.repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#6E737D] hover:text-[#00ADD8] transition-colors z-10 cursor-pointer"
                          >
                            [ REPOSITORY ↗ ]
                          </a>
                        )}
                    {project.links.demo && (
                      <a
                        href={project.links.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#6E737D] hover:text-[#00ADD8] transition-colors z-10 cursor-pointer"
                      >
                        [ LIVE DEMO ↗ ]
                      </a>
                    )}
                  </div>

                  {/* Corner brackets */}
                  <div
                    className={`absolute top-0 left-0 w-2 h-2 border-t border-l transition-colors ${
                      hoveredProject === project.id ? 'border-[#00ADD8]' : 'border-transparent'
                    }`}
                  />
                  <div
                    className={`absolute bottom-0 right-0 w-2 h-2 border-b border-r transition-colors ${
                      hoveredProject === project.id ? 'border-[#00ADD8]' : 'border-transparent'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA to /projects */}
        <div
          data-proj-pagination
          className="relative z-10 flex justify-center items-center pt-0.5 will-change-transform"
        >
          <a
            href="/projects"
            onClick={handleOpenAll}
            className="inline-flex items-center gap-2 font-mono text-[11px] px-5 py-1.5 border border-[#222222] bg-[#0A0A0C] text-[#EDEDED] hover:border-[#00ADD8] hover:text-[#00ADD8] transition-colors cursor-pointer group"
          >
            <span>[ EXPLORE ALL {PROJECTS.length} PROJECTS &amp; VIDEO DEMOS ]</span>
            <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Projects;
