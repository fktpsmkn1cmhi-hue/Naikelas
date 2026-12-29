import React from "react";
import { AppProvider } from "./context/AppContext";
import AppRouter from "./routes/AppRouter";

class AppErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, message: "" };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            message: error?.message || "Terjadi kesalahan yang tidak terduga saat memuat aplikasi.",
        };
    }

    componentDidCatch(error, info) {
        console.error("Naikelas runtime error:", error, info);
    }

    handleReload = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div
                    className="min-h-screen flex items-center justify-center p-4"
                    style={{
                        backgroundColor: "var(--ivory-desk, #f5edd6)",
                        color: "var(--stapler-ink, #241d18)",
                    }}
                >
                    <div
                        className="w-full max-w-md p-6 rounded-[12px] space-y-4"
                        style={{
                            backgroundColor: "var(--ivory-paper, #ffffff)",
                            border: "2px solid var(--stapler-ink, #241d18)",
                            boxShadow: "4px 4px 0 rgba(36, 29, 24, 0.22)",
                        }}
                        role="alert"
                    >
                        <h1 className="font-pixel text-2xl m-0">Ups, terjadi kendala tampilan</h1>
                        <p
                            className="text-sm m-0"
                            style={{ color: "var(--graphite-secondary, #4e4238)" }}
                        >
                            Aplikasi mengalami kesalahan saat merender halaman. Coba muat ulang
                            halaman di bawah ini.
                        </p>
                        <div
                            className="p-3 rounded-[6px] text-xs font-mono break-words"
                            style={{
                                backgroundColor: "var(--stamp-blush-bg, #ffd9ea)",
                                color: "var(--stamp-blush-ink, #780b3b)",
                            }}
                        >
                            {this.state.message}
                        </div>
                        <button
                            type="button"
                            onClick={this.handleReload}
                            className="y2k-bevel-btn y2k-btn-primary px-4 py-2.5 text-sm"
                        >
                            Muat Ulang Halaman
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default function App() {
    return (
        <AppErrorBoundary>
            <AppProvider>
                <AppRouter />
            </AppProvider>
        </AppErrorBoundary>
    );
}
