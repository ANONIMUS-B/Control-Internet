import { Link, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import {
    FileText,
    ShieldCheck,
    LayoutGrid,
    Building2,
    UserCog,
    FileSignature,
    Users,
    BarChart3,
    Upload,
    CalendarDays,
    ChevronDown,
    Wifi,
    Youtube,
} from 'lucide-react';
import { useState } from 'react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

interface MenuItem {
    title: string;
    icon?: any;
    href?: NonNullable<InertiaLinkProps['href']> | string;
    items?: MenuItem[];
    isSection?: boolean;
}

export function AppSidebar() {
    const { props } = usePage();
    const user = props.auth?.user;
    const userRole = user?.role || 'director';
    const { state } = useSidebar();
    const isCollapsed = state === 'collapsed';
    const { isCurrentUrl } = useCurrentUrl();

    // Detectar si alguna ruta de las secciones está activa
    const isGestionActive = [
        '/admin/usuarios',
        '/usuarios/asignar',
        '/admin/usuarios/importar',
    ].some((href) => isCurrentUrl(href));
    const isInstitucionesActive = [
        '/institutions',
        '/institutions/importar',
        '/admin/report-periods',
    ].some((href) => isCurrentUrl(href));

    // ✅ Estado para submenús abiertos (elegante: mantiene abierta la sección relevante)
    const [openSections, setOpenSections] = useState<Record<string, boolean>>({
        Gestión: isGestionActive || !isInstitucionesActive,
        Instituciones: isInstitucionesActive,
    });

    const toggleSection = (title: string) => {
        if (isCollapsed) {
            return;
        }

        setOpenSections((prev) => ({
            ...prev,
            [title]: !prev[title],
        }));
    };

    // ✅ Definir los items según el rol con estructura de menú
    const getMenuItems = (role: string): MenuItem[] => {
        // ✅ Items base para todos los usuarios (incluyendo director)
        const baseItems: MenuItem[] = [
            {
                title: 'Panel Principal',
                href: dashboard(),
                icon: LayoutGrid,
            },
            {
                title: 'Reportes Mensuales',
                href: '/reportes',
                icon: FileText,
            },
            {
                title: 'Mi Firma Digital',
                href: '/firma',
                icon: FileSignature,
            },
        ];

        // ✅ DIRECTOR - Puede ver sus equipos de red
        if (role === 'director') {
            return [
                ...baseItems,
                {
                    title: 'Equipos de Red',
                    href: '/equipos-red',
                    icon: Wifi,
                },
                {
                    title: 'Tutoriales',
                    href: '/tutoriales',
                    icon: Youtube,
                },
            ];
        }

        if (role === 'super_admin') {
            return [
                ...baseItems,
                {
                    title: 'Panel UPDI',
                    href: '/updi/dashboard',
                    icon: ShieldCheck,
                },
                {
                    title: 'Equipos de Red',
                    href: '/equipos-red',
                    icon: Wifi,
                },
                {
                    title: 'Estadísticas Generales',
                    href: '/admin/estadisticas',
                    icon: BarChart3,
                },
                {
                    title: 'Gestión',
                    icon: Users,
                    isSection: true,
                    items: [
                        {
                            title: 'Gestión de Usuarios',
                            href: '/admin/usuarios',
                            icon: Users,
                        },
                        {
                            title: 'Asignar Directores',
                            href: '/usuarios/asignar',
                            icon: UserCog,
                        },
                        {
                            title: 'Importar Usuarios',
                            href: '/admin/usuarios/importar',
                            icon: Upload,
                        },
                    ],
                },
                {
                    title: 'Instituciones',
                    icon: Building2,
                    isSection: true,
                    items: [
                        {
                            title: 'Instituciones',
                            href: '/institutions',
                            icon: Building2,
                        },
                        {
                            title: 'Importar Instituciones',
                            href: '/institutions/importar',
                            icon: Upload,
                        },
                        {
                            title: 'Períodos por Mes',
                            href: '/admin/report-periods',
                            icon: CalendarDays,
                        },
                    ],
                },
                {
                    title: 'Tutoriales',
                    href: '/tutoriales',
                    icon: Youtube,
                },
            ];
        }

        if (role === 'admin') {
            return [
                ...baseItems,
                {
                    title: 'Panel UPDI',
                    href: '/updi/dashboard',
                    icon: ShieldCheck,
                },
                {
                    title: 'Equipos de Red',
                    href: '/equipos-red',
                    icon: Wifi,
                },
                {
                    title: 'Gestión',
                    icon: Users,
                    isSection: true,
                    items: [
                        {
                            title: 'Gestión de Usuarios',
                            href: '/admin/usuarios',
                            icon: Users,
                        },
                        {
                            title: 'Asignar Directores',
                            href: '/usuarios/asignar',
                            icon: UserCog,
                        },
                    ],
                },
                {
                    title: 'Instituciones',
                    icon: Building2,
                    isSection: true,
                    items: [
                        {
                            title: 'Instituciones',
                            href: '/institutions',
                            icon: Building2,
                        },
                    ],
                },
                {
                    title: 'Tutoriales',
                    href: '/tutoriales',
                    icon: Youtube,
                },
            ];
        }

        if (role === 'specialist') {
            return [
                ...baseItems,
                {
                    title: 'Panel UPDI',
                    href: '/updi/dashboard',
                    icon: ShieldCheck,
                },
                {
                    title: 'Asignar Directores',
                    href: '/usuarios/asignar',
                    icon: UserCog,
                },
            ];
        }

        return baseItems;
    };

    const menuItems = getMenuItems(userRole);
    const footerNavItems: NavItem[] = [];

    // ✅ Renderizar items del menú
    const renderMenuItem = (item: MenuItem) => {
        if (item.isSection && item.items) {
            const isOpen = openSections[item.title] ?? false;
            const Icon = item.icon;
            const isChildActive = item.items.some(
                (subItem) => subItem.href && isCurrentUrl(subItem.href),
            );

            // ✅ En modo colapsado, mostrar solo el icono con tooltip en Portal
            if (isCollapsed) {
                return (
                    <div
                        key={item.title}
                        className="flex w-full justify-center"
                    >
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href={item.items[0]?.href || '#'}
                                    className={cn(
                                        'flex size-9 items-center justify-center rounded-xl transition-all duration-200',
                                        isChildActive
                                            ? 'bg-gradient-to-br from-[#9333ea] via-[#6d28d9] to-[#4520d6] text-white shadow-md shadow-violet-600/25'
                                            : 'text-slate-500 hover:bg-violet-50 hover:text-violet-700 dark:text-slate-400 dark:hover:bg-violet-500/15 dark:hover:text-violet-200',
                                    )}
                                    aria-label={item.title}
                                >
                                    {Icon && <Icon className="size-4" />}
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent
                                side="right"
                                sideOffset={10}
                                className="border border-violet-200/20 bg-slate-900 text-xs font-medium text-white shadow-lg dark:bg-[#231942] [&_svg]:bg-slate-900 [&_svg]:fill-slate-900 dark:[&_svg]:bg-[#231942] dark:[&_svg]:fill-[#231942]"
                            >
                                {item.title}
                            </TooltipContent>
                        </Tooltip>
                    </div>
                );
            }

            // ✅ Modo expandido - Menú desplegable limpio en armonía con el lienzo
            return (
                <div key={item.title} className="w-full">
                    <button
                        type="button"
                        onClick={() => toggleSection(item.title)}
                        className={cn(
                            'group flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-medium transition-all duration-200 select-none',
                            isChildActive
                                ? 'bg-violet-50/80 font-semibold text-violet-950 dark:bg-violet-500/12 dark:text-white'
                                : 'text-slate-600 hover:bg-violet-50/75 hover:text-violet-900 dark:text-slate-300 dark:hover:bg-violet-500/12 dark:hover:text-white',
                        )}
                    >
                        <div className="flex items-center gap-2.5">
                            {Icon && (
                                <Icon
                                    className={cn(
                                        'size-4 shrink-0 transition-colors duration-200',
                                        isChildActive
                                            ? 'text-violet-600 dark:text-violet-300'
                                            : 'text-slate-400 group-hover:text-violet-600 dark:text-slate-400 dark:group-hover:text-violet-300',
                                    )}
                                />
                            )}
                            <span>{item.title}</span>
                        </div>
                        <ChevronDown
                            className={cn(
                                'size-3.5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:text-violet-600 dark:text-slate-500 dark:group-hover:text-violet-300',
                                !isOpen && '-rotate-90',
                            )}
                        />
                    </button>

                    {isOpen && (
                        <div className="relative mt-1 mb-1.5 ml-4 space-y-0.5 border-l border-violet-200/75 py-0.5 pl-3 transition-all dark:border-white/10">
                            {item.items.map((subItem) => {
                                const SubIcon = subItem.icon;
                                const isActive = subItem.href
                                    ? isCurrentUrl(subItem.href)
                                    : false;

                                return (
                                    <Link
                                        key={subItem.title}
                                        href={subItem.href || '#'}
                                        className={cn(
                                            'group/sub relative flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-all duration-200',
                                            isActive
                                                ? 'bg-gradient-to-r from-violet-100/90 via-purple-50/80 to-fuchsia-50/50 font-semibold text-violet-950 ring-1 ring-violet-200/80 dark:from-violet-500/20 dark:via-purple-500/15 dark:to-fuchsia-500/10 dark:text-white dark:ring-violet-400/25'
                                                : 'text-slate-500 hover:bg-violet-50/75 hover:text-violet-900 dark:text-slate-400 dark:hover:bg-violet-500/10 dark:hover:text-white',
                                        )}
                                    >
                                        {/* Indicador activo con degradado del login en el riel izquierdo */}
                                        {isActive && (
                                            <span className="absolute top-1.5 bottom-1.5 -left-[13px] w-[3px] rounded-full bg-gradient-to-b from-[#d91a9c] via-[#7c2ae8] to-[#4520d6]" />
                                        )}
                                        {SubIcon && (
                                            <SubIcon
                                                className={cn(
                                                    'size-3.5 shrink-0 transition-colors duration-200',
                                                    isActive
                                                        ? 'text-violet-600 dark:text-violet-300'
                                                        : 'text-slate-400 group-hover/sub:text-violet-600 dark:text-slate-500 dark:group-hover/sub:text-violet-300',
                                                )}
                                            />
                                        )}
                                        <span className="truncate">
                                            {subItem.title}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            );
        }

        // ✅ Item normal
        const Icon = item.icon;
        const isActive = item.href ? isCurrentUrl(item.href) : false;

        if (isCollapsed) {
            return (
                <div key={item.title} className="flex w-full justify-center">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Link
                                href={item.href || '#'}
                                className={cn(
                                    'relative flex size-9 items-center justify-center rounded-xl transition-all duration-200',
                                    isActive
                                        ? 'bg-gradient-to-br from-[#9333ea] via-[#6d28d9] to-[#4520d6] text-white shadow-md shadow-violet-600/25'
                                        : 'text-slate-500 hover:bg-violet-50 hover:text-violet-700 dark:text-slate-400 dark:hover:bg-violet-500/15 dark:hover:text-violet-200',
                                )}
                                aria-label={item.title}
                            >
                                {Icon && <Icon className="size-4" />}
                            </Link>
                        </TooltipTrigger>
                        <TooltipContent
                            side="right"
                            sideOffset={10}
                            className="border border-violet-200/20 bg-slate-900 text-xs font-medium text-white shadow-lg dark:bg-[#231942] [&_svg]:bg-slate-900 [&_svg]:fill-slate-900 dark:[&_svg]:bg-[#231942] dark:[&_svg]:fill-[#231942]"
                        >
                            {item.title}
                        </TooltipContent>
                    </Tooltip>
                </div>
            );
        }

        return (
            <Link
                key={item.title}
                href={item.href || '#'}
                className={cn(
                    'group relative flex items-center gap-2.5 overflow-hidden rounded-xl px-3 py-2 text-[12.5px] transition-all duration-200',
                    isActive
                        ? 'bg-gradient-to-r from-violet-100/90 via-purple-50/80 to-fuchsia-50/50 font-semibold text-violet-950 shadow-[0_2px_10px_-3px_rgba(109,40,217,0.16)] ring-1 ring-violet-200/80 dark:from-violet-500/20 dark:via-purple-500/15 dark:to-fuchsia-500/10 dark:text-white dark:ring-violet-400/25'
                        : 'font-medium text-slate-600 hover:bg-violet-50/75 hover:text-violet-900 dark:text-slate-300 dark:hover:bg-violet-500/12 dark:hover:text-white',
                )}
            >
                {isActive && (
                    <span className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-[#d91a9c] via-[#7c2ae8] to-[#4520d6]" />
                )}
                {Icon && (
                    <Icon
                        className={cn(
                            'size-4 shrink-0 transition-colors duration-200',
                            isActive
                                ? 'text-violet-600 dark:text-violet-300'
                                : 'text-slate-400 group-hover:text-violet-600 dark:text-slate-400 dark:group-hover:text-violet-300',
                        )}
                    />
                )}
                <span className="truncate">{item.title}</span>
            </Link>
        );
    };

    return (
        <Sidebar collapsible="icon" variant="inset" className="text-xs">
            <SidebarHeader className="border-b border-violet-100 px-2.5 pt-2.5 pb-3 dark:border-white/10">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="h-auto rounded-xl px-2 py-2 text-slate-900 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! hover:bg-violet-50/80 hover:text-violet-950 active:bg-violet-100/70 dark:text-white dark:hover:bg-violet-500/12 dark:hover:text-white"
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo variant="sidebar" />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent
                className={`px-2.5 py-3 ${isCollapsed ? 'items-center px-1.5' : ''}`}
            >
                {!isCollapsed && (
                    <div className="px-3 pb-1 text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase select-none dark:text-slate-500">
                        Navegación
                    </div>
                )}
                <nav
                    className={`w-full space-y-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}
                >
                    {menuItems.map((item) => renderMenuItem(item))}
                </nav>
            </SidebarContent>

            <SidebarFooter className="border-t border-violet-100 px-2.5 py-2.5 text-xs dark:border-white/10">
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
