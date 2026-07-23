import { create } from "zustand";

export const useFiltersStore = create((set) => ({
  search: "",
  setSearch: (search) => set({ search }),

  categoryId: null,
  setCategoryId: (categoryId) => set({ categoryId }),

  minPrice: "",
  setMinPrice: (minPrice) => set({ minPrice }),

  maxPrice: "",
  setMaxPrice: (maxPrice) => set({ maxPrice }),

  resetFilters: () =>
    set({ search: "", categoryId: null, minPrice: "", maxPrice: "" }),
}));
