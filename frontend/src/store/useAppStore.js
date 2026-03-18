import { create } from 'zustand';

const useAppStore = create((set) => ({
  jobs: {},
  videos: [],
  providers: [],
  settings: {},
  activeJobIds: new Set(),

  addJob: (job) => set((state) => ({
    jobs: { ...state.jobs, [job.id]: job },
    activeJobIds: new Set([...state.activeJobIds, job.id])
  })),

  updateJob: (job) => set((state) => {
    const active = new Set(state.activeJobIds);
    if (job.status === 'completed' || job.status === 'failed') {
      active.delete(job.id);
    }
    return {
      jobs: { ...state.jobs, [job.id]: job },
      activeJobIds: active
    };
  }),

  removeJob: (id) => set((state) => {
    const jobs = { ...state.jobs };
    delete jobs[id];
    const activeJobIds = new Set(state.activeJobIds);
    activeJobIds.delete(id);
    return { jobs, activeJobIds };
  }),

  setVideos: (videos) => set({ videos }),

  appendVideo: (video) => set((state) => ({
    videos: [video, ...state.videos]
  })),

  removeVideo: (id) => set((state) => ({
    videos: state.videos.filter(v => v.id !== id)
  })),

  setProviders: (providers) => set({ providers }),

  updateSettings: (settings) => set({ settings })
}));

export default useAppStore;
