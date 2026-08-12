import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import api from '@/lib/api';
import { socket } from '@/lib/socket';
import { debounce } from '@/lib/utils';

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    createdAt: string;
    content?: string;
    metadata?: Record<string, unknown> & { type?: string; studentId?: string };
}

interface NotificationsData {
    notifications: Notification[];
    unreadCount: number;
    linkCounts: Record<string, number>;
}

async function fetchNotifications(limit: number): Promise<NotificationsData> {
    const res = await api.get(`/notifications?limit=${limit}`);
    if (!res.data.success) {
        throw new Error('Failed to fetch notifications');
    }

    const data = res.data.data;
    if (Array.isArray(data)) {
        return {
            notifications: data,
            unreadCount: data.filter((n: Notification) => !n.isRead).length,
            linkCounts: {},
        };
    }

    return {
        notifications: data.notifications ?? [],
        unreadCount: data.unreadCount ?? 0,
        linkCounts: data.linkCounts ?? {},
    };
}

export function useNotifications(limit = 5) {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: ['notifications', limit],
        queryFn: () => fetchNotifications(limit),
    });

    useEffect(() => {
        const invalidate = debounce(() => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }, 500);

        socket.on('refresh_badges', invalidate);
        return () => {
            socket.off('refresh_badges', invalidate);
        };
    }, [queryClient]);

    return query;
}
