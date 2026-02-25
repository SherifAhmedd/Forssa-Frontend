import type { ApiEnvelope, FollowUserItemDTO, HomeFeedDTO, UserConnectionsDTO } from '../types/follows';

const parseJsonSafe = async (response: Response) => {
    try {
        return await response.json();
    } catch {
        return null;
    }
};

const toStringSafe = (value: unknown): string => (typeof value === 'string' ? value : value == null ? '' : String(value));

const toNullableString = (value: unknown): string | null => {
    const normalized = toStringSafe(value).trim();
    return normalized.length > 0 ? normalized : null;
};

const readAny = (source: any, keys: string[]): any => {
    if (!source || typeof source !== 'object') return undefined;
    for (const key of keys) {
        if (key in source) return source[key];
    }
    return undefined;
};

const readArrayCandidate = (payload: any, keys: string[]): any[] => {
    if (Array.isArray(payload)) return payload;

    const direct = readAny(payload, keys);
    if (Array.isArray(direct)) return direct;

    const nestedData = readAny(payload, ['data', 'Data', 'result', 'Result', 'value', 'Value']);
    if (Array.isArray(nestedData)) return nestedData;

    const nested = readAny(nestedData, keys);
    if (Array.isArray(nested)) return nested;

    return [];
};

const normalizeRole = (value: unknown): 'Student' | 'Instructor' => {
    const roleText = toStringSafe(value).toLowerCase();
    return roleText.includes('instructor') ? 'Instructor' : 'Student';
};

const mapFollowUser = (item: any): FollowUserItemDTO => {
    const userId = toStringSafe(readAny(item, ['userId', 'UserId', 'user_id', 'id', 'Id'])).trim();
    const supabaseId = toStringSafe(readAny(item, ['supabaseId', 'SupabaseId', 'supabase_id', 'authId', 'AuthId'])).trim();

    return {
        userId,
        supabaseId,
        role: normalizeRole(readAny(item, ['role', 'Role'])),
        fullName: toNullableString(readAny(item, ['fullName', 'FullName', 'name', 'Name'])),
        username: toNullableString(readAny(item, ['username', 'Username', 'userName', 'UserName'])),
        avatarUrl: toNullableString(readAny(item, ['avatarUrl', 'AvatarUrl', 'avatar', 'Avatar'])),
        instructorPosition: toNullableString(readAny(item, ['instructorPosition', 'InstructorPosition', 'position', 'Position'])),
        followedAt: toStringSafe(readAny(item, ['followedAt', 'FollowedAt', 'createdAt', 'CreatedAt', 'created_at'])) || new Date().toISOString(),
    };
};

const normalizeFollowUsers = (payload: any, listKey: 'following' | 'followers'): FollowUserItemDTO[] => {
    const candidates = listKey === 'following'
        ? ['following', 'Following', 'items', 'Items', 'users', 'Users']
        : ['followers', 'Followers', 'items', 'Items', 'users', 'Users'];

    const rows = readArrayCandidate(payload, candidates);
    return rows.map(mapFollowUser);
};

const mapHomeCourse = (item: any) => ({
    courseId: toStringSafe(readAny(item, ['courseId', 'CourseId', 'course_id', 'id', 'Id'])).trim(),
    courseTitle: toStringSafe(readAny(item, ['courseTitle', 'CourseTitle', 'title', 'Title'])).trim(),
    courseDescription: toNullableString(readAny(item, ['courseDescription', 'CourseDescription', 'description', 'Description'])),
    thumbnailUrl: toNullableString(readAny(item, ['thumbnailUrl', 'ThumbnailUrl', 'thumbnail', 'Thumbnail'])),
    createdAt: toStringSafe(readAny(item, ['createdAt', 'CreatedAt', 'publishedAt', 'PublishedAt', 'created_at'])) || new Date().toISOString(),
    instructorId: toStringSafe(readAny(item, ['instructorId', 'InstructorId', 'instructor_id'])).trim(),
    instructorName: toNullableString(readAny(item, ['instructorName', 'InstructorName', 'authorName', 'AuthorName'])),
    instructorUsername: toNullableString(readAny(item, ['instructorUsername', 'InstructorUsername', 'authorUsername', 'AuthorUsername'])),
});

const mapHomeCertificate = (item: any) => ({
    studentId: toStringSafe(readAny(item, ['studentId', 'StudentId', 'student_id', 'userId', 'UserId'])).trim(),
    studentName: toNullableString(readAny(item, ['studentName', 'StudentName', 'name', 'Name'])),
    studentUsername: toNullableString(readAny(item, ['studentUsername', 'StudentUsername', 'username', 'Username'])),
    courseId: toStringSafe(readAny(item, ['courseId', 'CourseId', 'course_id', 'id', 'Id'])).trim(),
    courseTitle: toStringSafe(readAny(item, ['courseTitle', 'CourseTitle', 'title', 'Title'])).trim(),
    completedAt: toStringSafe(readAny(item, ['completedAt', 'CompletedAt', 'createdAt', 'CreatedAt', 'completed_at'])) || new Date().toISOString(),
});

const normalizeHomeFeed = (payload: any): HomeFeedDTO => {
    const root = payload && typeof payload === 'object' && 'data' in payload ? payload.data : payload;

    const newCoursesRows = readArrayCandidate(root, ['newCourses', 'NewCourses', 'courses', 'Courses']);
    const newCertificatesRows = readArrayCandidate(root, ['newCertificates', 'NewCertificates', 'certificates', 'Certificates']);
    const newFollowersRows = readArrayCandidate(root, ['newFollowers', 'NewFollowers', 'followers', 'Followers']);

    return {
        role: toStringSafe(readAny(root, ['role', 'Role'])) || '',
        newCourses: newCoursesRows.map(mapHomeCourse),
        newCertificates: newCertificatesRows.map(mapHomeCertificate),
        newFollowers: newFollowersRows.map(mapFollowUser),
    };
};

const normalizeCount = (value: unknown, fallback: number): number => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

const normalizeUserConnections = (payload: any): UserConnectionsDTO => {
    const root = payload && typeof payload === 'object' && 'data' in payload ? payload.data : payload;
    const followers = normalizeFollowUsers(root, 'followers');
    const following = normalizeFollowUsers(root, 'following');

    return {
        followers,
        following,
        followersCount: normalizeCount(readAny(root, ['followersCount', 'FollowersCount', 'followers_count']), followers.length),
        followingCount: normalizeCount(readAny(root, ['followingCount', 'FollowingCount', 'following_count']), following.length),
    };
};

const normalizeEnvelope = <T>(payload: any): ApiEnvelope<T> => {
    if (payload && typeof payload === 'object' && 'data' in payload) {
        return payload as ApiEnvelope<T>;
    }

    return {
        data: (payload as T) ?? (null as T),
    };
};

const request = async <T>(path: string, method: 'GET' | 'POST' | 'DELETE'): Promise<ApiEnvelope<T>> => {
    const response = await fetch(path, {
        method,
        headers: {
            Accept: 'application/json',
        },
        credentials: 'include',
        cache: 'no-store',
    });

    const payload = await parseJsonSafe(response);
    if (!response.ok) {
        const backendMessage =
            payload?.message
            || payload?.Message
            || payload?.error
            || payload?.Error
            || payload?.detail
            || payload?.Detail
            || payload?.title
            || payload?.Title
            || 'Request failed.';
        throw new Error(`${String(backendMessage)} [${method} ${path}] (status ${response.status})`);
    }

    return normalizeEnvelope<T>(payload);
};

export const followUser = async (targetUserId: string) => {
    return request<boolean>(`/api/follows/${encodeURIComponent(targetUserId)}`, 'POST');
};

export const unfollowUser = async (targetUserId: string) => {
    return request<boolean>(`/api/follows/${encodeURIComponent(targetUserId)}`, 'DELETE');
};

export const getFollowingList = async () => {
    const response = await request<any>('/api/follows/following', 'GET');
    return {
        ...response,
        data: normalizeFollowUsers(response.data, 'following'),
    } as ApiEnvelope<FollowUserItemDTO[]>;
};

export const getFollowersList = async () => {
    const response = await request<any>('/api/follows/followers', 'GET');
    return {
        ...response,
        data: normalizeFollowUsers(response.data, 'followers'),
    } as ApiEnvelope<FollowUserItemDTO[]>;
};

export const getHomeFeed = async () => {
    const response = await request<any>('/api/follows/home-feed', 'GET');
    return {
        ...response,
        data: normalizeHomeFeed(response.data),
    } as ApiEnvelope<HomeFeedDTO>;
};

export const getUserConnections = async (userId: string) => {
    const response = await request<any>(`/api/follows/users/${encodeURIComponent(userId)}/connections`, 'GET');
    return {
        ...response,
        data: normalizeUserConnections(response.data),
    } as ApiEnvelope<UserConnectionsDTO>;
};
