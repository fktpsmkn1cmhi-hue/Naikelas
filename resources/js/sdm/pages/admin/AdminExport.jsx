import React from "react";
import { adminService } from "../../services/adminService";
import Button from "../../components/Button";
import PixelCard from "../../components/PixelCard";

export default function AdminExport() {
    const handleDownload = (url) => {
        const token = localStorage.getItem("sdm_roadmap_token");
        const link = document.createElement("a");
        link.href = `${url}?token=${encodeURIComponent(token)}`;
        link.click();
    };

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 text-[var(--y2k-text,#3a3a5c)]">Export Data</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-lg">
                <PixelCard variant="blue" padding="md">
                    <h3 className="font-semibold mb-2">Daftar Pengguna</h3>
                    <p className="text-sm text-gray-500 mb-3">
                        Export semua data user ke file CSV.
                    </p>
                    <Button size="sm" onClick={() => handleDownload(adminService.exportUsersUrl())}>
                        Download CSV
                    </Button>
                </PixelCard>

                <PixelCard variant="mint" padding="md">
                    <h3 className="font-semibold mb-2">Statistik Penggunaan</h3>
                    <p className="text-sm text-gray-500 mb-3">
                        Export ringkasan statistik ke file CSV.
                    </p>
                    <Button
                        size="sm"
                        variant="mint"
                        onClick={() => handleDownload(adminService.exportStatsUrl())}
                    >
                        Download CSV
                    </Button>
                </PixelCard>
            </div>
        </div>
    );
}
