import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 rounded-t-2xl border-b border-violet-200/60 bg-white/75 px-6 backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-5 dark:border-white/10 dark:bg-[#191528]/80">
            <div className="flex items-center gap-2.5">
                <SidebarTrigger className="-ml-1 text-violet-900/75 hover:bg-violet-100/80 hover:text-violet-950 dark:text-violet-200/80 dark:hover:bg-violet-500/15 dark:hover:text-white" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
        </header>
    );
}
