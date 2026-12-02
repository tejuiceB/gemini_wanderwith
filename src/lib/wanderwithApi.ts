const configuredApiUrl =
    process.env.WANDERWITH_API_URL || process.env.NEXT_PUBLIC_BACKEND_URL || '';

function apiUrl(path: string): URL {
    const base = new URL(configuredApiUrl);
    if (base.protocol !== 'https:' && base.hostname !== 'localhost') {
        throw new Error('WANDERWITH_API_URL must use HTTPS.');
    }
    return new URL(path, base.toString().endsWith('/') ? base : `${base}/`);
}

export async function getPublicJson<T>(path: string): Promise<T | null> {
    if (!configuredApiUrl) {
        console.error('WANDERWITH_API_URL is not configured.');
        return null;
    }

    const response = await fetch(apiUrl(path), {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
    });
    if (response.status === 404) return null;
    if (!response.ok) {
        console.error(`WanderWith API request failed with status ${response.status}.`);
        return null;
    }
    return response.json() as Promise<T>;
}
