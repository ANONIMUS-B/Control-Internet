import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    Building2,
    CalendarDays,
    CheckCircle2,
    Clock,
    Eye,
    FileDown,
    FileSignature,
    FileText,
    Filter,
    Layers,
    Package,
    Search,
    Shield,
    ShieldCheck,
    SlidersHorizontal,
    User,
    X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Pagination } from '@/components/Pagination';
import { PdfViewerModal } from '@/components/pdf-viewer-modal';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { dashboard } from '@/routes';
import { index as reportsIndex } from '@/routes/reports';

interface ReportUser {
    id: number;
    name: string;
    email: string;
    signature_active?: boolean;
    signature_path?: string | null;
    signature_is_active?: boolean;
}

interface Report {
    id: number;
    month: number;
    year: number;
    office_number: string | null;
    status: 'pending' | 'observed' | 'approved' | 'rejected';
    service_state: 'operative' | 'intermittent' | 'no_service';
    created_at: string;
    admin_comments?: string | null;
    institution?: {
        id: number;
        name: string;
        modular_code: string;
    };
    user?: ReportUser | null;
}

interface Filters {
    search?: string;
    status?: string;
    month?: string;
    year?: string;
    institution_id?: string;
    signature?: string;
    per_page?: number;
}

interface Summary {
    total: number;
    pending: number;
    approved: number;
    observed: number;
    rejected: number;
    withActiveSignature: number;
}

interface AdminDashboardProps {
    reports: {
        data: Report[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    summary?: Summary;
    filters: Filters;
    institutions: Array<{ id: number; name: string; modular_code: string }>;
    months: Record<number, string>;
    statuses: Record<string, string>;
    currentYear: number;
}

const STATUS_STYLES: Record<string, string> = {
    approved:
        'bg-emerald-100/90 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25',
    observed:
        'bg-amber-100/90 text-amber-800 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25',
    pending:
        'bg-violet-100/90 text-violet-700 border-violet-200/80 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/25',
    rejected:
        'bg-rose-100/90 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25',
};

const STATUS_ICONS: Record<string, LucideIcon> = {
    approved: CheckCircle2,
    observed: AlertCircle,
    pending: Clock,
    rejected: FileText,
};

function isDirectorSignatureActive(user?: ReportUser | null): boolean {
    if (!user) {
        return false;
    }

    if (typeof user.signature_is_active === 'boolean') {
        return user.signature_is_active;
    }

    return Boolean(user.signature_active && user.signature_path);
}

export default function AdminDashboard({
    reports,
    summary,
    filters,
    institutions,
    months,
    statuses,
    currentYear,
}: AdminDashboardProps) {
    const { props } = usePage();
    const userRole = String(props.auth?.user?.role || '');
    const isSuperAdmin = userRole === 'super_admin';

    const [search, setSearch] = useState<string>(filters.search || '');
    const [selectedMonth, setSelectedMonth] = useState<string>(
        filters.month || '',
    );
    const [selectedYear, setSelectedYear] = useState<string>(
        filters.year || String(currentYear),
    );
    const [selectedStatus, setSelectedStatus] = useState<string>(
        filters.status || '',
    );
    const [selectedInstitution, setSelectedInstitution] = useState<string>(
        filters.institution_id || '',
    );
    const [selectedSignature, setSelectedSignature] = useState<string>(
        filters.signature || '',
    );
    const [perPage, setPerPage] = useState<number>(filters.per_page || 10);
    const [showFilters, setShowFilters] = useState<boolean>(
        Boolean(
            filters.month ||
            filters.institution_id ||
            (filters.year && filters.year !== String(currentYear)),
        ),
    );

    const [reportToApprove, setReportToApprove] = useState<Report | null>(null);
    const [reportToObserve, setReportToObserve] = useState<Report | null>(null);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [previewPdfModal, setPreviewPdfModal] = useState<{
        isOpen: boolean;
        url: string | null;
        title: string;
        subtitle: string;
    }>({
        isOpen: false,
        url: null,
        title: '',
        subtitle: '',
    });

    const getInstitutionName = (report: Report) =>
        report?.institution?.name || 'IE no asignada';

    const getModularCode = (report: Report) =>
        report?.institution?.modular_code || '';

    const getUserName = (report: Report) =>
        report?.user?.name || 'Sin director';

    const getOfficeNumber = (report: Report) =>
        report?.office_number || 'Sin asignar';

    const getMonthName = (report: Report) =>
        months[report?.month] || String(report?.month || '---');

    const getYear = (report: Report) => report?.year || '---';

    const runQuery = (overrides: Partial<Filters> = {}) => {
        const nextSearch =
            overrides.search !== undefined ? overrides.search : search;
        const nextMonth =
            overrides.month !== undefined ? overrides.month : selectedMonth;
        const nextYear =
            overrides.year !== undefined ? overrides.year : selectedYear;
        const nextStatus =
            overrides.status !== undefined ? overrides.status : selectedStatus;
        const nextInstitution =
            overrides.institution_id !== undefined
                ? overrides.institution_id
                : selectedInstitution;
        const nextSignature =
            overrides.signature !== undefined
                ? overrides.signature
                : selectedSignature;
        const nextPerPage =
            overrides.per_page !== undefined ? overrides.per_page : perPage;

        router.get(
            '/updi/dashboard',
            {
                search: nextSearch?.trim() || undefined,
                month: nextMonth || undefined,
                year: nextYear || undefined,
                status: nextStatus || undefined,
                institution_id: nextInstitution || undefined,
                signature: nextSignature || undefined,
                per_page: nextPerPage,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleQuickStatus = (status: string) => {
        setSelectedStatus(status);
        runQuery({ status });
    };

    const handleQuickSignature = (signature: string) => {
        setSelectedSignature(signature);
        runQuery({ signature });
    };

    const clearFilters = () => {
        setSearch('');
        setSelectedMonth('');
        setSelectedYear(String(currentYear));
        setSelectedStatus('');
        setSelectedInstitution('');
        setSelectedSignature('');
        setPerPage(10);

        router.get(
            '/updi/dashboard',
            { per_page: 10 },
            { preserveState: true, preserveScroll: true },
        );
    };

    const stats = useMemo<Summary>(() => {
        if (summary) {
            return summary;
        }

        const data = reports?.data || [];

        return {
            total: reports?.total || data.length,
            pending: data.filter((r) => r.status === 'pending').length,
            approved: data.filter((r) => r.status === 'approved').length,
            observed: data.filter((r) => r.status === 'observed').length,
            rejected: data.filter((r) => r.status === 'rejected').length,
            withActiveSignature: data.filter((r) =>
                isDirectorSignatureActive(r.user),
            ).length,
        };
    }, [reports, summary]);

    const confirmApprove = () => {
        if (!reportToApprove || isSubmitting) {
            return;
        }

        setIsSubmitting(true);

        router.post(
            `/reportes/${reportToApprove.id}/aprobar`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Reporte aprobado correctamente.');
                    setReportToApprove(null);
                    setIsSubmitting(false);
                },
                onError: () => {
                    toast.error('No se pudo aprobar el reporte.');
                    setIsSubmitting(false);
                },
            },
        );
    };

    const confirmObserve = () => {
        if (!reportToObserve || !comment.trim() || isSubmitting) {
            return;
        }

        setIsSubmitting(true);

        router.post(
            `/reportes/${reportToObserve.id}/observar`,
            { admin_comments: comment.trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Observación enviada al director.');
                    setReportToObserve(null);
                    setComment('');
                    setIsSubmitting(false);
                },
                onError: () => {
                    toast.error(
                        'No se pudo registrar la observación. Ingresa al menos 5 caracteres.',
                    );
                    setIsSubmitting(false);
                },
            },
        );
    };

    const totalBase = Math.max(1, stats.total);

    const kpiCards = [
        {
            id: '',
            label: 'Total Reportes',
            value: stats.total,
            caption: `${stats.withActiveSignature} con firma activa`,
            icon: FileText,
            iconWrap:
                'bg-violet-100/90 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
            barClass: 'from-[#8b18a8] via-[#6d28d9] to-[#4520d6]',
            progress: stats.total > 0 ? 100 : 6,
            activeRing: 'ring-violet-400/70 border-violet-300',
        },
        {
            id: 'pending',
            label: 'Pendientes',
            value: stats.pending,
            caption: `${Math.round((stats.pending / totalBase) * 100)}% por revisar`,
            icon: Clock,
            iconWrap:
                'bg-amber-100/90 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
            barClass: 'from-amber-400 to-orange-500',
            progress:
                stats.pending > 0
                    ? Math.max(12, (stats.pending / totalBase) * 100)
                    : 4,
            activeRing: 'ring-amber-400/70 border-amber-300',
        },
        {
            id: 'approved',
            label: 'Aprobados',
            value: stats.approved,
            caption: `${Math.round((stats.approved / totalBase) * 100)}% con conformidad`,
            icon: CheckCircle2,
            iconWrap:
                'bg-emerald-100/90 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
            barClass: 'from-emerald-400 to-teal-500',
            progress:
                stats.approved > 0
                    ? Math.max(12, (stats.approved / totalBase) * 100)
                    : 4,
            activeRing: 'ring-emerald-400/70 border-emerald-300',
        },
        {
            id: 'observed',
            label: 'Observados',
            value: stats.observed,
            caption: `${Math.round((stats.observed / totalBase) * 100)}% por subsanar`,
            icon: AlertCircle,
            iconWrap:
                'bg-rose-100/90 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
            barClass: 'from-rose-500 to-pink-600',
            progress:
                stats.observed > 0
                    ? Math.max(12, (stats.observed / totalBase) * 100)
                    : 4,
            activeRing: 'ring-rose-400/70 border-rose-300',
        },
    ];

    const quickTabs = [
        { value: '', label: 'Todos' },
        { value: 'pending', label: 'Pendientes' },
        { value: 'approved', label: 'Aprobados' },
        { value: 'observed', label: 'Observados' },
    ];

    const signatureTabs = [
        { value: '', label: 'Todas' },
        { value: 'active', label: 'Firma activa' },
        { value: 'inactive', label: 'No activa' },
    ];

    const advancedFilterCount = [
        Boolean(selectedMonth),
        Boolean(selectedInstitution),
        Boolean(selectedYear && selectedYear !== String(currentYear)),
    ].filter(Boolean).length;

    const hasActiveFilters = Boolean(
        search.trim() ||
        selectedStatus ||
        selectedSignature ||
        advancedFilterCount > 0,
    );

    return (
        <>
            <Head title="Panel de Gestión UPDI" />

            <div
                className="mx-auto max-w-none space-y-4 p-4 md:p-6"
                style={{ fontSize: '11px' }}
            >
                {/* 1. CABECERA DEL MÓDULO */}
                <section className="relative overflow-hidden rounded-2xl border border-violet-200/75 bg-white/95 p-4 shadow-[0_8px_30px_-16px_rgba(76,29,149,0.14)] backdrop-blur-sm sm:p-5 dark:border-white/10 dark:bg-[#1e1a2e]/95">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-14 -right-12 h-44 w-44 rounded-full bg-gradient-to-br from-fuchsia-400/15 via-violet-400/15 to-cyan-300/15 blur-3xl"
                    />
                    <div className="relative flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-start gap-3 sm:items-center">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-200/80 bg-violet-100/85 text-violet-700 shadow-xs dark:border-violet-500/25 dark:bg-violet-500/20 dark:text-violet-300">
                                <ShieldCheck className="h-5 w-5" />
                            </span>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="text-[12px] font-bold tracking-tight text-[#1b104e] dark:text-white">
                                        Panel de Gestión UPDI
                                    </h1>
                                    <span className="rounded-full border border-violet-200/80 bg-violet-50 px-2.5 py-0.5 text-[10px] font-semibold text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-200">
                                        {stats.total} total
                                    </span>
                                </div>
                                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                    Revisa los reportes enviados, verifica el
                                    estado de la firma digital y gestiona las
                                    aprobaciones
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                href={reportsIndex()}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200/80 bg-white px-3.5 py-2 text-[11px] font-medium text-[#2a146b] shadow-xs transition-all hover:border-violet-300 hover:bg-violet-50/70 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                            >
                                <FileText className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" />
                                <span>Reportes Mensuales</span>
                            </Link>

                            <Link
                                href="/reportes/exportar-lote"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8b18a8] via-[#5e1ec7] to-[#391cc2] px-3.5 py-2 text-[11px] font-medium text-white shadow-md shadow-violet-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-[#9c1ab8] hover:via-[#6b24d9] hover:to-[#4423d4] hover:shadow-lg active:scale-95"
                            >
                                <Package className="h-3.5 w-3.5" />
                                <span>Exportar Lote</span>
                            </Link>
                        </div>
                    </div>
                </section>

                {/* 2. TARJETAS KPI INTERACTIVAS */}
                <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                    {kpiCards.map((kpi) => {
                        const Icon = kpi.icon;
                        const isSelected = selectedStatus === kpi.id;

                        return (
                            <button
                                key={kpi.label}
                                type="button"
                                onClick={() => handleQuickStatus(kpi.id)}
                                className={`group flex cursor-pointer flex-col justify-between rounded-2xl border bg-white/95 p-4 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:bg-[#1e1a2e]/95 ${
                                    isSelected
                                        ? `ring-2 ${kpi.activeRing} dark:border-violet-400/50`
                                        : 'border-violet-200/60 hover:border-violet-300 dark:border-white/10 dark:hover:border-violet-400/35'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                            {kpi.label}
                                        </p>
                                        <p className="mt-0.5 text-[15px] font-bold tracking-tight text-[#1b104e] tabular-nums dark:text-white">
                                            {kpi.value}
                                        </p>
                                        <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                                            {kpi.caption}
                                        </p>
                                    </div>
                                    <span
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${kpi.iconWrap}`}
                                    >
                                        <Icon className="h-4 w-4" />
                                    </span>
                                </div>

                                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                                    <div
                                        className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${kpi.barClass}`}
                                        style={{
                                            width: `${Math.min(100, Math.max(4, kpi.progress))}%`,
                                        }}
                                    />
                                </div>
                            </button>
                        );
                    })}
                </section>

                {/* 3. BARRA DE BÚSQUEDA, FILTROS Y TABLA UNIFICADA */}
                <section className="overflow-hidden rounded-2xl border border-violet-200/65 bg-white/95 shadow-xs dark:border-white/10 dark:bg-[#1e1a2e]/95">
                    {/* Barra de herramientas */}
                    <div className="space-y-3 border-b border-violet-100/80 p-4 dark:border-white/10">
                        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                                <div className="relative flex flex-1 items-center gap-2 rounded-xl border border-violet-200/80 bg-[#faf8fe] px-3 py-2 transition-all focus-within:border-violet-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-violet-500/20 dark:border-white/15 dark:bg-white/5 dark:focus-within:border-violet-400 dark:focus-within:bg-white/10">
                                    <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                runQuery();
                                            }
                                        }}
                                        placeholder="Buscar por Institución, Código Modular, Director o N° Oficio..."
                                        className="w-full border-0 bg-transparent text-[11px] text-slate-900 placeholder-slate-400 outline-none focus:ring-0 dark:text-white dark:placeholder-slate-500"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSearch('');
                                                runQuery({ search: '' });
                                            }}
                                            className="rounded-full p-0.5 text-slate-400 transition-colors hover:bg-violet-100 hover:text-violet-700 dark:hover:bg-white/10 dark:hover:text-white"
                                            aria-label="Limpiar búsqueda"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => runQuery()}
                                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-[11px] font-medium text-white shadow-xs transition-all hover:bg-violet-700 active:scale-95"
                                    >
                                        <Search className="h-3.5 w-3.5" />
                                        <span>Buscar</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowFilters(!showFilters)
                                        }
                                        className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-medium transition-all ${
                                            showFilters ||
                                            advancedFilterCount > 0
                                                ? 'border-violet-300 bg-violet-50 text-violet-800 dark:border-violet-400/40 dark:bg-violet-500/20 dark:text-violet-200'
                                                : 'border-violet-200/80 bg-white text-slate-700 hover:bg-violet-50/70 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                                        }`}
                                    >
                                        <SlidersHorizontal className="h-3.5 w-3.5" />
                                        <span>Filtros</span>
                                        {advancedFilterCount > 0 && (
                                            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white">
                                                {advancedFilterCount}
                                            </span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Pestañas rápidas de estado + filtro rápido de firma */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {quickTabs.map((tab) => {
                                    const active = selectedStatus === tab.value;

                                    return (
                                        <button
                                            key={tab.value || 'all'}
                                            type="button"
                                            onClick={() =>
                                                handleQuickStatus(tab.value)
                                            }
                                            className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium transition-all ${
                                                active
                                                    ? 'bg-gradient-to-r from-[#6e18bd] to-[#4520d6] text-white shadow-xs'
                                                    : 'bg-violet-50/70 text-slate-600 hover:bg-violet-100/80 hover:text-violet-900 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}

                                <span
                                    aria-hidden="true"
                                    className="mx-1 hidden h-4 w-px bg-violet-200/80 sm:inline-block dark:bg-white/10"
                                />

                                <div className="flex flex-wrap items-center gap-1">
                                    <span className="inline-flex items-center gap-1 px-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                                        <FileSignature className="h-3 w-3 text-violet-500" />
                                        Firma:
                                    </span>
                                    {signatureTabs.map((tab) => {
                                        const active =
                                            selectedSignature === tab.value;

                                        return (
                                            <button
                                                key={tab.value || 'all-sig'}
                                                type="button"
                                                onClick={() =>
                                                    handleQuickSignature(
                                                        tab.value,
                                                    )
                                                }
                                                className={`cursor-pointer rounded-lg px-2 py-1 text-[10px] font-medium transition-all ${
                                                    active
                                                        ? tab.value === 'active'
                                                            ? 'bg-emerald-600 text-white shadow-xs'
                                                            : tab.value ===
                                                                'inactive'
                                                              ? 'bg-rose-600 text-white shadow-xs'
                                                              : 'bg-slate-800 text-white dark:bg-white dark:text-slate-900'
                                                        : 'bg-slate-100/80 text-slate-600 hover:bg-violet-100/70 hover:text-violet-900 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
                                                }`}
                                            >
                                                {tab.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                                >
                                    <X className="h-3.5 w-3.5" />
                                    Limpiar filtros
                                </button>
                            )}
                        </div>

                        {/* Panel desplegable de filtros avanzados */}
                        {showFilters && (
                            <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-violet-100 bg-[#faf8fe] p-3 sm:grid-cols-2 lg:grid-cols-5 dark:border-white/10 dark:bg-white/[0.03]">
                                <div className="flex items-center gap-2 rounded-xl border border-violet-200/70 bg-white px-3 py-1.5 dark:border-white/15 dark:bg-[#191528]">
                                    <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    <select
                                        value={selectedMonth}
                                        onChange={(e) =>
                                            setSelectedMonth(e.target.value)
                                        }
                                        className="w-full border-0 bg-transparent text-[11px] text-slate-800 capitalize outline-none focus:ring-0 dark:text-white [&>option]:bg-white dark:[&>option]:bg-slate-900"
                                    >
                                        <option value="">
                                            Todos los meses
                                        </option>
                                        {Object.entries(months).map(
                                            ([key, value]) => (
                                                <option key={key} value={key}>
                                                    {value}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>

                                <div className="flex items-center gap-2 rounded-xl border border-violet-200/70 bg-white px-3 py-1.5 dark:border-white/15 dark:bg-[#191528]">
                                    <Filter className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    <input
                                        type="number"
                                        value={selectedYear}
                                        onChange={(e) =>
                                            setSelectedYear(e.target.value)
                                        }
                                        className="w-full border-0 bg-transparent text-[11px] text-slate-800 placeholder-slate-400 outline-none focus:ring-0 dark:text-white"
                                        placeholder="Año"
                                    />
                                </div>

                                <div className="flex items-center gap-2 rounded-xl border border-violet-200/70 bg-white px-3 py-1.5 dark:border-white/15 dark:bg-[#191528]">
                                    <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    <select
                                        value={selectedInstitution}
                                        onChange={(e) =>
                                            setSelectedInstitution(
                                                e.target.value,
                                            )
                                        }
                                        className="w-full truncate border-0 bg-transparent text-[11px] text-slate-800 outline-none focus:ring-0 dark:text-white [&>option]:bg-white dark:[&>option]:bg-slate-900"
                                    >
                                        <option value="">Todas las I.E.</option>
                                        {institutions.map((inst) => (
                                            <option
                                                key={inst.id}
                                                value={String(inst.id)}
                                            >
                                                {inst.name} ({inst.modular_code}
                                                )
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex items-center gap-2 rounded-xl border border-violet-200/70 bg-white px-3 py-1.5 dark:border-white/15 dark:bg-[#191528]">
                                    <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                                        Ver:
                                    </span>
                                    <select
                                        value={perPage}
                                        onChange={(e) =>
                                            setPerPage(Number(e.target.value))
                                        }
                                        className="w-full border-0 bg-transparent text-[11px] text-slate-800 outline-none focus:ring-0 dark:text-white [&>option]:bg-white dark:[&>option]:bg-slate-900"
                                    >
                                        <option value={10}>10 filas</option>
                                        <option value={15}>15 filas</option>
                                        <option value={25}>25 filas</option>
                                        <option value={50}>50 filas</option>
                                    </select>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => runQuery()}
                                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8b18a8] via-[#5e1ec7] to-[#391cc2] px-3.5 py-1.5 text-[11px] font-medium text-white shadow-sm transition-all hover:brightness-105 active:scale-95"
                                >
                                    <Search className="h-3.5 w-3.5" />
                                    <span>Aplicar</span>
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Tabla principal */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-violet-100 bg-violet-50/55 dark:border-white/10 dark:bg-white/[0.04]">
                                    <th className="px-4 py-2.5 text-[10px] font-semibold tracking-wider text-slate-500 uppercase md:px-5 dark:text-slate-400">
                                        <div className="flex items-center gap-1.5">
                                            <Building2 className="h-3.5 w-3.5 text-violet-500" />
                                            Institución / Director
                                        </div>
                                    </th>
                                    <th className="px-4 py-2.5 text-[10px] font-semibold tracking-wider text-slate-500 uppercase md:px-5 dark:text-slate-400">
                                        <div className="flex items-center gap-1.5">
                                            <FileSignature className="h-3.5 w-3.5 text-violet-500" />
                                            Firma Digital
                                        </div>
                                    </th>
                                    <th className="px-4 py-2.5 text-[10px] font-semibold tracking-wider text-slate-500 uppercase md:px-5 dark:text-slate-400">
                                        <div className="flex items-center gap-1.5">
                                            <FileText className="h-3.5 w-3.5 text-violet-500" />
                                            N° Oficio / Período
                                        </div>
                                    </th>
                                    <th className="px-4 py-2.5 text-[10px] font-semibold tracking-wider text-slate-500 uppercase md:px-5 dark:text-slate-400">
                                        <div className="flex items-center gap-1.5">
                                            <Shield className="h-3.5 w-3.5 text-violet-500" />
                                            Estado
                                        </div>
                                    </th>
                                    <th className="px-4 py-2.5 text-right text-[10px] font-semibold tracking-wider text-slate-500 uppercase md:px-5 dark:text-slate-400">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-violet-100/75 dark:divide-white/5">
                                {reports?.data && reports.data.length > 0 ? (
                                    reports.data.map((report) => {
                                        const StatusIcon =
                                            STATUS_ICONS[report.status] ||
                                            FileText;
                                        const statusStyle =
                                            STATUS_STYLES[report.status] ||
                                            'bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/10 dark:text-slate-300 dark:border-white/10';
                                        const signatureActive =
                                            isDirectorSignatureActive(
                                                report.user,
                                            );

                                        return (
                                            <tr
                                                key={report.id}
                                                className="group transition-colors duration-150 hover:bg-violet-50/45 dark:hover:bg-violet-500/[0.08]"
                                            >
                                                <td className="px-4 py-3 md:px-5">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="text-[11px] font-semibold text-[#1b104e] dark:text-white">
                                                            {getInstitutionName(
                                                                report,
                                                            )}
                                                        </span>
                                                        {getModularCode(
                                                            report,
                                                        ) && (
                                                            <span className="rounded-md border border-violet-200/70 bg-violet-50/70 px-1.5 py-0.5 font-mono text-[10px] font-medium text-violet-700 dark:border-violet-500/25 dark:bg-violet-500/15 dark:text-violet-300">
                                                                {getModularCode(
                                                                    report,
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                                                        <User className="h-3 w-3 shrink-0 text-slate-400" />
                                                        <span className="truncate">
                                                            {getUserName(
                                                                report,
                                                            )}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3 md:px-5">
                                                    {signatureActive ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                            Firma activa
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300">
                                                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                                                            No activa
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-4 py-3 md:px-5">
                                                    <span className="inline-flex rounded-lg border border-violet-200/70 bg-[#faf8fe] px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                                                        {getOfficeNumber(
                                                            report,
                                                        )}
                                                    </span>
                                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                                                        <span className="inline-flex items-center gap-1 font-medium">
                                                            <CalendarDays className="h-3 w-3 text-slate-400" />
                                                            {getMonthName(
                                                                report,
                                                            )}{' '}
                                                            {getYear(report)}
                                                        </span>
                                                        <span className="text-slate-300 dark:text-slate-600">
                                                            •
                                                        </span>
                                                        <span>
                                                            {new Date(
                                                                report.created_at,
                                                            ).toLocaleDateString(
                                                                'es-PE',
                                                            )}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3 md:px-5">
                                                    <div className="flex flex-col items-start gap-1">
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusStyle}`}
                                                        >
                                                            <StatusIcon className="h-3 w-3" />
                                                            {statuses[
                                                                report.status
                                                            ] || report.status}
                                                        </span>
                                                        {report.status ===
                                                            'observed' &&
                                                            report.admin_comments && (
                                                                <p
                                                                    className="max-w-[220px] truncate text-[10px] text-amber-700 dark:text-amber-300"
                                                                    title={
                                                                        report.admin_comments
                                                                    }
                                                                >
                                                                    Obs:{' '}
                                                                    {
                                                                        report.admin_comments
                                                                    }
                                                                </p>
                                                            )}
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3 text-right md:px-5">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setPreviewPdfModal(
                                                                    {
                                                                        isOpen: true,
                                                                        url: `/reportes/${report.id}/pdf`,
                                                                        title: `Oficio de Conformidad - ${getOfficeNumber(report)}`,
                                                                        subtitle: `${getInstitutionName(report)} • ${getMonthName(report)} ${getYear(report)}`,
                                                                    },
                                                                )
                                                            }
                                                            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-violet-200 bg-violet-50 text-violet-700 transition-all hover:bg-violet-600 hover:text-white active:scale-95 dark:border-violet-500/25 dark:bg-violet-500/15 dark:text-violet-300 dark:hover:bg-violet-500 dark:hover:text-white"
                                                            title="Visualizar documento PDF"
                                                            aria-label="Visualizar documento PDF"
                                                        >
                                                            <Eye className="h-3.5 w-3.5" />
                                                        </button>

                                                        <a
                                                            href={`/reportes/${report.id}/pdf`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex size-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition-all hover:bg-rose-600 hover:text-white active:scale-95 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500 dark:hover:text-white"
                                                            title="Descargar / Abrir PDF"
                                                            aria-label="Descargar PDF"
                                                        >
                                                            <FileDown className="h-3.5 w-3.5" />
                                                        </a>

                                                        {report.status ===
                                                            'pending' && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setReportToApprove(
                                                                            report,
                                                                        )
                                                                    }
                                                                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition-all hover:bg-emerald-600 hover:text-white active:scale-95 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500 dark:hover:text-white"
                                                                    title="Aprobar reporte"
                                                                    aria-label="Aprobar reporte"
                                                                >
                                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setComment(
                                                                            '',
                                                                        );
                                                                        setReportToObserve(
                                                                            report,
                                                                        );
                                                                    }}
                                                                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition-all hover:bg-amber-500 hover:text-white active:scale-95 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500 dark:hover:text-white"
                                                                    title="Observar reporte"
                                                                    aria-label="Observar reporte"
                                                                >
                                                                    <AlertCircle className="h-3.5 w-3.5" />
                                                                </button>
                                                            </>
                                                        )}

                                                        {report.status ===
                                                            'observed' && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setReportToApprove(
                                                                        report,
                                                                    )
                                                                }
                                                                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition-all hover:bg-emerald-600 hover:text-white active:scale-95 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500 dark:hover:text-white"
                                                                title="Aprobar después de corrección"
                                                                aria-label="Aprobar después de corrección"
                                                            >
                                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        )}

                                                        {isSuperAdmin &&
                                                            report.status ===
                                                                'approved' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setComment(
                                                                            '',
                                                                        );
                                                                        setReportToObserve(
                                                                            report,
                                                                        );
                                                                    }}
                                                                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition-all hover:bg-amber-500 hover:text-white active:scale-95 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500 dark:hover:text-white"
                                                                    title="Observar oficio aprobado (Reabrir para corrección)"
                                                                    aria-label="Observar oficio aprobado"
                                                                >
                                                                    <AlertCircle className="h-3.5 w-3.5" />
                                                                </button>
                                                            )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-6 py-12 text-center"
                                        >
                                            <div className="mx-auto flex max-w-sm flex-col items-center gap-2.5">
                                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-200/80 bg-violet-50 text-violet-500 dark:border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-300">
                                                    <FileText className="h-6 w-6" />
                                                </span>
                                                <p className="text-[12px] font-bold text-[#1b104e] dark:text-white">
                                                    No se encontraron reportes
                                                </p>
                                                <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                                                    No hay reportes que
                                                    coincidan con los filtros
                                                    seleccionados.
                                                </p>
                                                {hasActiveFilters && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="mt-1 text-[11px]"
                                                        onClick={clearFilters}
                                                    >
                                                        Limpiar filtros
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Paginación y resumen de tabla */}
                    {reports?.total > 0 && (
                        <div className="border-t border-violet-100/80 bg-[#faf8fe]/80 dark:border-white/10 dark:bg-white/[0.02]">
                            {reports?.links && reports.links.length > 3 ? (
                                <Pagination
                                    links={reports.links}
                                    className="border-t-0"
                                />
                            ) : (
                                <div className="flex items-center justify-between px-4 py-2.5 text-[11px] text-slate-500 md:px-5 dark:text-slate-400">
                                    <div className="flex items-center gap-2">
                                        <Layers className="h-3.5 w-3.5 text-violet-400" />
                                        <span>
                                            Mostrando{' '}
                                            <strong className="text-slate-800 dark:text-white">
                                                {reports.data?.length || 0}
                                            </strong>{' '}
                                            de{' '}
                                            <strong className="text-slate-800 dark:text-white">
                                                {reports.total}
                                            </strong>{' '}
                                            reportes
                                        </span>
                                    </div>
                                    <span>
                                        Página {reports.current_page} de{' '}
                                        {reports.last_page}
                                    </span>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            </div>

            {/* MODAL ACCESIBLE: CONFIRMAR APROBACIÓN */}
            <Dialog
                open={Boolean(reportToApprove)}
                onOpenChange={(open) => {
                    if (!open && !isSubmitting) {
                        setReportToApprove(null);
                    }
                }}
            >
                <DialogContent
                    className="sm:max-w-md"
                    style={{ fontSize: '11px' }}
                >
                    <DialogHeader>
                        <DialogTitle className="text-[12px] font-bold">
                            Aprobar reporte mensual
                        </DialogTitle>
                        <DialogDescription className="text-[11px]">
                            {reportToApprove
                                ? `¿Confirmas la aprobación del oficio ${getOfficeNumber(reportToApprove)} de ${getInstitutionName(reportToApprove)} (${getMonthName(reportToApprove)} ${getYear(reportToApprove)})?`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>

                    {reportToApprove &&
                        !isDirectorSignatureActive(reportToApprove.user) && (
                            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-[11px] text-rose-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
                                <FileSignature className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                                <span>
                                    El director de este reporte actualmente no
                                    tiene su{' '}
                                    <strong>firma digital activa</strong>.
                                </span>
                            </div>
                        )}

                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-[11px]"
                            disabled={isSubmitting}
                            onClick={() => setReportToApprove(null)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={isSubmitting}
                            onClick={confirmApprove}
                            className="bg-emerald-600 text-[11px] text-white hover:bg-emerald-700"
                        >
                            {isSubmitting ? 'Aprobando...' : 'Sí, aprobar'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL ACCESIBLE: REGISTRAR OBSERVACIÓN */}
            <Dialog
                open={Boolean(reportToObserve)}
                onOpenChange={(open) => {
                    if (!open && !isSubmitting) {
                        setReportToObserve(null);
                        setComment('');
                    }
                }}
            >
                <DialogContent
                    className="sm:max-w-lg"
                    style={{ fontSize: '11px' }}
                >
                    <DialogHeader>
                        <DialogTitle className="text-[12px] font-bold">
                            Registrar observación
                        </DialogTitle>
                        <DialogDescription className="text-[11px]">
                            {reportToObserve
                                ? `${getInstitutionName(reportToObserve)} · ${getMonthName(reportToObserve)} ${getYear(reportToObserve)}`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>

                    {reportToObserve?.status === 'approved' && (
                        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                            <span>
                                Este oficio ya estaba aprobado. Al enviar la
                                observación volverá al estado{' '}
                                <strong>Observado</strong> para que el director
                                pueda corregirlo.
                            </span>
                        </div>
                    )}

                    <textarea
                        autoFocus
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={4}
                        className="w-full resize-none rounded-xl border border-violet-200 bg-white p-3 text-[11px] text-slate-900 transition-all outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-white/15 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                        placeholder="Describe el motivo de la observación para el director..."
                    />

                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-[11px]"
                            disabled={isSubmitting}
                            onClick={() => {
                                setReportToObserve(null);
                                setComment('');
                            }}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={!comment.trim() || isSubmitting}
                            onClick={confirmObserve}
                            className="bg-amber-600 text-[11px] text-white hover:bg-amber-700"
                        >
                            {isSubmitting
                                ? 'Enviando...'
                                : 'Enviar observación'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL DE PREVISUALIZACIÓN DE PDF */}
            <PdfViewerModal
                isOpen={previewPdfModal.isOpen}
                onClose={() =>
                    setPreviewPdfModal((prev) => ({ ...prev, isOpen: false }))
                }
                pdfUrl={previewPdfModal.url}
                title={previewPdfModal.title}
                subtitle={previewPdfModal.subtitle}
                downloadFileName="Oficio_Conformidad.pdf"
            />
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [
        { title: 'Panel Principal', href: dashboard() },
        { title: 'Panel UPDI', href: '#' },
    ],
};
