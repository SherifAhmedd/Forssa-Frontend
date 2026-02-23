// API Configuration
// Use environment variable for API base URL, fallback to localhost for development
// Note: NEXT_PUBLIC_* variables are replaced at build time by Next.js
export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const CERTIFICATE_ENDPOINT_PATTERNS = {
    view: [
        process.env.NEXT_PUBLIC_CERTIFICATE_VIEW_PATH,
        '/api/Certificates/course/{courseId}',
    ].filter((value): value is string => Boolean(value && value.trim())),
    download: [
        process.env.NEXT_PUBLIC_CERTIFICATE_DOWNLOAD_PATH,
        '/api/Certificates/course/{courseId}',
    ].filter((value): value is string => Boolean(value && value.trim())),
};

export function buildCertificateEndpoints(courseId: string, mode: 'view' | 'download'): string[] {
    const patterns = CERTIFICATE_ENDPOINT_PATTERNS[mode];

    return patterns.map((pattern) => {
        const resolvedPath = pattern.replace('{courseId}', encodeURIComponent(courseId));
        if (resolvedPath.startsWith('http://') || resolvedPath.startsWith('https://')) {
            return resolvedPath;
        }
        return `${API_BASE_URL}${resolvedPath.startsWith('/') ? '' : '/'}${resolvedPath}`;
    });
}
