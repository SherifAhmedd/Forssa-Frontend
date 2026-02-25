export interface FollowUserItemDTO {
    userId: string;
    supabaseId: string;
    role: 'Student' | 'Instructor';
    fullName: string | null;
    username: string | null;
    avatarUrl: string | null;
    instructorPosition: string | null;
    followedAt: string;
}

export interface HomeCourseFeedItemDTO {
    courseId: string;
    courseTitle: string;
    courseDescription: string | null;
    thumbnailUrl: string | null;
    createdAt: string;
    instructorId: string;
    instructorName: string | null;
    instructorUsername: string | null;
}

export interface HomeCertificateFeedItemDTO {
    studentId: string;
    studentName: string | null;
    studentUsername: string | null;
    courseId: string;
    courseTitle: string;
    completedAt: string;
}

export interface HomeFeedDTO {
    role: 'Student' | 'Instructor' | string;
    newCourses: HomeCourseFeedItemDTO[];
    newCertificates: HomeCertificateFeedItemDTO[];
    newFollowers: FollowUserItemDTO[];
}

export interface UserConnectionsDTO {
    followers: FollowUserItemDTO[];
    following: FollowUserItemDTO[];
    followersCount: number;
    followingCount: number;
}

export interface ApiEnvelope<T> {
    data: T;
    message?: string;
}
