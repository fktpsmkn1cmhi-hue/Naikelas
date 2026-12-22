import { apiClient } from './apiClient';

/**
 * Layanan Agen Koko — terhubung ke backend Laravel.
 * Endpoint:
 * - POST /api/agent/runs
 * - POST /api/agent/runs/:runId/execute
 * - POST /api/agent/runs/:runId/steps/:stepId/retry
 * - GET  /api/agent/runs/:runId
 * - POST /api/agent/approvals/:approvalId/decision
 */

export const agentService = {
  /**
   * Membuat agent run baru dan mengembalikan run + 4 step.
   */
  async createRun({ goalText }) {
    const { data } = await apiClient.post('/agent/runs', { goalText });
    return data;
  },

  /**
   * Ambil detail run beserta steps dan approvals.
   */
  async getRun(runId) {
    const { data } = await apiClient.get(`/agent/runs/${runId}`);
    return data;
  },

  /**
   * Eksekusi step berikutnya yang masih waiting/running.
   */
  async executeNextStep(runId) {
    const { data } = await apiClient.post(`/agent/runs/${runId}/execute`);
    return data;
  },

  /**
   * Retry step yang gagal.
   */
  async retryStep(runId, stepId) {
    const { data } = await apiClient.post(`/agent/runs/${runId}/steps/${stepId}/retry`);
    return data;
  },

  /**
   * Kirim keputusan approval (approved / rejected).
   */
  async decide(approvalId, decision) {
    const { data } = await apiClient.post(`/agent/approvals/${approvalId}/decision`, { decision });
    return data;
  },
};
