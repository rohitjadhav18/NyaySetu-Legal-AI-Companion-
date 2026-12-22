import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(persist((set) => ({
  preferredLanguage: 'en',
  setPreferredLanguage: (language) => {
    if (['en', 'hi', 'mr'].includes(language)) set({ preferredLanguage: language });
  },
}), { name: 'nyaysetu-preferences' }));
export default useStore;
