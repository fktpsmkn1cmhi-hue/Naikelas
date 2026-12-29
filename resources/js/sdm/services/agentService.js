import { apiClient } from "./apiClient";

/**
 * Layanan Agen Sky — terhubung ke backend Laravel.
 * Endpoint:
 * - POST /api/agent/runs
 * - POST /api/agent/runs/:runId/execute
 * - POST /api/agent/runs/:runId/steps/:stepId/retry
 * - GET  /api/agent/runs/:runId
 * - POST /api/agent/approvals/:approvalId/decision
 */

export const agentService = {
    async createRun({ goalText }) {
        const { data } = await apiClient.post("/agent/runs", { goalText });
        return data;
    },

    async createPlan({ goalText }) {
        const { data } = await apiClient.post("/agent/runs", { goalText });
        return data;
    },

    async getRun(runId) {
        const { data } = await apiClient.get(`/agent/runs/${runId}`);
        return data;
    },

    async executeNextStep(runId) {
        const { data } = await apiClient.post(`/agent/runs/${runId}/execute`);
        return data;
    },

    async executeStep(step) {
        const { data } = await apiClient.post(`/agent/runs/${step.agent_run_id}/execute`);
        return data;
    },

    async retryStep(runId, stepId) {
        const { data } = await apiClient.post(`/agent/runs/${runId}/steps/${stepId}/retry`);
        return data;
    },

    async decide(approvalId, decision) {
        const { data } = await apiClient.post(`/agent/approvals/${approvalId}/decision`, {
            decision,
        });
        return data;
    },

    buildApprovalRequest({ actionType, title, whatWillBeDone, reason, dataUsed, impact }) {
        return {
            actionType,
            title,
            whatWillBeDone,
            reason,
            dataUsed: dataUsed || [],
            impact,
            createdAt: new Date().toISOString(),
        };
    },
};
