import { PageHeader } from "@/components/dashboard/shared";
import api from "@/lib/api";
import { useNotifications, type Notification } from "@/hooks/useNotifications";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, Check, BellRing, BellOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { usePushNotifications } from "@/hooks/usePushNotifications";


const Notifications = () => {
    const queryClient = useQueryClient();
    const { data, isLoading: loading } = useNotifications(50);
    const notifications = data?.notifications ?? [];

    const updateCache = (updater: (items: Notification[]) => Notification[]) => {
        queryClient.setQueryData(['notifications', 50], (old: typeof data) => {
            if (!old) return old;
            const updated = updater(old.notifications);
            return {
                ...old,
                notifications: updated,
                unreadCount: updated.filter(n => !n.isRead).length,
            };
        });
        queryClient.invalidateQueries({ queryKey: ['notifications', 5] });
    };

    const markAsRead = async (id: string) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            updateCache(items => items.map(n => n.id === id ? { ...n, isRead: true } : n));
        } catch (error) {
            console.error("Failed to mark as read");
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.patch('/notifications/read-all');
            updateCache(items => items.map(n => ({ ...n, isRead: true })));
            toast({ title: "All notifications marked as read" });
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to mark all as read" });
        }
    };

    const handleStudentAction = async (notifId: string, studentId: string, action: 'approve' | 'reject') => {
        try {
            const endpoint = action === 'approve'
                ? `/colleges/approve-student/${studentId}`
                : `/colleges/reject-student/${studentId}`;

            const res = await api({
                method: action === 'approve' ? 'patch' : 'delete',
                url: endpoint
            });

            if (res.data.success) {
                toast({ title: `Student ${action === 'approve' ? 'Approved' : 'Rejected'} Successfully` });
                updateCache(items => items.map(n => n.id === notifId ? { ...n, isRead: true } : n));
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Action Failed",
                description: error.response?.data?.message || "Failed to process request"
            });
        }
    };

    const { isSupported, isSubscribed, isLoading: pushLoading, permission, subscribe, unsubscribe } = usePushNotifications();

    return (
        <>
            <PageHeader
                title="Notifications"
                description="Stay updated with your latest activities and alerts."
                action={
                    notifications.some(n => !n.isRead) ? (
                        <Button onClick={markAllAsRead} variant="outline" size="sm" className="w-full sm:w-auto">
                            <Check className="w-4 h-4 mr-2 text-green-500" /> Mark all as read
                        </Button>
                    ) : null
                }
            />

            {/* Push Notification Toggle */}
            {isSupported && (
                <div className={`mb-6 p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 lg:gap-4 ${isSubscribed ? 'bg-green-500/5 border-green-500/20' : 'bg-muted/50 border-border'}`}>
                    <div className="flex items-center gap-3">
                        {isSubscribed
                            ? <BellRing className="w-5 h-5 text-green-600 flex-shrink-0" />
                            : <BellOff className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                        }
                        <div>
                            <p className="font-semibold text-sm">
                                {isSubscribed ? '🔔 Push Notifications Enabled' : '🔕 Push Notifications Disabled'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {permission === 'denied'
                                    ? 'Blocked by browser — allow in site settings'
                                    : isSubscribed
                                        ? 'Receiving real-time alerts on this device'
                                        : 'Enable to get drive alerts, application updates & more'}
                            </p>
                        </div>
                    </div>
                    <Button
                        size="sm"
                        variant={isSubscribed ? "outline" : "default"}
                        onClick={isSubscribed ? unsubscribe : subscribe}
                        disabled={pushLoading || permission === 'denied'}
                        className="w-full sm:w-auto shrink-0"
                    >
                        {pushLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isSubscribed ? 'Disable' : 'Enable'}
                    </Button>
                </div>
            )}

            <div className="max-w-4xl mx-auto">
                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-24 bg-card rounded-xl animate-pulse border border-border" />
                        ))}
                    </div>
                ) : notifications.length > 0 ? (
                    <div className="space-y-4">
                        {notifications.map((notif) => (
                            <div
                                key={notif.id}
                                className={cn(
                                    "p-3 lg:p-4 rounded-xl border transition-all hover:bg-muted/50 flex gap-3 lg:gap-4 items-start",
                                    notif.isRead ? "bg-card border-border" : "bg-primary/5 border-primary/20 shadow-sm"
                                )}
                            >
                                <div className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                                    notif.isRead ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"
                                )}>
                                    <Bell className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 min-w-0">
                                        <h3 className={cn("font-semibold mb-1 text-sm lg:text-base", !notif.isRead && "text-primary")}>
                                            {notif.title || "New Notification"}
                                        </h3>
                                        <span className="text-xs text-muted-foreground sm:whitespace-nowrap sm:ml-2 shrink-0">
                                            {new Date(notif.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-foreground/80 mb-2">
                                        {notif.message || notif.content}
                                    </p>
                                    <div className="flex items-center gap-3 mt-3">
                                        {notif.metadata?.type === 'STUDENT_APPROVAL' && !notif.isRead && (
                                            <>
                                                <Button
                                                    size="sm"
                                                    className="h-8 bg-green-600 hover:bg-green-700"
                                                    onClick={() => handleStudentAction(notif.id, notif.metadata.studentId, 'approve')}
                                                >
                                                    Approve
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-8 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                                                    onClick={() => handleStudentAction(notif.id, notif.metadata.studentId, 'reject')}
                                                >
                                                    Reject
                                                </Button>
                                            </>
                                        )}
                                        {!notif.isRead && notif.metadata?.type !== 'STUDENT_APPROVAL' && (
                                            <button
                                                onClick={() => markAsRead(notif.id)}
                                                className="text-xs font-medium text-primary hover:underline"
                                            >
                                                Mark as read
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-card rounded-3xl border border-border border-dashed">
                        <Bell className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No Notifications</h3>
                        <p className="text-muted-foreground">You're all caught up!</p>
                    </div>
                )}
            </div>
        </>
    );
};

export default Notifications;
