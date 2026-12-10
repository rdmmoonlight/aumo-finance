'use client';

import { User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { SidebarUserProfile } from './use-sidebar-user';

type SidebarUserAvatarProps = {
  user?: SidebarUserProfile;
  className?: string;
};

export function SidebarUserAvatar({ user, className = 'h-8 w-8' }: SidebarUserAvatarProps) {
  return (
    <Avatar className={className}>
      <AvatarImage src={user?.avatarUrl || undefined} alt={user?.fullName || 'User'} />
      <AvatarFallback className="bg-muted text-xs">
        {user?.fullName ? user.fullName.slice(0, 2).toUpperCase() : <User className="h-4 w-4" />}
      </AvatarFallback>
    </Avatar>
  );
}
