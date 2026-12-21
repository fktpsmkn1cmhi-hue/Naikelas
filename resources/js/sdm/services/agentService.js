import { simulateNetworkDelay } from './apiClient';
import { generateRoadmapFromSurvey } from '../mocks/mockData';

/**
 * Layanan Agen Koko (Mock — struktur siap disambung ke endpoint API Laravel).
 * Endpoint target Laravel nanti:
 * - POST /api/agent/runs
 * - POST /api/agent/runs/:runId/steps/:stepId/retry
 * - POST /api/agent/approvals/:approvalId/decision
 */

function inferTrackFromGoal(goalText = '') {
  const lower = goalText.toLowerCase();
  if (lower.includes('admin') || lower.includes('excel') || lower.includes('data') || lower.includes('kantor')) {
    return 'Administrasi Kantor & Data';
  }
  if (
    lower.includes('desain') ||
    lower.includes('design') ||
    lower.includes('konten') ||
    lower.includes('sosial') ||
    lower.includes('figma')
  ) {
    return 'Desain Grafis & Konten Sosial Media';
  }
  if (lower.includes('customer') || lower.includes('cs') || lower.includes('layanan') || lower.includes('operasional')) {
    return 'Customer Service & Operasional Bisnis';
  }
  return 'Web & Aplikasi Digital';
}

/**
 * Ekstrak nama posisi target yang ringkas & profesional (tidak mengulang kalimat panjang pengguna).
 */
function extractCleanTargetRole(goalText = '', trackName = 'Web & Aplikasi Digital') {
  const lower = goalText.toLowerCase();
  const isRemote = lower.includes('remote') || lower.includes('wfh');
  const suffix = isRemote ? ' (Remote)' : '';

  if (trackName === 'Desain Grafis & Konten Sosial Media') {
    return `Desainer Konten Media Sosial${suffix}`;
  }
  if (trackName === 'Administrasi Kantor & Data') {
    if (lower.includes('excel') || lower.includes('data')) {
      return `Staff Administrasi & Excel${suffix}`;
    }
    return `Staff Administrasi Kantor${suffix}`;
  }
  if (trackName === 'Customer Service & Operasional Bisnis') {
    return `Customer Support & Operasional${suffix}`;
  }
  if (lower.includes('front')) {
    return `Junior Front-End Developer${suffix}`;
  }
  return `Junior Web Developer${suffix}`;
}

function inferHoursFromGoal(goalText = '') {
  const lower = goalText.toLowerCase();
  if (lower.includes('1 bulan') || lower.includes('2 bulan') || lower.includes('cepat')) {
    return '11–15 jam / minggu (Fokus)';
  }
  if (lower.includes('santai') || lower.includes('6 bulan')) {
    return '3–5 jam / minggu (Santai)';
  }
  return '6–10 jam / minggu (Seimbang)';
}

export const agentService = {
  /**
   * Membuat rencana langkah Koko berdasarkan tujuan yang diketik pengguna.
   */
  async createPlan({ goalText, user, currentProgress }) {
    await simulateNetworkDelay(400, 600);
    const cleaned = (goalText || '').trim();
    if (!cleaned) {
      throw new Error('Tuliskan tujuan belajarmu terlebih dahulu agar Koko bisa menyusun rencana.');
    }

    const trackName = inferTrackFromGoal(cleaned);
    const targetRole = extractCleanTargetRole(cleaned, trackName);
    const weeklyHours = inferHoursFromGoal(cleaned);
    const currentSkills = Array.isArray(currentProgress?.surveyAnswers?.skills)
      ? currentProgress.surveyAnswers.skills
      : ['Belum ada, mulai dari nol'];

    const draftAnswers = {
      background: user?.status || currentProgress?.surveyAnswers?.background || 'Siswa SMK / Fresh Graduate',
      major: currentProgress?.surveyAnswers?.major || 'Umum',
      interest: trackName,
      skills: currentSkills,
      careerGoal: targetRole,
      weeklyHours,
    };

    const nextVersion = (currentProgress?.roadmap?.version || 0) + 1;
    const proposedRoadmap = generateRoadmapFromSurvey(
      draftAnswers,
      `Disusun Koko untuk posisi ${targetRole}`,
      nextVersion
    );

    const missingSkills = proposedRoadmap.targetJobMatch?.missingSkills || [];
    const matchPercent = proposedRoadmap.targetJobMatch?.matchPercent || 36;

    const steps = [
      {
        id: 'step-profile',
        order: 1,
        title: 'Cek profil & riwayat belajar',
        status: 'waiting', // waiting | running | completed | failed
        summary: '',
        successSummary: `Profil ${user?.name || 'Peserta'} dibaca (${draftAnswers.background}). Skill awal: ${currentSkills.join(', ')}.`,
      },
      {
        id: 'step-jobs',
        order: 2,
        title: 'Cari lowongan target yang relevan',
        status: 'waiting',
        summary: '',
        successSummary: `Target posisi dipetakan ke "${targetRole}" di bidang ${trackName}.`,
      },
      {
        id: 'step-gap',
        order: 3,
        title: 'Hitung skill yang masih kurang',
        status: 'waiting',
        summary: '',
        successSummary: `Kecocokan saat ini ${matchPercent}%. Masih perlu ${missingSkills.length} skill utama.`,
      },
      {
        id: 'step-roadmap',
        order: 4,
        title: 'Susun draf roadmap 5 level',
        status: 'waiting',
        summary: '',
        successSummary: `Draf roadmap v${nextVersion} (5 level, ±${proposedRoadmap.totalWeeks} minggu) siap kamu tinjau.`,
      },
    ];

    const approvalRequest = {
      id: `apr-rm-${Date.now()}`,
      actionType: 'save_roadmap',
      title: 'Simpan roadmap ini?',
      targetRole,
      matchPercent,
      missingSkills,
      totalWeeks: proposedRoadmap.totalWeeks,
      weeklyTargetSessions: proposedRoadmap.weeklyTargetSessions,
      levelsCount: proposedRoadmap.levels.length,
      whatWillBeDone: currentProgress?.roadmap
        ? `Mengganti roadmap aktif ke versi v${nextVersion} untuk posisi ${targetRole}.`
        : `Menyimpan roadmap 5 level untuk posisi ${targetRole} dan membuka Tahap 2–3.`,
      reason: `Jalur ${trackName} dengan ritme ${weeklyHours} paling sesuai dengan target waktu dan skill awalmu.`,
      dataUsed: [
        `Profil: ${user?.name || 'Peserta'} (${draftAnswers.background})`,
        `Skill awal: ${currentSkills.join(', ')}`,
        `Kebutuhan skill lowongan target ${targetRole}`,
      ],
      impact: currentProgress?.roadmap
        ? `Roadmap aktif diperbarui ke v${nextVersion} (±${proposedRoadmap.totalWeeks} minggu). Riwayat roadmap lama tetap tersimpan di Profil.`
        : `Roadmap 5 level (±${proposedRoadmap.totalWeeks} minggu) aktif di Dashboard.`,
      proposedRoadmap,
      draftAnswers,
    };

    return {
      id: `run-${Date.now()}`,
      goalText: cleaned,
      targetRole,
      trackName,
      createdAt: new Date().toISOString(),
      steps,
      approvalRequest,
    };
  },

  /**
   * Menjalankan 1 langkah agen (simulasi delay jaringan + simulasi gagal untuk uji tombol Coba Lagi).
   */
  async executeStep(step, { shouldFail = false } = {}) {
    await simulateNetworkDelay(480, 720);
    if (shouldFail) {
      return {
        ...step,
        status: 'failed',
        summary: 'Gagal mengambil data sementara. Klik Coba Lagi untuk mengulang langkah ini.',
      };
    }
    return {
      ...step,
      status: 'completed',
      summary: step.successSummary,
    };
  },

  /**
   * Helper membuat objek permintaan persetujuan yang konsisten untuk Portofolio & Lamaran Vendor.
   */
  buildApprovalRequest({ actionType, title, whatWillBeDone, reason, dataUsed = [], impact }) {
    return {
      id: `apr-${actionType}-${Date.now()}`,
      actionType,
      title,
      whatWillBeDone,
      reason,
      dataUsed,
      impact,
    };
  },
};
