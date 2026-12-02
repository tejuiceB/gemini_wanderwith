import { ImageResponse } from "next/og";

// Route segment config
export const alt = "WanderWith – Free AI Trip Planner & Itinerary Maker";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Dynamically generated Open Graph / social share image.
// Replaces the previously-missing static /og-image.jpg so every share
// (and the JSON-LD screenshot) resolves to a real, on-brand image.
export default function OpengraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: "72px 80px",
                    background:
                        "linear-gradient(135deg, #0F172A 0%, #1E1B4B 55%, #312E81 100%)",
                    fontFamily: "sans-serif",
                    color: "#FFFFFF",
                    position: "relative",
                }}
            >
                {/* Ambient glow */}
                <div
                    style={{
                        position: "absolute",
                        top: -160,
                        right: -120,
                        width: 520,
                        height: 520,
                        borderRadius: "50%",
                        background:
                            "radial-gradient(circle, rgba(129,140,248,0.45) 0%, rgba(129,140,248,0) 70%)",
                        display: "flex",
                    }}
                />

                {/* Top row: brand + pill */}
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 68,
                            height: 68,
                            borderRadius: 20,
                            background:
                                "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
                            fontSize: 40,
                            fontWeight: 800,
                        }}
                    >
                        W
                    </div>
                    <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>
                        WanderWith
                    </div>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            padding: "8px 18px",
                            borderRadius: 999,
                            background: "rgba(99,102,241,0.25)",
                            border: "1px solid rgba(129,140,248,0.5)",
                            fontSize: 22,
                            fontWeight: 700,
                            color: "#C7D2FE",
                        }}
                    >
                        AI-Powered
                    </div>
                </div>

                {/* Headline */}
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    <div
                        style={{
                            display: "flex",
                            fontSize: 76,
                            fontWeight: 800,
                            lineHeight: 1.05,
                            letterSpacing: "-0.03em",
                            maxWidth: 900,
                        }}
                    >
                        Free AI Trip Planner & Itinerary Maker
                    </div>
                    <div
                        style={{
                            display: "flex",
                            fontSize: 32,
                            color: "#CBD5E1",
                            maxWidth: 880,
                            lineHeight: 1.35,
                        }}
                    >
                        Plan trips with friends — AI itineraries, group chat, shared
                        budgets & polls. No ads. Privacy-first.
                    </div>
                </div>

                {/* Bottom row */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 28,
                        fontSize: 26,
                        color: "#A5B4FC",
                        fontWeight: 600,
                    }}
                >
                    <div style={{ display: "flex" }}>✓ 100% Free</div>
                    <div style={{ display: "flex" }}>✓ Group Collaboration</div>
                    <div style={{ display: "flex" }}>✓ Offline Access</div>
                </div>
            </div>
        ),
        { ...size }
    );
}
