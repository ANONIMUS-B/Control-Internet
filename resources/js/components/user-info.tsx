import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import type { User } from '@/types';

export function UserInfo({
    user,
    showEmail = false,
    subtitle,
    variant = 'default',
}: {
    user: User;
    showEmail?: boolean;
    subtitle?: string;
    variant?: 'default' | 'sidebar';
}) {
    const getInitials = useInitials();
    const isSidebar = variant === 'sidebar';
    const secondaryText = subtitle ?? (showEmail ? user.email : undefined);

    return (
        <>
            <Avatar
                className={cn(
                    'h-8 w-8 shrink-0 overflow-hidden rounded-full',
                    isSidebar &&
                        'ring-2 ring-violet-200/80 dark:ring-violet-500/30',
                )}
            >
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback
                    className={cn(
                        'rounded-full text-xs',
                        isSidebar
                            ? 'bg-gradient-to-br from-[#9333ea] to-[#4f46e5] font-semibold text-white'
                            : 'bg-neutral-200 font-medium text-black dark:bg-neutral-700 dark:text-white',
                    )}
                >
                    {getInitials(user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span
                    className={cn(
                        'truncate',
                        isSidebar
                            ? 'text-xs font-semibold text-slate-900 dark:text-white'
                            : 'font-medium',
                    )}
                >
                    {user.name}
                </span>
                {secondaryText && (
                    <span
                        className={cn(
                            'truncate',
                            isSidebar
                                ? 'text-[10px] font-medium text-violet-600/85 dark:text-violet-300/85'
                                : 'text-xs text-muted-foreground',
                        )}
                    >
                        {secondaryText}
                    </span>
                )}
            </div>
        </>
    );
}
