import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/useNotifications";

interface NotificationsWidgetProps {
    className?: string;
    limit?: number;
    showManage?: boolean;
}

export const NotificationsWidget = ({ className, limit = 5, showManage = true }: NotificationsWidgetProps) => {
    const { data, isLoading: loading } = useNotifications(limit);
    const notifications = data?.notifications ?? [];

    return (
        <div className={cn("bg-card border border-border rounded-2xl p-6 shadow-glow", className)}>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold font-display flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary" />
                    Notifications
                </h2>
                {showManage && (
                    <Link to="/notifications">
                        <Button variant="ghost" size="sm">View All</Button>
                    </Link>
                )}
            </div>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex gap-3 items-start pb-3 border-b border-border last:border-0 animate-pulse">
                                <div className="mt-1.5 w-2 h-2 rounded-full bg-muted flex-shrink-0" />
                                <div className="space-y-2 flex-1">
                                    <div className="h-4 bg-muted rounded w-3/4" />
                                    <div className="h-3 bg-muted rounded w-1/2" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : notifications.length > 0 ? (
                    notifications.map((notif) => (
                        <div key={notif.id} className={cn(
                            "flex gap-3 items-start pb-3 border-b border-border last:border-0 transition-colors",
                            !notif.isRead ? "bg-primary/5 -mx-2 px-2 rounded-lg" : ""
                        )}>
                            <div className={cn(
                                "mt-1.5 w-2 h-2 rounded-full flex-shrink-0",
                                !notif.isRead ? "bg-primary" : "bg-muted-foreground/30"
                            )} />
                            <div>
                                <p className={cn("text-sm font-medium leading-none mb-1", !notif.isRead ? "text-foreground" : "text-muted-foreground")}>
                                    {notif.title || "New Update"}
                                </p>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                    {notif.message || notif.content || "No content"}
                                </p>
                                <p className="text-[10px] text-muted-foreground mt-1">
                                    {notif.createdAt ? new Date(notif.createdAt).toLocaleDateString() : 'Just now'}
                                </p>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8">
                        <Bell className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">No new notifications</p>
                    </div>
                )}
            </div>
        </div>
    );
};
