import { create } from 'zustand'

const useAppStore = create((set, get) => ({
  // State
  applications: [],
  selectedApp: null,
  isDrawerOpen: false,
  isModalOpen: false,
  editingApp: null,
  searchQuery: '',
  filterStatus: 'all',
  boardDensity: localStorage.getItem('jobtrackr_density') || 'comfortable',
  showSalary: localStorage.getItem('jobtrackr_show_salary') !== 'false',

  // Actions
  setApplications: (apps) => set({ applications: apps }),

  setBoardDensity: (density) => {
    localStorage.setItem('jobtrackr_density', density)
    set({ boardDensity: density })
  },

  setShowSalary: (val) => {
    localStorage.setItem('jobtrackr_show_salary', String(val))
    set({ showSalary: val })
  },

  openDrawer: (app) => set({ selectedApp: app, isDrawerOpen: true }),
  closeDrawer: () => set({ isDrawerOpen: false, selectedApp: null }),

  openModal: (app = null) => set({ editingApp: app, isModalOpen: true }),
  closeModal: () => set({ isModalOpen: false, editingApp: null }),

  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilterStatus: (status) => set({ filterStatus: status }),

  moveCard: (appId, newStatus, newPosition) =>
    set((state) => ({
      applications: state.applications.map((app) =>
        app.id === appId
          ? { ...app, status: newStatus, position: newPosition }
          : app
      ),
    })),

  updateAppInStore: (updatedApp) =>
    set((state) => ({
      applications: state.applications.map((app) =>
        app.id === updatedApp.id ? { ...app, ...updatedApp } : app
      ),
      selectedApp:
        state.selectedApp?.id === updatedApp.id
          ? { ...state.selectedApp, ...updatedApp }
          : state.selectedApp,
    })),

  resetStore: () => set({
    applications: [],
    selectedApp: null,
    isDrawerOpen: false,
    isModalOpen: false,
    editingApp: null,
    searchQuery: '',
    filterStatus: 'all',
  }),

  // Computed: search-filtered apps (does NOT filter by status — that is visual-only)
  getSearchFilteredApplications: () => {
    const { applications, searchQuery } = get()
    if (!searchQuery.trim()) return applications
    const q = searchQuery.toLowerCase()
    return applications.filter(
      (app) =>
        app.company?.toLowerCase().includes(q) ||
        app.role?.toLowerCase().includes(q) ||
        app.location?.toLowerCase().includes(q) ||
        app.contact_name?.toLowerCase().includes(q) ||
        app.notes?.toLowerCase().includes(q)
    )
  },

  // Group by status (uses search-filtered apps, NOT status-filtered)
  getGroupedByStatus: () => {
    const filtered = get().getSearchFilteredApplications()
    const groups = {
      saved: [],
      applied: [],
      interview: [],
      offer: [],
      rejected: [],
    }
    for (const app of filtered) {
      if (groups[app.status]) groups[app.status].push(app)
    }
    for (const key of Object.keys(groups)) {
      groups[key].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    }
    return groups
  },
}))

export default useAppStore
