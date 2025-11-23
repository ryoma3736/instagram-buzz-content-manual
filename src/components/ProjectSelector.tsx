'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Project } from './types';

interface ProjectSelectorProps {
  projects: Project[];
  selectedProjectId?: string;
  onSelect: (projectId: string) => void;
  placeholder?: string;
  showAllOption?: boolean;
  disabled?: boolean;
  className?: string;
}

export function ProjectSelector({
  projects,
  selectedProjectId,
  onSelect,
  placeholder = 'Select a project',
  showAllOption = false,
  disabled = false,
  className = '',
}: ProjectSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSelect = (projectId: string) => {
    onSelect(projectId);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl
          bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700
          text-left text-sm font-medium
          transition-all duration-200
          hover:border-gray-300 dark:hover:border-zinc-600
          focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
          disabled:opacity-50 disabled:cursor-not-allowed
          ${isOpen ? 'ring-2 ring-blue-500/20 border-blue-500' : ''}
        `}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {selectedProject ? (
            <>
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: selectedProject.color }}
              />
              <span className="truncate text-gray-900 dark:text-gray-100">
                {selectedProject.name}
              </span>
            </>
          ) : (
            <span className="text-gray-500 dark:text-gray-400">{placeholder}</span>
          )}
        </div>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div
          className="
            absolute z-50 w-full mt-2 py-2
            bg-white dark:bg-zinc-800 rounded-xl
            border border-gray-200 dark:border-zinc-700
            shadow-lg shadow-gray-200/50 dark:shadow-black/20
          "
        >
          <div className="px-3 pb-2">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="
                  w-full pl-9 pr-3 py-2 text-sm
                  bg-gray-50 dark:bg-zinc-900 rounded-lg
                  border border-transparent
                  text-gray-900 dark:text-gray-100
                  placeholder-gray-500 dark:placeholder-gray-400
                  focus:outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-zinc-800
                "
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {showAllOption && (
              <button
                type="button"
                onClick={() => handleSelect('')}
                className={`
                  w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left
                  transition-colors duration-150
                  hover:bg-gray-50 dark:hover:bg-zinc-700/50
                  ${!selectedProjectId ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}
                `}
              >
                <span className="w-3 h-3 rounded-full bg-gradient-to-br from-blue-400 to-purple-500" />
                All Projects
              </button>
            )}

            {filteredProjects.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">
                No projects found
              </div>
            ) : (
              filteredProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => handleSelect(project.id)}
                  className={`
                    w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left
                    transition-colors duration-150
                    hover:bg-gray-50 dark:hover:bg-zinc-700/50
                    ${project.id === selectedProjectId ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}
                  `}
                >
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: project.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{project.name}</div>
                    {project.description && (
                      <div className="truncate text-xs text-gray-500 dark:text-gray-400">
                        {project.description}
                      </div>
                    )}
                  </div>
                  {project.id === selectedProjectId && (
                    <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectSelector;
