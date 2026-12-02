'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { AlertTriangle, Bell, Info, Loader2 } from 'lucide-react';
import {
  NotificationItem,
  useGetNotificationsQuery,
  useMarkAllNotificationsAsReadMutation,
  useMarkNotificationAsReadMutation,
} from '@/lib/commonApi';

interface NotificationPopoverProps {
  isAuthenticated: boolean;
}

export function NotificationPopover({ isAuthenticated }: NotificationPopoverProps) {
  const { data: rawNotifications = [], isLoading: isNotificationsLoading } =
    useGetNotificationsQuery({ limit: 20 }, { skip: !isAuthenticated, pollingInterval: 15000 });

  const notificationsData = (rawNotifications as NotificationItem[]) || [];

  const [markAllNotificationsAsRead, { isLoading: isMarkingAllRead }] =
    useMarkAllNotificationsAsReadMutation();
  const [markNotificationAsRead] = useMarkNotificationAsReadMutation();

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead().unwrap();
    } catch (error) {
      console.error('Gagal menandai semua dibaca:', error);
    }
  };

  const handleMarkAsRead = async (id: string, isRead?: boolean) => {
    if (isRead || !id) return;
    try {
      await markNotificationAsRead({ id }).unwrap();
    } catch (error) {
      console.error('Gagal menandai dibaca:', error);
    }
  };

  const unreadCount = notificationsData.filter((n: NotificationItem) => !n.isRead).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground hover:text-foreground"
          aria-label="Notifikasi"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive animate-pulse" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 mr-4" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-sm">Notifikasi</h4>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                {unreadCount} baru
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              disabled={isMarkingAllRead}
              className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
            >
              {isMarkingAllRead ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Tandai dibaca'}
            </Button>
          )}
        </div>

        <div className="max-h-[300px] overflow-y-auto divide-y">
          {isNotificationsLoading ? (
            <div className="p-4 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Memuat notifikasi...
            </div>
          ) : notificationsData.length === 0 ? (
            <div className="p-4 text-center text-xs text-muted-foreground">
              Tidak ada notifikasi saat ini.
            </div>
          ) : (
            notificationsData.map((item: NotificationItem) => (
              <div
                key={item.id}
                onClick={() => handleMarkAsRead(item.id, item.isRead)}
                className={`p-3 text-[13px] cursor-pointer transition-colors hover:bg-muted/50 flex gap-3 ${
                  !item.isRead ? 'bg-muted/20 font-medium' : 'opacity-70'
                }`}
              >
                <div className="mt-0.5">
                  {item.type === 'warning' ? (
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                  ) : (
                    <Info className="h-4 w-4 text-blue-500" />
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-foreground text-sm">{item.title}</p>
                    <span className="text-[11px] text-muted-foreground">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed text-[13px]">
                    {item.message}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
