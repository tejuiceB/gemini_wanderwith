import { Metadata } from "next";
import { notFound } from "next/navigation";
import { destinations, Destination } from "@/lib/destinationData";
import DestinationDetailClient from "./DestinationDetailClient";

export async function generateStaticParams() {
    return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const dest = destinations.find((d) => d.slug === slug);
    if (!dest) return {};

    const title = `Plan a Group Trip to ${dest.name} (${dest.country}) - Free AI Itinerary & Guide`;
    const description = `Plan the ultimate group trip to ${dest.name}, ${dest.country}. Complete day-by-day itinerary, realistic budget breakdown (${dest.avgBudget}), best time to visit (${dest.bestTime}), local hidden gems, and travel tips with WanderWith.`;

    const allKeywords = [
        `${dest.name} group trip`,
        `${dest.name} trip planner`,
        `${dest.name} itinerary`,
        `plan trip to ${dest.name}`,
        `${dest.name} travel guide`,
        `${dest.name} budget breakdown`,
        `best time to visit ${dest.name}`,
        `${dest.name} vacation planner`,
        `${dest.country} group travel`,
        ...(dest.metaKeywords || []),
    ];

    return {
        title,
        description,
        keywords: allKeywords,
        alternates: { canonical: `https://www.wanderwith.online/destinations/${dest.slug}` },
        openGraph: {
            title,
            description,
            url: `https://www.wanderwith.online/destinations/${dest.slug}`,
            siteName: "WanderWith",
            images: [
                {
                    url: dest.image,
                    width: 1200,
                    height: 630,
                    alt: dest.imageAlt,
                },
            ],
            type: "article",
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [dest.image],
        },
    };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const dest = destinations.find((d) => d.slug === slug);
    if (!dest) notFound();

    // Select 3 related destinations
    const related = destinations.filter((d) => d.slug !== dest.slug).slice(0, 3);

    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "TouristDestination",
                name: dest.name,
                description: dest.description,
                image: dest.image,
                touristType: dest.idealFor,
                containedInPlace: {
                    "@type": "Country",
                    name: dest.country,
                },
            },
            {
                "@type": "ItemList",
                name: `${dest.name} Group Travel Itinerary`,
                description: `Suggested day-by-day itinerary for traveling in ${dest.name}`,
                itemListElement: dest.itinerary.map((day, i) => ({
                    "@type": "ListItem",
                    position: i + 1,
                    name: `${day.day}: ${day.title}`,
                    description: day.activities.join(". "),
                })),
            },
            {
                "@type": "FAQPage",
                mainEntity: dest.faq.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                    { "@type": "ListItem", position: 2, name: "Destinations", item: "https://www.wanderwith.online/destinations" },
                    { "@type": "ListItem", position: 3, name: dest.name, item: `https://www.wanderwith.online/destinations/${dest.slug}` },
                ],
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <DestinationDetailClient dest={dest} related={related} />
        </>
    );
}
