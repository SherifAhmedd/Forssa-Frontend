function parseDurationStringToSeconds(value: string): number {
    const input = value.trim().toLowerCase();
    if (!input) return 0;

    const hhmmss = input.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
    if (hhmmss) {
        const first = Number(hhmmss[1]);
        const second = Number(hhmmss[2]);
        const third = hhmmss[3] ? Number(hhmmss[3]) : undefined;

        if (third !== undefined) {
            return first * 3600 + second * 60 + third;
        }

        return first * 60 + second;
    }

    const hourMatch = input.match(/(\d+)\s*h/);
    const minuteMatch = input.match(/(\d+)\s*m/);
    const secondMatch = input.match(/(\d+)\s*s/);

    if (hourMatch || minuteMatch || secondMatch) {
        const hours = hourMatch ? Number(hourMatch[1]) : 0;
        const minutes = minuteMatch ? Number(minuteMatch[1]) : 0;
        const seconds = secondMatch ? Number(secondMatch[1]) : 0;
        return hours * 3600 + minutes * 60 + seconds;
    }

    const numeric = Number(input);
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
}

export function getLessonDurationSeconds(lesson: Record<string, any>): number {
    if (!lesson) return 0;

    const directSeconds = [
        lesson.duration_seconds,
        lesson.durationSeconds,
        lesson.video_duration_seconds,
        lesson.videoDurationSeconds,
    ].find((value) => Number.isFinite(Number(value)) && Number(value) > 0);

    if (directSeconds !== undefined) {
        return Number(directSeconds);
    }

    const directMinutes = [
        lesson.duration_minutes,
        lesson.durationMinutes,
        lesson.video_duration_minutes,
        lesson.videoDurationMinutes,
    ].find((value) => Number.isFinite(Number(value)) && Number(value) > 0);

    if (directMinutes !== undefined) {
        return Number(directMinutes) * 60;
    }

    const durationString = [
        lesson.duration,
        lesson.video_duration,
        lesson.length,
    ].find((value) => typeof value === 'string' && value.trim().length > 0);

    if (typeof durationString === 'string') {
        return parseDurationStringToSeconds(durationString);
    }

    return 0;
}

export function formatLessonDuration(totalSeconds: number): string {
    if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '00:00';

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);

    if (hours > 0) {
        return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatCourseDuration(totalSeconds: number): string {
    if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '0s';

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);

    if (hours > 0) {
        if (minutes === 0) return `${hours}h`;
        return `${hours}h ${minutes}m`;
    }

    if (minutes > 0) {
        if (seconds === 0) return `${minutes}m`;
        return `${minutes}m ${seconds}s`;
    }

    return `${seconds}s`;
}
