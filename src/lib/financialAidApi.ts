type ApiEnvelope<T> = {
    data?: T;
    message?: string;
    Message?: string;
    error?: string;
    Error?: string;
};

export type UploadFinancialAidRequest = {
    documentUrl: string;
    description?: string;
};

export type MyFinancialAidDocument = {
    id: string;
    documentUrl: string;
    description?: string | null;
    status: string;
    reviewNote?: string | null;
    reviewedAt?: string | null;
};

const parseJsonSafe = async (response: Response) => {
    try {
        return await response.json();
    } catch {
        return null;
    }
};

const normalizeEnvelope = <T>(payload: unknown): ApiEnvelope<T> => {
    if (payload && typeof payload === 'object' && 'data' in payload) {
        return payload as ApiEnvelope<T>;
    }

    return { data: payload as T };
};

const parseErrorMessage = (payload: Record<string, unknown> | null, fallback: string) => String(
    payload?.message
    || payload?.Message
    || payload?.error
    || payload?.Error
    || payload?.detail
    || payload?.Detail
    || payload?.title
    || payload?.Title
    || fallback,
);

const request = async <T>(path: string, method: 'GET' | 'POST', body?: unknown): Promise<T> => {
    const response = await fetch(path, {
        method,
        headers: {
            Accept: 'application/json',
            ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        credentials: 'include',
        cache: 'no-store',
        ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const payload = await parseJsonSafe(response);
    const payloadObject = payload && typeof payload === 'object' ? payload as Record<string, unknown> : null;
    if (!response.ok) {
        throw new Error(parseErrorMessage(payloadObject, 'Request failed.'));
    }

    return normalizeEnvelope<T>(payload).data as T;
};

export const uploadFinancialAidDocument = (input: UploadFinancialAidRequest) => (
    request('/api/financial-aid/upload', 'POST', input)
);

export const getMyFinancialAidDocuments = () => (
    request<MyFinancialAidDocument[]>('/api/financial-aid/mine', 'GET')
);
