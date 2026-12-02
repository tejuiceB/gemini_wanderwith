import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "WanderWith – Free AI Trip Planner & Group Travel App",
        short_name: "WanderWith",
        description:
            "Free AI-powered trip planner and group travel app. Create itineraries, plan trips with friends, track budgets, and join curated experiences.",
        start_url: "/",
        display: "standalone",
        background_color: "#FFFFFF",
        theme_color: "#4F46E5",
        lang: "en",
        categories: ["travel", "lifestyle", "productivity"],
        icons: [
            {
                src: "/logo.png",
                sizes: "any",
                type: "image/png",
                purpose: "any",
            },
            {
                src: "/logo.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
            },
        ],
    };
}
