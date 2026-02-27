type ApiEnvelope<T> = {
    data?: T;
    message?: string;
    Message?: string;
    error?: string;
    Error?: string;
};

export type AdminReviewRequest = {
    reviewNote?: string;
    instructorPositionOverride?: string;
};

export type InstructorRequestDTO = {
    id: string;
    userId: string;
    email: string;
    fullName: string;
    requestedPosition: string;
    status: string;
    createdAt: string;
};

export type FinancialAidDocumentDTO = {
    id: string;
    userId: string;
    email: string;
    fullName: string;
    documentUrl: string;
    description?: string | null;
    status: string;
    createdAt: string;
};

export type PendingSuccessStoryDTO = {
    id: string;
    userId: string;
    email: string;
    fullName: string;
    content: string;
    rating: number;
    courseId?: string | null;
    achievement?: string | null;
    createdAt: string;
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

const request = async <T>(
    path: string,
    method: 'GET' | 'POST',
    adminPassword: string,
    body?: unknown,
): Promise<T> => {
    const response = await fetch(path, {
        method,
        headers: {
            Accept: 'application/json',
            'X-Admin-Password': adminPassword,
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

export const getPendingInstructorRequests = (adminPassword: string) => (
    request<InstructorRequestDTO[]>('/api/admin/moderation/instructor-requests/pending', 'GET', adminPassword)
);

export const approveInstructorRequest = (requestId: string, adminPassword: string, body?: AdminReviewRequest) => (
    request(`/api/admin/moderation/instructor-requests/${encodeURIComponent(requestId)}/approve`, 'POST', adminPassword, body || {})
);

export const rejectInstructorRequest = (requestId: string, adminPassword: string, body?: AdminReviewRequest) => (
    request(`/api/admin/moderation/instructor-requests/${encodeURIComponent(requestId)}/reject`, 'POST', adminPassword, body || {})
);

export const getPendingFinancialAidDocuments = (adminPassword: string) => (
    request<FinancialAidDocumentDTO[]>('/api/admin/moderation/financial-aid/pending', 'GET', adminPassword)
);

export const approveFinancialAidDocument = (documentId: string, adminPassword: string, body?: AdminReviewRequest) => (
    request(`/api/admin/moderation/financial-aid/${encodeURIComponent(documentId)}/approve`, 'POST', adminPassword, body || {})
);

export const rejectFinancialAidDocument = (documentId: string, adminPassword: string, body?: AdminReviewRequest) => (
    request(`/api/admin/moderation/financial-aid/${encodeURIComponent(documentId)}/reject`, 'POST', adminPassword, body || {})
);

export const getPendingSuccessStories = (adminPassword: string) => (
    request<PendingSuccessStoryDTO[]>('/api/admin/moderation/success-stories/pending', 'GET', adminPassword)
);

export const approveSuccessStory = (storyId: string, adminPassword: string, body?: AdminReviewRequest) => (
    request(`/api/admin/moderation/success-stories/${encodeURIComponent(storyId)}/approve`, 'POST', adminPassword, body || {})
);

export const rejectSuccessStory = (storyId: string, adminPassword: string, body?: AdminReviewRequest) => (
    request(`/api/admin/moderation/success-stories/${encodeURIComponent(storyId)}/reject`, 'POST', adminPassword, body || {})
);
