import { simulateNetworkDelay } from './apiClient';
import { MOCK_VENDORS, MOCK_VENDORS_AND_JOBS } from '../mocks/mockData';

const vendorById = new Map(MOCK_VENDORS.map((v) => [v.id, v]));

export const jobService = {
  async getJobs({ category = 'Semua', city = 'Semua', preferredTrack = '' } = {}) {
    await simulateNetworkDelay(550, 800);

    let list = MOCK_VENDORS_AND_JOBS.map((job) => {
      const boost = preferredTrack && job.category === preferredTrack ? 4 : -4;
      const adjustedMatch = Math.max(68, Math.min(99, job.matchScore + boost));
      return {
        ...job,
        matchScore: adjustedMatch,
        vendorProfile: vendorById.get(job.vendorId) || null,
      };
    });

    if (category && category !== 'Semua') {
      list = list.filter((j) => j.category === category);
    }
    if (city && city !== 'Semua') {
      list = list.filter((j) => j.city === city);
    }

    return list.sort((a, b) => b.matchScore - a.matchScore);
  },
};
