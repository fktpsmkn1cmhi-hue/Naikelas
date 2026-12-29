import React, { useEffect, useRef } from "react";
import PixelWindow from "../../components/PixelWindow";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import VendorLogo from "./VendorLogo";
import { BriefcaseIcon } from "../../components/OfficeIcons";

/**
 * Panel ringkas profil vendor (aksesibel role="dialog", tutup dengan Esc).
 */
export default function VendorProfileModal({
    vendor,
    jobs = [],
    appliedIds = [],
    onApply,
    onClose,
}) {
    const closeBtnRef = useRef(null);

    useEffect(() => {
        if (!vendor) return undefined;
        closeBtnRef.current?.focus();

        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                onClose();
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [vendor, onClose]);

    if (!vendor) return null;

    return (
        <div
            className="intro-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
            data-lenis-prevent
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="vendor-modal-title"
                className="intro-dialog-enter w-full max-w-xl max-h-[86vh] overflow-y-auto"
            >
                <PixelWindow
                    title={`profil_vendor_${vendor.code.toLowerCase()}.dir`}
                    tone="blue"
                    icon={<BriefcaseIcon className="w-4 h-4" />}
                    rightSlot={<Badge tone="neutral">Data contoh</Badge>}
                    statusLeft={`Bidang: ${vendor.sector}`}
                    statusRight={`${jobs.length} lowongan contoh`}
                    bodyClassName="p-5 sm:p-6 space-y-5"
                >
                    {/* Header Vendor */}
                    <div className="flex items-start gap-4">
                        <VendorLogo
                            code={vendor.code}
                            tone={vendor.logoTone}
                            size={56}
                            name={vendor.name}
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                            <h2
                                id="vendor-modal-title"
                                className="font-pixel text-2xl m-0 leading-tight"
                            >
                                {vendor.name}
                            </h2>
                            <div
                                className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium"
                                style={{ color: "var(--pencil-tertiary)" }}
                            >
                                <span>{vendor.sector}</span>
                                <span>{vendor.address}</span>
                            </div>
                        </div>
                    </div>

                    <p className="text-sm m-0" style={{ color: "var(--graphite-secondary)" }}>
                        {vendor.description}
                    </p>

                    {/* Daftar Lowongan Vendor Ini */}
                    <div className="space-y-3">
                        <h3 className="font-pixel text-lg m-0">Daftar Lowongan di Vendor Ini</h3>
                        <div className="space-y-2.5">
                            {jobs.map((job) => {
                                const isApplied = appliedIds.includes(job.id);
                                return (
                                    <div
                                        key={job.id}
                                        className="y2k-subpanel p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                    >
                                        <div className="space-y-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span
                                                    className="font-semibold text-sm"
                                                    style={{ color: "var(--stapler-ink)" }}
                                                >
                                                    {job.title}
                                                </span>
                                                <Badge tone="mint" className="tabular-nums">
                                                    Cocok {job.matchScore}%
                                                </Badge>
                                            </div>
                                            <div
                                                className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs tabular-nums"
                                                style={{ color: "var(--graphite-secondary)" }}
                                            >
                                                <span>{job.type}</span>
                                                <span>{job.location}</span>
                                                <span>{job.salary}</span>
                                            </div>
                                        </div>

                                        <Button
                                            variant={isApplied ? "mint" : "primary"}
                                            size="sm"
                                            onClick={() => onApply(job)}
                                        >
                                            {isApplied ? "Dikunjungi" : "Lamar / Kunjungi"}
                                        </Button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Aksi Bawah */}
                    <div
                        className="pt-3 flex items-center justify-between gap-3"
                        style={{ borderTop: "1px solid var(--hairline-subtle)" }}
                    >
                        <a
                            href={vendor.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs sm:text-sm font-semibold underline"
                            style={{ color: "var(--folder-sky-ink)" }}
                        >
                            Kunjungi situs vendor (link contoh)
                        </a>
                        <Button ref={closeBtnRef} variant="ghost" size="sm" onClick={onClose}>
                            Tutup
                        </Button>
                    </div>
                </PixelWindow>
            </div>
        </div>
    );
}
