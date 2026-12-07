import { create } from 'zustand';

interface UIState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  activeProjectId: string | null;
  toggleSidebarCollapsed: () => void;
  setMobileNavOpen: (open: boolean) => void;
  setActiveProjectId: (projectId: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  mobileNavOpen: false,
  activeProjectId: null,
  toggleSidebarCollapsed: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  setActiveProjectId: (projectId) => set({ activeProjectId: projectId }),
}));
