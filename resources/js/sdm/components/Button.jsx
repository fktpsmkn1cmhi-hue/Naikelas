import React from "react";

const VARIANT_CLASSES = {
    primary: "y2k-btn-primary",
    mint: "y2k-btn-mint",
    lavender: "y2k-btn-lavender",
    pink: "y2k-btn-danger",
    butter: "y2k-btn-butter",
    ghost: "y2k-btn-ghost",
    danger: "y2k-btn-danger",
};

const SIZE_CLASSES = {
    sm: "px-3.5 py-2 text-xs sm:text-sm min-h-[44px] min-w-[44px]",
    md: "px-4 py-2.5 text-sm sm:text-[15px] min-h-[44px] min-w-[44px]",
    lg: "px-5 py-3 text-[15px] sm:text-base min-h-[48px] min-w-[44px]",
};

export default function Button({
    children,
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    fullWidth = false,
    type = "button",
    className = "",
    ...props
}) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={`y2k-bevel-btn ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${
                SIZE_CLASSES[size] || SIZE_CLASSES.md
            } ${fullWidth ? "w-full" : ""} ${className}`}
            {...props}
        >
            {loading && (
                <span
                    className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"
                    aria-hidden="true"
                />
            )}
            <span>{children}</span>
        </button>
    );
}
