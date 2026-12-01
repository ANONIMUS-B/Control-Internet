// resources/js/components/app-logo.tsx

import React from 'react';

interface AppLogoProps {
    variant?: 'default' | 'sidebar';
}

export default function AppLogo({ variant = 'default' }: AppLogoProps) {
    if (variant === 'sidebar') {
        return (
            <div className="flex w-full min-w-0 items-center gap-2.5 group-data-[collapsible=icon]:justify-center">
                <div className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow-sm ring-2 ring-violet-500/20 dark:bg-white/95 dark:ring-violet-400/30">
                    <img
                        src="/Logo-Circular.png"
                        alt="UGEL Ambo"
                        className="h-full w-full rounded-full object-cover"
                    />
                </div>
                <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate text-[13px] font-bold tracking-tight text-slate-900 dark:text-white">
                        Conformidad Internet
                    </span>
                    <span className="mt-0.5 truncate text-[10px] font-semibold tracking-wider text-violet-600 uppercase dark:text-violet-300">
                        UGEL Ambo · UPDI
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2">
            <img
                src="/Logo-Circular.png"
                alt="UGEL Ambo"
                className="h-8 w-8 rounded-full object-cover"
            />
            <span className="text-sm font-bold tracking-wide text-neutral-800 dark:text-white">
                Conformidad de Internet
            </span>
        </div>
    );
}
