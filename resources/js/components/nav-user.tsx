import { usePage } from '@inertiajs/react';
import { ChevronsUpDown } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useIsMobile } from '@/hooks/use-mobile';
import Notifications from './Notifications';

const ROLE_LABELS: Record<string, string> = {
    super_admin: 'Super Admin',
    admin: 'Administrador',
    director: 'Director I.E.',
    specialist: 'Especialista UPDI',
    supervisor: 'Supervisor',
};

export function NavUser() {
    const { auth, notifications, unreadCount } = usePage().props as any;
    const { state } = useSidebar();
    const isMobile = useIsMobile();

    const isCollapsed = state === 'collapsed';

    if (!auth?.user) {
        return null;
    }

    const roleLabel =
        ROLE_LABELS[auth.user.role as string] ||
        (auth.user.role ? String(auth.user.role) : undefined);

    return (
        <div
            className={
                isCollapsed
                    ? 'flex w-full flex-col items-center justify-center gap-2'
                    : 'flex w-full items-center gap-1.5 rounded-xl border border-violet-200/60 bg-violet-50/50 p-1 dark:border-white/10 dark:bg-white/5'
            }
        >
            {/* NOTIFICACIONES */}
            <div className={isCollapsed ? 'flex w-full justify-center' : ''}>
                <Notifications
                    notifications={notifications || []}
                    unreadCount={unreadCount || 0}
                    variant="sidebar"
                />
            </div>

            {/* MENÚ DE USUARIO */}
            <SidebarMenu className={isCollapsed ? 'w-auto' : 'min-w-0 flex-1'}>
                <SidebarMenuItem
                    className={isCollapsed ? 'flex justify-center' : ''}
                >
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <SidebarMenuButton
                                size="lg"
                                className="group h-10 rounded-lg px-2 text-slate-900 transition-all group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! hover:bg-white hover:text-violet-950 hover:shadow-xs data-[state=open]:bg-white data-[state=open]:shadow-xs dark:text-white dark:hover:bg-white/10 dark:hover:text-white dark:data-[state=open]:bg-white/12"
                                data-test="sidebar-menu-button"
                            >
                                <UserInfo
                                    user={auth.user}
                                    subtitle={roleLabel}
                                    variant="sidebar"
                                />
                                <ChevronsUpDown className="ml-auto size-3.5 text-slate-400 transition-colors group-hover:text-violet-600 group-data-[collapsible=icon]:hidden dark:text-slate-400 dark:group-hover:text-violet-300" />
                            </SidebarMenuButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            className="w-56 rounded-lg"
                            align={isCollapsed ? 'center' : 'end'}
                            side={
                                isMobile
                                    ? 'bottom'
                                    : isCollapsed
                                      ? 'right'
                                      : 'top'
                            }
                            sideOffset={8}
                        >
                            <UserMenuContent user={auth.user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                </SidebarMenuItem>
            </SidebarMenu>
        </div>
    );
}
