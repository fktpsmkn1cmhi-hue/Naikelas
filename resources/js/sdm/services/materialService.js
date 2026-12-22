import { apiClient } from './apiClient';

export const materialService = {
  async getMaterials(roadmap) {
    if (!roadmap || !roadmap.id) return [];
    const { data } = await apiClient.get(`/roadmaps/${roadmap.id}/materials`);
    return data;
  },

  async toggleCompleteItem(itemId, currentlyCompleted) {
    return { itemId, completed: !currentlyCompleted };
  },
};
