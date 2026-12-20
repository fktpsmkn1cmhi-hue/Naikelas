import { simulateNetworkDelay } from './apiClient';
import { getMaterialsByRoadmap } from '../mocks/mockData';

export const materialService = {
  async getMaterials(roadmap) {
    await simulateNetworkDelay(500, 750);
    if (!roadmap) return [];
    return getMaterialsByRoadmap(roadmap);
  },

  async toggleCompleteItem(itemId, currentlyCompleted) {
    await simulateNetworkDelay(500, 680);
    return { itemId, completed: !currentlyCompleted };
  },
};
