import React from "react";

/**
 * Kumpulan ikon kantor satu warna (monokrom currentColor) bergaya soft-pixel.
 * Menggunakan stroke & bentuk rapi agar tidak bersaing dengan warna aksen pastel.
 */
export function FolderIcon({ className = "w-5 h-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M3 6.5C3 5.67 3.67 5 4.5 5H9.2L11 7.2H19.5C20.33 7.2 21 7.87 21 8.7V18C21 18.83 20.33 19.5 19.5 19.5H4.5C3.67 19.5 3 18.83 3 18V6.5Z" />
            <path d="M3 10.5H21" opacity="0.45" />
        </svg>
    );
}

export function DocumentIcon({ className = "w-5 h-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M6 3.5H14L18.5 8V19.5C18.5 20.05 18.05 20.5 17.5 20.5H6.5C5.95 20.5 5.5 20.05 5.5 19.5V4.5C5.5 3.95 5.95 3.5 6 3.5Z" />
            <path d="M14 3.5V8H18.5" />
            <path d="M8.5 12H15.5M8.5 15.5H13.5" />
        </svg>
    );
}

export function ComputerIcon({ className = "w-5 h-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <rect x="3" y="3.5" width="18" height="12.5" rx="2" />
            <path d="M9.5 16V19.5M14.5 16V19.5M7 19.5H17" />
            <path d="M6.5 7.5H10" opacity="0.55" />
        </svg>
    );
}

export function StaplerIcon({ className = "w-5 h-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <rect x="3" y="16" width="18" height="3.5" rx="1" />
            <path d="M4.5 13L16 8.2C18 7.4 20.2 8.5 20.7 10.6L21 12.5H5.5C4.8 12.5 4.5 12.8 4.5 13Z" />
            <path d="M7 13V16" />
        </svg>
    );
}

export function StickyNoteIcon({ className = "w-5 h-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M4.5 4.5H19.5V15L15 19.5H4.5V4.5Z" />
            <path d="M15 19.5V15H19.5" />
            <path d="M8 9H15M8 12.5H12.5" opacity="0.6" />
        </svg>
    );
}

export function BriefcaseIcon({ className = "w-5 h-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <rect x="8.5" y="4" width="7" height="3.5" rx="1" />
            <rect x="3" y="7.5" width="18" height="12.5" rx="2" />
            <path d="M3 12.5H21" opacity="0.5" />
            <path d="M11 12.5H13" />
        </svg>
    );
}

export function SparkleIcon({ className = "w-5 h-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M12 3.5L14 9.5L20 11.5L14 13.5L12 19.5L10 13.5L4 11.5L10 9.5L12 3.5Z" />
        </svg>
    );
}

export function CheckBadgeIcon({ className = "w-5 h-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
            <path d="M8 12.3L10.8 15L16.2 9.2" />
        </svg>
    );
}

export function LockIcon({ className = "w-4 h-4" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M8 10V7.5C8 5.29 9.79 3.5 12 3.5C14.21 3.5 16 5.29 16 7.5V10" />
            <rect x="5" y="10" width="14" height="10" rx="2.2" />
            <circle cx="12" cy="15" r="1.1" fill="currentColor" stroke="none" />
        </svg>
    );
}

export function LogoutIcon({ className = "w-5 h-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M10 4H6C4.9 4 4 4.9 4 6V18C4 19.1 4.9 20 6 20H10" />
            <path d="M15 8L19 12L15 16" />
            <path d="M19 12H9" />
        </svg>
    );
}
