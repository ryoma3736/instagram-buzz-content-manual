"use client";

import { useState, useEffect, useCallback } from "react";

// Types
interface Task {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high";
  projectId: string;
  assignee?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

interface Project {
  id: string;
  name: string;
  color: string;
}

type StatusFilter = "all" | "todo" | "in_progress" | "done";

// Mock data for demonstration
const mockProjects: Project[] = [
  { id: "1", name: "Website Redesign", color: "#3B82F6" },
  { id: "2", name: "Mobile App", color: "#10B981" },
  { id: "3", name: "Marketing Campaign", color: "#F59E0B" },
];

const mockTasks: Task[] = [
  {
    id: "1",
    title: "Design homepage mockup",
    description: "Create wireframes and high-fidelity designs for the new homepage",
    status: "in_progress",
    priority: "high",
    projectId: "1",
    assignee: "John Doe",
    dueDate: "2025-11-25",
    createdAt: "2025-11-20T10:00:00Z",
    updatedAt: "2025-11-21T14:30:00Z",
  },
  {
    id: "2",
    title: "Implement authentication",
    description: "Set up OAuth2 authentication with Google and GitHub providers",
    status: "todo",
    priority: "high",
    projectId: "2",
    assignee: "Jane Smith",
    dueDate: "2025-11-28",
    createdAt: "2025-11-19T09:00:00Z",
    updatedAt: "2025-11-19T09:00:00Z",
  },
  {
    id: "3",
    title: "Write blog post",
    description: "Draft article about new product features for the company blog",
    status: "done",
    priority: "medium",
    projectId: "3",
    assignee: "Mike Johnson",
    dueDate: "2025-11-22",
    createdAt: "2025-11-18T11:00:00Z",
    updatedAt: "2025-11-22T16:00:00Z",
  },
  {
    id: "4",
    title: "API integration",
    description: "Connect frontend with backend REST API endpoints",
    status: "todo",
    priority: "medium",
    projectId: "2",
    assignee: "John Doe",
    dueDate: "2025-11-30",
    createdAt: "2025-11-20T08:00:00Z",
    updatedAt: "2025-11-20T08:00:00Z",
  },
  {
    id: "5",
    title: "SEO optimization",
    description: "Improve meta tags and page load performance",
    status: "in_progress",
    priority: "low",
    projectId: "1",
    dueDate: "2025-12-01",
    createdAt: "2025-11-21T13:00:00Z",
    updatedAt: "2025-11-22T10:00:00Z",
  },
];

// Status configuration
const statusConfig = {
  todo: {
    label: "To Do",
    bgColor: "bg-slate-100",
    textColor: "text-slate-700",
    dotColor: "bg-slate-400",
  },
  in_progress: {
    label: "In Progress",
    bgColor: "bg-blue-100",
    textColor: "text-blue-700",
    dotColor: "bg-blue-500",
  },
  done: {
    label: "Done",
    bgColor: "bg-green-100",
    textColor: "text-green-700",
    dotColor: "bg-green-500",
  },
};

const priorityConfig = {
  low: {
    label: "Low",
    bgColor: "bg-gray-100",
    textColor: "text-gray-600",
  },
  medium: {
    label: "Medium",
    bgColor: "bg-yellow-100",
    textColor: "text-yellow-700",
  },
  high: {
    label: "High",
    bgColor: "bg-red-100",
    textColor: "text-red-700",
  },
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // New task form state
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    status: "todo" as Task["status"],
    priority: "medium" as Task["priority"],
    projectId: "",
    assignee: "",
    dueDate: "",
  });

  // Fetch tasks from API
  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/tasks");
      if (response.ok) {
        const data = await response.json();
        setTasks(data.tasks || data);
      } else {
        // Use mock data if API fails
        setTasks(mockTasks);
      }
    } catch {
      // Use mock data if API is not available
      setTasks(mockTasks);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch projects
  const fetchProjects = useCallback(async () => {
    try {
      const response = await fetch("/api/projects");
      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects || data);
      } else {
        setProjects(mockProjects);
      }
    } catch {
      setProjects(mockProjects);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    fetchProjects();
  }, [fetchTasks, fetchProjects]);

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesProject =
      selectedProject === "all" || task.projectId === selectedProject;
    const matchesStatus =
      statusFilter === "all" || task.status === statusFilter;
    const matchesSearch =
      searchQuery === "" ||
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProject && matchesStatus && matchesSearch;
  });

  // Task counts by status
  const taskCounts = {
    all: tasks.filter(
      (t) => selectedProject === "all" || t.projectId === selectedProject
    ).length,
    todo: tasks.filter(
      (t) =>
        t.status === "todo" &&
        (selectedProject === "all" || t.projectId === selectedProject)
    ).length,
    in_progress: tasks.filter(
      (t) =>
        t.status === "in_progress" &&
        (selectedProject === "all" || t.projectId === selectedProject)
    ).length,
    done: tasks.filter(
      (t) =>
        t.status === "done" &&
        (selectedProject === "all" || t.projectId === selectedProject)
    ).length,
  };

  // Handle create task
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();

    const task: Task = {
      id: Date.now().toString(),
      ...newTask,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      });

      if (response.ok) {
        const createdTask = await response.json();
        setTasks([...tasks, createdTask]);
      } else {
        // Add locally if API fails
        setTasks([...tasks, task]);
      }
    } catch {
      // Add locally if API is not available
      setTasks([...tasks, task]);
    }

    setNewTask({
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      projectId: "",
      assignee: "",
      dueDate: "",
    });
    setIsModalOpen(false);
  };

  // Handle status change
  const handleStatusChange = async (taskId: string, newStatus: Task["status"]) => {
    const updatedTasks = tasks.map((task) =>
      task.id === taskId
        ? { ...task, status: newStatus, updatedAt: new Date().toISOString() }
        : task
    );
    setTasks(updatedTasks);

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch {
      // Status already updated locally
    }
  };

  // Get project by ID
  const getProject = (projectId: string) =>
    projects.find((p) => p.id === projectId);

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-slate-900">Backlog</h1>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-lg mx-8">
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-100 border border-transparent rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                New Task
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="w-64 flex-shrink-0">
            {/* Project Selector */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Projects
              </h2>
              <nav className="space-y-1">
                <button
                  onClick={() => setSelectedProject("all")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
                    selectedProject === "all"
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <div className="w-3 h-3 rounded-full bg-slate-400" />
                  All Projects
                  <span className="ml-auto text-xs text-slate-400">
                    {tasks.length}
                  </span>
                </button>
                {projects.map((project) => (
                  <button
                    key={project.id}
                    onClick={() => setSelectedProject(project.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
                      selectedProject === project.id
                        ? "bg-blue-50 text-blue-700 font-medium"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    {project.name}
                    <span className="ml-auto text-xs text-slate-400">
                      {tasks.filter((t) => t.projectId === project.id).length}
                    </span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Quick Stats */}
            <div className="mt-6 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Quick Stats
              </h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Completed</span>
                  <span className="text-sm font-semibold text-green-600">
                    {taskCounts.done}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">In Progress</span>
                  <span className="text-sm font-semibold text-blue-600">
                    {taskCounts.in_progress}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Pending</span>
                  <span className="text-sm font-semibold text-slate-600">
                    {taskCounts.todo}
                  </span>
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-500"
                      style={{
                        width: `${
                          taskCounts.all > 0
                            ? ((taskCounts.done + taskCounts.in_progress * 0.5) /
                                taskCounts.all) *
                              100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500 text-center">
                    {taskCounts.all > 0
                      ? Math.round(
                          ((taskCounts.done + taskCounts.in_progress * 0.5) /
                            taskCounts.all) *
                            100
                        )
                      : 0}
                    % Progress
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Status Filter Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-6">
              <div className="flex border-b border-slate-200">
                {(["all", "todo", "in_progress", "done"] as const).map(
                  (status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative ${
                        statusFilter === status
                          ? "text-blue-600"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      <span className="flex items-center justify-center gap-2">
                        {status === "all" ? (
                          "All Tasks"
                        ) : (
                          <>
                            <span
                              className={`w-2 h-2 rounded-full ${statusConfig[status].dotColor}`}
                            />
                            {statusConfig[status].label}
                          </>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${
                            statusFilter === status
                              ? "bg-blue-100 text-blue-600"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {taskCounts[status]}
                        </span>
                      </span>
                      {statusFilter === status && (
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
                      )}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Task List */}
            <div className="space-y-3">
              {isLoading ? (
                // Loading skeleton
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 animate-pulse"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-5 h-5 bg-slate-200 rounded" />
                        <div className="flex-1">
                          <div className="h-5 bg-slate-200 rounded w-1/3 mb-2" />
                          <div className="h-4 bg-slate-100 rounded w-2/3" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredTasks.length === 0 ? (
                // Empty state
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-slate-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-1">
                    No tasks found
                  </h3>
                  <p className="text-slate-500 mb-4">
                    {searchQuery
                      ? "Try adjusting your search or filter."
                      : "Get started by creating your first task."}
                  </p>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    Create Task
                  </button>
                </div>
              ) : (
                // Task cards
                filteredTasks.map((task) => {
                  const project = getProject(task.projectId);
                  return (
                    <div
                      key={task.id}
                      className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 hover:shadow-md transition-shadow group"
                    >
                      <div className="flex items-start gap-4">
                        {/* Checkbox */}
                        <button
                          onClick={() =>
                            handleStatusChange(
                              task.id,
                              task.status === "done" ? "todo" : "done"
                            )
                          }
                          className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                            task.status === "done"
                              ? "bg-green-500 border-green-500"
                              : "border-slate-300 hover:border-blue-500"
                          }`}
                        >
                          {task.status === "done" && (
                            <svg
                              className="w-3 h-3 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={3}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </button>

                        {/* Task Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3
                                className={`text-base font-medium ${
                                  task.status === "done"
                                    ? "text-slate-400 line-through"
                                    : "text-slate-900"
                                }`}
                              >
                                {task.title}
                              </h3>
                              <p className="mt-1 text-sm text-slate-500 line-clamp-2">
                                {task.description}
                              </p>
                            </div>

                            {/* Status dropdown */}
                            <select
                              value={task.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  task.id,
                                  e.target.value as Task["status"]
                                )
                              }
                              className={`px-3 py-1 text-xs font-medium rounded-full border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${statusConfig[task.status].bgColor} ${statusConfig[task.status].textColor}`}
                            >
                              <option value="todo">To Do</option>
                              <option value="in_progress">In Progress</option>
                              <option value="done">Done</option>
                            </select>
                          </div>

                          {/* Meta info */}
                          <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                            {project && (
                              <span className="flex items-center gap-1.5">
                                <span
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: project.color }}
                                />
                                {project.name}
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded-full ${priorityConfig[task.priority].bgColor} ${priorityConfig[task.priority].textColor}`}
                            >
                              {priorityConfig[task.priority].label}
                            </span>
                            {task.assignee && (
                              <span className="flex items-center gap-1.5">
                                <div className="w-5 h-5 bg-slate-200 rounded-full flex items-center justify-center text-[10px] font-medium text-slate-600">
                                  {task.assignee
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </div>
                                {task.assignee}
                              </span>
                            )}
                            {task.dueDate && (
                              <span className="flex items-center gap-1">
                                <svg
                                  className="w-3.5 h-3.5"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                  />
                                </svg>
                                {formatDate(task.dueDate)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Create Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsModalOpen(false)}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-auto">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900">
                Create New Task
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                  placeholder="Enter task title"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) =>
                    setNewTask({ ...newTask, description: e.target.value })
                  }
                  placeholder="Enter task description"
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Project & Priority */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Project
                  </label>
                  <select
                    value={newTask.projectId}
                    onChange={(e) =>
                      setNewTask({ ...newTask, projectId: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select project</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        priority: e.target.value as Task["priority"],
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              {/* Assignee & Due Date */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Assignee
                  </label>
                  <input
                    type="text"
                    value={newTask.assignee}
                    onChange={(e) =>
                      setNewTask({ ...newTask, assignee: e.target.value })
                    }
                    placeholder="Enter name"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) =>
                      setNewTask({ ...newTask, dueDate: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
