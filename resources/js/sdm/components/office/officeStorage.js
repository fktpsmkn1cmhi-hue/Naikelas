const OFFICE_STORAGE_KEY = "naikelas_office_room_state_v1";

export const DEFAULT_STICKY_TASKS = [
    {
        id: "task-1",
        title: "Selesaikan materi Level 1",
        detail: "Baca artikel ringkas, tonton contoh praktik, dan kerjakan latihan kantor.",
        tag: "Belajar",
        time: "15 mnt",
        status: "active",
    },
    {
        id: "task-2",
        title: "Tinjau roadmap 5 level",
        detail: "Pastikan estimasi durasi dan target mingguan sesuai jadwalmu.",
        tag: "Roadmap",
        time: "5 mnt",
        status: "active",
    },
    {
        id: "task-3",
        title: "Cek pesan lowongan",
        detail: "Lihat contoh lowongan dan nama vendor yang cocok dengan bidangmu.",
        tag: "Karier",
        time: "10 mnt",
        status: "active",
    },
];

export const DEFAULT_OFFICE_STATE = {
    tasks: DEFAULT_STICKY_TASKS,
    checkedTopics: {}, // { [topicKey]: true }
    validatedLevels: [], // [1, 2, ...]
    nightMode: false,
};

export function loadOfficeState() {
    try {
        const raw = localStorage.getItem(OFFICE_STORAGE_KEY);
        if (!raw) return DEFAULT_OFFICE_STATE;
        const parsed = JSON.parse(raw);
        return {
            tasks: Array.isArray(parsed.tasks) ? parsed.tasks : DEFAULT_STICKY_TASKS,
            checkedTopics:
                parsed.checkedTopics && typeof parsed.checkedTopics === "object"
                    ? parsed.checkedTopics
                    : {},
            validatedLevels: Array.isArray(parsed.validatedLevels) ? parsed.validatedLevels : [],
            nightMode: Boolean(parsed.nightMode),
        };
    } catch {
        return DEFAULT_OFFICE_STATE;
    }
}

export function saveOfficeState(state) {
    try {
        localStorage.setItem(OFFICE_STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Abaikan jika penyimpanan penuh
    }
}
