type ApiEnvelope<T> = {
    data?: T;
    message?: string;
    Message?: string;
    error?: string;
    Error?: string;
};

export type StripeConfigDTO = {
    publishableKey: string;
    currency: string;
};

export type CreatePaymentIntentResponseDTO = {
    requiresPayment: boolean;
    enrolled?: boolean;
    courseId: string;
    amount?: number;
    currency?: string;
    paymentIntentId?: string;
    clientSecret?: string;
    publishableKey?: string;
};

export type ConfirmEnrollmentResponseDTO = {
    enrolled: boolean;
    courseId: string;
};

const parseJsonSafe = async (response: Response) => {
    try {
        return await response.json();
    } catch {
        return null;
    }
};

const readErrorMessage = (payload: Record<string, unknown> | null, fallback: string) => {
    return String(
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
};

const normalizeEnvelope = <T>(payload: unknown): ApiEnvelope<T> => {
    if (payload && typeof payload === 'object' && 'data' in payload) {
        return payload as ApiEnvelope<T>;
    }

    return { data: payload as T };
};

const request = async <T>(path: string, method: 'GET' | 'POST', body?: unknown): Promise<ApiEnvelope<T>> => {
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
        throw new Error(readErrorMessage(payloadObject, 'Request failed.'));
    }

    return normalizeEnvelope<T>(payload);
};

export const getStripeConfig = async () => {
    const response = await request<StripeConfigDTO>('/api/enrollments/stripe-config', 'GET');
    return response.data ?? { publishableKey: '', currency: 'usd' };
};

export const createPaymentIntent = async (courseId: string) => {
    const response = await request<CreatePaymentIntentResponseDTO>('/api/enrollments/create-payment-intent', 'POST', {
        courseId,
    });
    return response.data;
};

export const confirmEnrollment = async (courseId: string, paymentIntentId?: string) => {
    const response = await request<ConfirmEnrollmentResponseDTO>('/api/enrollments/confirm', 'POST', {
        courseId,
        paymentIntentId: paymentIntentId ?? null,
    });
    return response.data;
};
