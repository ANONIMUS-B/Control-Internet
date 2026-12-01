import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    BarChart3,
    BookOpen,
    Building2,
    CalendarDays,
    CheckCircle2,
    Clock,
    Construction,
    FileSignature,
    FileText,
    Plus,
    Power,
    PowerOff,
    ShieldCheck,
    UserCog,
    Users,
    Wifi,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { MissingSignatureAlert } from '@/components/missing-signature-alert';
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
import { index as adminIndex } from '@/routes/admin';
import { index as institutionsIndex } from '@/routes/institutions';
import { index as equipmentIndex } from '@/routes/network-equipments';
import { index as reportsIndex } from '@/routes/reports';
import { index as signatureIndex } from '@/routes/signature';
import { index as tutorialsIndex } from '@/routes/tutorials';

interface ReportSummary {
    month: string;
    year: number;
    endDate: string;
    pending: number;
    observed: number;
    approved: number;
    rejected: number;
}

interface ActivePeriodOverview {
    month: string;
    year: number;
    startDate: string;
    endDate: string;
    daysRemaining: number;
}

interface DashboardOverview {
    totalReports: number;
    pendingReports: number;
    approvedReports: number;
    observedReports: number;
    rejectedReports: number;
    totalInstitutions: number;
    totalUsers: number;
    activePeriod: ActivePeriodOverview | null;
}

interface PageProps {
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            role: string;
            [key: string]: unknown;
        } | null;
    };
    reportSummaries?: ReportSummary[];
    overview?: DashboardOverview;
    [key: string]: unknown;
}

interface QuickAccessCard {
    title: string;
    description: string;
    href: ReturnType<typeof dashboard> | string;
    icon: LucideIcon;
    badge?: string;
    tone: 'violet' | 'indigo' | 'emerald' | 'fuchsia' | 'amber' | 'rose';
}

const ROLE_LABELS: Record<string, string> = {
    super_admin: 'Super Administrador',
    admin: 'Administrador',
    director: 'Director I.E.',
    specialist: 'Especialista UPDI',
    supervisor: 'Supervisor',
};

const TONE_STYLES: Record<
    QuickAccessCard['tone'],
    {
        iconWrap: string;
        badge: string;
        hoverBorder: string;
    }
> = {
    violet: {
        iconWrap:
            'bg-violet-100/90 text-violet-700 group-hover:bg-violet-600 group-hover:text-white dark:bg-violet-500/20 dark:text-violet-300 dark:group-hover:bg-violet-500 dark:group-hover:text-white',
        badge: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-200',
        hoverBorder: 'hover:border-violet-300 dark:hover:border-violet-400/40',
    },
    indigo: {
        iconWrap:
            'bg-indigo-100/90 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/20 dark:text-indigo-300 dark:group-hover:bg-indigo-500 dark:group-hover:text-white',
        badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200',
        hoverBorder: 'hover:border-indigo-300 dark:hover:border-indigo-400/40',
    },
    emerald: {
        iconWrap:
            'bg-emerald-100/90 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/20 dark:text-emerald-300 dark:group-hover:bg-emerald-500 dark:group-hover:text-white',
        badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200',
        hoverBorder:
            'hover:border-emerald-300 dark:hover:border-emerald-400/40',
    },
    fuchsia: {
        iconWrap:
            'bg-fuchsia-100/90 text-fuchsia-700 group-hover:bg-fuchsia-600 group-hover:text-white dark:bg-fuchsia-500/20 dark:text-fuchsia-300 dark:group-hover:bg-fuchsia-500 dark:group-hover:text-white',
        badge: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/20 dark:text-fuchsia-200',
        hoverBorder:
            'hover:border-fuchsia-300 dark:hover:border-fuchsia-400/40',
    },
    amber: {
        iconWrap:
            'bg-amber-100/90 text-amber-700 group-hover:bg-amber-500 group-hover:text-white dark:bg-amber-500/20 dark:text-amber-300 dark:group-hover:bg-amber-500 dark:group-hover:text-white',
        badge: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200',
        hoverBorder: 'hover:border-amber-300 dark:hover:border-amber-400/40',
    },
    rose: {
        iconWrap:
            'bg-rose-100/90 text-rose-700 group-hover:bg-rose-600 group-hover:text-white dark:bg-rose-500/20 dark:text-rose-300 dark:group-hover:bg-rose-500 dark:group-hover:text-white',
        badge: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200',
        hoverBorder: 'hover:border-rose-300 dark:hover:border-rose-400/40',
    },
};

const EMPTY_OVERVIEW: DashboardOverview = {
    totalReports: 0,
    pendingReports: 0,
    approvedReports: 0,
    observedReports: 0,
    rejectedReports: 0,
    totalInstitutions: 0,
    totalUsers: 0,
    activePeriod: null,
};

function formatSpanishDate(): string {
    const formatted = new Intl.DateTimeFormat('es-PE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export default function Dashboard() {
    const { props } = usePage() as { props: PageProps };
    const user = props.auth?.user;
    const role = user?.role ?? 'director';
    const isSuperAdmin = role === 'super_admin';
    const isAdmin = role === 'admin' || isSuperAdmin;
    const isDirector = role === 'director';
    const reportSummaries = props.reportSummaries ?? [];
    const overview = props.overview ?? EMPTY_OVERVIEW;
    const currentYear = new Date().getFullYear();

    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [loadingMaintenance, setLoadingMaintenance] = useState(false);
    const [confirmMaintenanceOpen, setConfirmMaintenanceOpen] = useState(false);

    useEffect(() => {
        if (!isSuperAdmin) {
            return;
        }

        let isMounted = true;

        fetch('/maintenance/status')
            .then((response) => response.json())
            .then((data) => {
                if (isMounted && typeof data.maintenance_mode === 'boolean') {
                    setMaintenanceMode(data.maintenance_mode);
                }
            })
            .catch(() => {
                // Silenciar si el endpoint no está disponible en pruebas aisladas
            });

        return () => {
            isMounted = false;
        };
    }, [isSuperAdmin]);

    const handleToggleMaintenance = () => {
        setLoadingMaintenance(true);
        const url = maintenanceMode
            ? '/maintenance/disable'
            : '/maintenance/enable';

        router.post(
            url,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    const nextState = !maintenanceMode;
                    setMaintenanceMode(nextState);
                    setLoadingMaintenance(false);
                    setConfirmMaintenanceOpen(false);
                    toast.success(
                        nextState
                            ? 'Modo mantenimiento activado.'
                            : 'Modo mantenimiento desactivado.',
                    );
                },
                onError: () => {
                    setLoadingMaintenance(false);
                    toast.error(
                        'No se pudo actualizar el estado del modo mantenimiento.',
                    );
                },
            },
        );
    };

    const totalBase = Math.max(1, overview.totalReports);
    const approvalRate =
        overview.totalReports > 0
            ? Math.round(
                  (overview.approvedReports / overview.totalReports) * 100,
              )
            : 0;
    const pendingPercent =
        overview.totalReports > 0
            ? Math.round((overview.pendingReports / totalBase) * 100)
            : 0;
    const observedPercent =
        overview.totalReports > 0
            ? Math.round((overview.observedReports / totalBase) * 100)
            : 0;

    const kpiDestination = isDirector ? reportsIndex() : adminIndex();

    const kpiCards = [
        {
            label: 'Total Reportes',
            value: overview.totalReports,
            caption: isDirector
                ? `${overview.totalInstitutions} ${overview.totalInstitutions === 1 ? 'I.E. asignada' : 'I.E. asignadas'}`
                : 'Registros totales',
            icon: FileText,
            iconClass:
                'bg-violet-100/90 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
            barClass: 'from-[#8b18a8] via-[#6d28d9] to-[#4520d6]',
            progress: overview.totalReports > 0 ? 100 : 8,
            href: kpiDestination,
        },
        {
            label: 'Pendientes',
            value: overview.pendingReports,
            caption: `${pendingPercent}% del total`,
            icon: Clock,
            iconClass:
                'bg-amber-100/90 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
            barClass: 'from-amber-400 to-orange-500',
            progress: Math.max(
                overview.pendingReports > 0 ? 12 : 4,
                pendingPercent,
            ),
            href: kpiDestination,
        },
        {
            label: 'Aprobados',
            value: overview.approvedReports,
            caption: `${approvalRate}% de aprobación`,
            icon: CheckCircle2,
            iconClass:
                'bg-emerald-100/90 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
            barClass: 'from-emerald-400 to-teal-500',
            progress: Math.max(
                overview.approvedReports > 0 ? 12 : 4,
                approvalRate,
            ),
            href: kpiDestination,
        },
        {
            label: 'Observados',
            value: overview.observedReports,
            caption: `${observedPercent}% por subsanar`,
            icon: AlertCircle,
            iconClass:
                'bg-rose-100/90 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
            barClass: 'from-rose-500 to-pink-600',
            progress: Math.max(
                overview.observedReports > 0 ? 12 : 4,
                observedPercent,
            ),
            href: kpiDestination,
        },
    ];

    const quickAccessCards: QuickAccessCard[] = isDirector
        ? [
              {
                  title: 'Mis Reportes Mensuales',
                  description:
                      'Crea, edita y descarga tus oficios de conformidad en PDF.',
                  href: reportsIndex(),
                  icon: FileText,
                  badge: `${overview.totalReports} registrados`,
                  tone: 'violet',
              },
              {
                  title: 'Mi Firma Digital',
                  description:
                      'Registra o actualiza la firma oficial de tus reportes.',
                  href: signatureIndex(),
                  icon: FileSignature,
                  tone: 'fuchsia',
              },
              {
                  title: 'Equipos de Red',
                  description:
                      'Consulta el inventario de routers y conectividad de tu I.E.',
                  href: equipmentIndex(),
                  icon: Wifi,
                  tone: 'emerald',
              },
              {
                  title: 'Tutoriales y Guías',
                  description:
                      'Videos cortos y ayuda paso a paso para usar la plataforma.',
                  href: tutorialsIndex(),
                  icon: BookOpen,
                  tone: 'amber',
              },
          ]
        : [
              {
                  title: 'Panel de Gestión UPDI',
                  description:
                      'Revisa, observa o aprueba los reportes mensuales enviados.',
                  href: adminIndex(),
                  icon: ShieldCheck,
                  badge:
                      overview.pendingReports > 0
                          ? `${overview.pendingReports} pendientes`
                          : 'Al día',
                  tone: 'violet',
              },
              {
                  title: 'Reportes Mensuales',
                  description:
                      'Consulta el historial completo, filtros avanzados y lote PDF.',
                  href: reportsIndex(),
                  icon: FileText,
                  badge: `${overview.totalReports} total`,
                  tone: 'indigo',
              },
              ...(isAdmin
                  ? [
                        {
                            title: 'Instituciones Educativas',
                            description:
                                'Administra el padrón de I.E., códigos modulares y estado.',
                            href: institutionsIndex(),
                            icon: Building2,
                            badge: `${overview.totalInstitutions} activas`,
                            tone: 'emerald' as const,
                        },
                        {
                            title: 'Gestión de Usuarios',
                            description:
                                'Controla cuentas, roles y asignación de directores.',
                            href: '/admin/usuarios',
                            icon: Users,
                            badge: `${overview.totalUsers} activos`,
                            tone: 'fuchsia' as const,
                        },
                    ]
                  : [
                        {
                            title: 'Asignar Directores',
                            description:
                                'Vincula directores con sus instituciones educativas.',
                            href: '/usuarios/asignar',
                            icon: UserCog,
                            tone: 'fuchsia' as const,
                        },
                    ]),
              ...(isSuperAdmin
                  ? [
                        {
                            title: 'Estadísticas Generales',
                            description:
                                'Gráficos mensuales, cumplimiento por distrito y exportación.',
                            href: '/admin/estadisticas',
                            icon: BarChart3,
                            tone: 'amber' as const,
                        },
                    ]
                  : []),
              {
                  title: isAdmin ? 'Equipos de Red' : 'Mi Firma Digital',
                  description: isAdmin
                      ? 'Supervisa los equipos y enlaces de conectividad registrados.'
                      : 'Administra tu firma digital para documentos oficiales.',
                  href: isAdmin ? equipmentIndex() : signatureIndex(),
                  icon: isAdmin ? Wifi : FileSignature,
                  tone: isAdmin ? 'rose' : 'emerald',
              },
          ];

    const roleLabel = ROLE_LABELS[role] ?? role;

    return (
        <>
            <Head title="Panel Principal" />

            <div
                className="mx-auto max-w-none space-y-4 p-4 md:p-6"
                style={{ fontSize: '11px' }}
            >
                {/* 1. ENCABEZADO DE BIENVENIDA */}
                <section className="relative overflow-hidden rounded-2xl border border-violet-200/75 bg-white/95 p-4 shadow-[0_8px_30px_-16px_rgba(76,29,149,0.14)] backdrop-blur-sm sm:p-5 dark:border-white/10 dark:bg-[#1e1a2e]/95">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 -right-12 h-48 w-48 rounded-full bg-gradient-to-br from-fuchsia-400/15 via-violet-400/15 to-cyan-300/15 blur-3xl dark:from-fuchsia-500/15 dark:via-violet-500/15"
                    />
                    <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50 px-2.5 py-0.5 text-[10px] font-semibold text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-200">
                                    <span className="h-1.5 w-1.5 rounded-full bg-violet-600 dark:bg-violet-300" />
                                    {roleLabel}
                                </span>
                                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                                    {formatSpanishDate()}
                                </span>
                            </div>

                            <div>
                                <h1 className="text-[12px] font-bold tracking-tight text-[#1b104e] dark:text-white">
                                    Bienvenido, {user?.name ?? 'Usuario'}
                                </h1>
                                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                                    {isDirector
                                        ? 'Gestiona los reportes mensuales de conectividad, tu firma digital y el seguimiento de tu institución educativa.'
                                        : 'Supervisa las conformidades del servicio de internet, valida los envíos pendientes y administra las herramientas de UGEL Ambo.'}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {isDirector ? (
                                <>
                                    <Link
                                        href={reportsIndex()}
                                        className="group inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8b18a8] via-[#5e1ec7] to-[#391cc2] px-3.5 py-2 text-[11px] font-medium text-white shadow-md shadow-violet-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-[#9c1ab8] hover:via-[#6b24d9] hover:to-[#4423d4] hover:shadow-lg"
                                    >
                                        <span>Ir a mis reportes</span>
                                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                    </Link>
                                    {overview.activePeriod && (
                                        <Link
                                            href="/reportes/nuevo"
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-[11px] font-medium text-white shadow-sm shadow-emerald-600/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-700"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                            <span>Nuevo Reporte</span>
                                        </Link>
                                    )}
                                </>
                            ) : (
                                <>
                                    <Link
                                        href={adminIndex()}
                                        className="group inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8b18a8] via-[#5e1ec7] to-[#391cc2] px-3.5 py-2 text-[11px] font-medium text-white shadow-md shadow-violet-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-[#9c1ab8] hover:via-[#6b24d9] hover:to-[#4423d4] hover:shadow-lg"
                                    >
                                        <span>Ir al Panel UPDI</span>
                                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                    </Link>
                                    <Link
                                        href={
                                            isSuperAdmin
                                                ? '/admin/estadisticas'
                                                : reportsIndex()
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200/80 bg-white px-3.5 py-2 text-[11px] font-medium text-[#2a146b] shadow-xs transition-all hover:border-violet-300 hover:bg-violet-50/70 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                                    >
                                        {isSuperAdmin ? (
                                            <>
                                                <BarChart3 className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" />
                                                <span>Estadísticas</span>
                                            </>
                                        ) : (
                                            <>
                                                <FileText className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" />
                                                <span>Ver reportes</span>
                                            </>
                                        )}
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </section>

                {/* ALERTA DE FIRMA DIGITAL (SOLO DIRECTOR SIN FIRMA) */}
                {isDirector && <MissingSignatureAlert />}

                {/* 2. TARJETAS KPI EN VIVO */}
                <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                    {kpiCards.map((kpi) => {
                        const Icon = kpi.icon;

                        return (
                            <Link
                                key={kpi.label}
                                href={kpi.href}
                                className="group flex flex-col justify-between rounded-2xl border border-violet-200/60 bg-white/95 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md dark:border-white/10 dark:bg-[#1e1a2e]/95 dark:hover:border-violet-400/35"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                            {kpi.label}
                                        </p>
                                        <p className="mt-0.5 text-[15px] font-bold tracking-tight text-[#1b104e] tabular-nums dark:text-white">
                                            {kpi.value}
                                        </p>
                                        <p className="mt-0.5 text-[10px] font-medium text-slate-400 dark:text-slate-400">
                                            {kpi.caption}
                                        </p>
                                    </div>
                                    <span
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${kpi.iconClass}`}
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
                            </Link>
                        );
                    })}
                </section>

                {/* 3. CUADRÍCULA PRINCIPAL BENTO (2 COLUMNAS) */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Columna Izquierda: Períodos Abiertos (Director) + Módulos de Acceso Rápido */}
                    <div className="space-y-4 lg:col-span-8">
                        {/* Resumen de períodos abiertos para Directores */}
                        {isDirector && (
                            <section className="overflow-hidden rounded-2xl border border-violet-200/70 bg-white/95 shadow-xs dark:border-white/10 dark:bg-[#1e1a2e]/95">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-violet-100/80 bg-gradient-to-r from-[#f6effe] via-[#faf2fc] to-[#eef1ff] px-4 py-3.5 dark:border-white/10 dark:from-[#261742] dark:via-[#23153a] dark:to-[#1b173c]">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 text-violet-700 shadow-xs dark:bg-white/10 dark:text-violet-200">
                                            <CalendarDays className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <h2 className="text-[12px] font-bold text-[#2a146b] dark:text-white">
                                                Tu reporte mensual
                                            </h2>
                                            <p className="text-[10px] text-[#4b3882] dark:text-violet-200/80">
                                                {reportSummaries.length > 0
                                                    ? 'Períodos activos disponibles para envío y seguimiento'
                                                    : 'No hay un período abierto en este momento'}
                                            </p>
                                        </div>
                                    </div>
                                    <Link
                                        href={reportsIndex()}
                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 transition-colors hover:text-violet-900 dark:text-violet-300 dark:hover:text-white"
                                    >
                                        <span>Ver historial</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>

                                {reportSummaries.length === 0 ? (
                                    <div className="p-4 text-[11px] text-slate-600 dark:text-slate-300">
                                        Puedes consultar o descargar el PDF de
                                        tus reportes de meses anteriores desde{' '}
                                        <Link
                                            href={reportsIndex()}
                                            className="font-semibold text-violet-700 underline-offset-2 hover:underline dark:text-violet-300"
                                        >
                                            Mis reportes
                                        </Link>
                                        .
                                    </div>
                                ) : (
                                    <div className="divide-y divide-violet-100/80 dark:divide-white/10">
                                        {reportSummaries.map((summary) => (
                                            <div
                                                key={`${summary.year}-${summary.month}`}
                                                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                                            >
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="text-[11px] font-bold text-[#1b104e] dark:text-white">
                                                            Período abierto:{' '}
                                                            {summary.month}{' '}
                                                            {summary.year}
                                                        </h3>
                                                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                                            Cierra el{' '}
                                                            {summary.endDate}
                                                        </span>
                                                    </div>
                                                    <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                                                        <span className="rounded-lg bg-amber-50 px-2 py-0.5 font-semibold text-amber-800 ring-1 ring-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/25">
                                                            Pendientes:{' '}
                                                            <strong>
                                                                {
                                                                    summary.pending
                                                                }
                                                            </strong>
                                                        </span>
                                                        <span className="rounded-lg bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 ring-1 ring-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/25">
                                                            Observados:{' '}
                                                            <strong>
                                                                {
                                                                    summary.observed
                                                                }
                                                            </strong>
                                                        </span>
                                                        <span className="rounded-lg bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25">
                                                            Aprobados:{' '}
                                                            <strong>
                                                                {
                                                                    summary.approved
                                                                }
                                                            </strong>
                                                        </span>
                                                        {summary.rejected >
                                                            0 && (
                                                            <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 ring-1 ring-slate-200 dark:bg-white/10 dark:text-slate-200">
                                                                Rechazados:{' '}
                                                                <strong>
                                                                    {
                                                                        summary.rejected
                                                                    }
                                                                </strong>
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <Link
                                                    href={reportsIndex()}
                                                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-[11px] font-medium text-violet-800 transition-colors hover:bg-violet-600 hover:text-white dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-200 dark:hover:bg-violet-500 dark:hover:text-white"
                                                >
                                                    <span>Gestionar</span>
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        )}

                        {/* Cuadrícula de Accesos Rápidos a Módulos */}
                        <section className="rounded-2xl border border-violet-200/60 bg-white/95 p-4 shadow-xs dark:border-white/10 dark:bg-[#1e1a2e]/95">
                            <div className="mb-3.5 flex items-center justify-between">
                                <div>
                                    <h2 className="text-[12px] font-bold text-[#1b104e] dark:text-white">
                                        {isDirector
                                            ? 'Accesos rápidos'
                                            : 'Módulos de gestión'}
                                    </h2>
                                    <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                                        Selecciona el módulo con el que deseas
                                        trabajar hoy.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {quickAccessCards.map((card) => {
                                    const Icon = card.icon;
                                    const tone = TONE_STYLES[card.tone];

                                    return (
                                        <Link
                                            key={card.title}
                                            href={card.href}
                                            className={`group flex flex-col justify-between rounded-2xl border border-violet-100/90 bg-[#fcfbff] p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] ${tone.hoverBorder}`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <span
                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200 ${tone.iconWrap}`}
                                                >
                                                    <Icon className="h-4 w-4" />
                                                </span>
                                                {card.badge ? (
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${tone.badge}`}
                                                    >
                                                        {card.badge}
                                                    </span>
                                                ) : (
                                                    <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition-all duration-200 group-hover:translate-x-1 group-hover:text-violet-600 dark:text-slate-600 dark:group-hover:text-violet-300" />
                                                )}
                                            </div>

                                            <div className="mt-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <h3 className="text-[11px] font-bold text-[#1b104e] transition-colors group-hover:text-violet-800 dark:text-white dark:group-hover:text-violet-200">
                                                        {card.title}
                                                    </h3>
                                                    {card.badge && (
                                                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-violet-600 dark:group-hover:text-violet-300" />
                                                    )}
                                                </div>
                                                <p className="mt-1 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
                                                    {card.description}
                                                </p>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </section>
                    </div>

                    {/* Columna Derecha: Período Activo, Tasa de Aprobación y Control de Mantenimiento */}
                    <div className="space-y-4 lg:col-span-4">
                        {/* Período de Recepción Actual */}
                        <section className="rounded-2xl border border-violet-200/60 bg-white/95 p-4 shadow-xs dark:border-white/10 dark:bg-[#1e1a2e]/95">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-100/90 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                                        <CalendarDays className="h-4 w-4" />
                                    </span>
                                    <div>
                                        <h2 className="text-[12px] font-bold text-[#1b104e] dark:text-white">
                                            Período de recepción
                                        </h2>
                                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                            Calendario oficial UPDI
                                        </p>
                                    </div>
                                </div>
                                {overview.activePeriod ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        Abierto
                                    </span>
                                ) : (
                                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                                        Cerrado
                                    </span>
                                )}
                            </div>

                            {overview.activePeriod ? (
                                <div className="mt-3.5 rounded-xl border border-violet-100 bg-violet-50/55 p-3 dark:border-white/10 dark:bg-white/5">
                                    <p className="text-[11px] font-bold text-[#1b104e] dark:text-white">
                                        {overview.activePeriod.month}{' '}
                                        {overview.activePeriod.year}
                                    </p>
                                    <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                                        Del {overview.activePeriod.startDate} al{' '}
                                        <strong>
                                            {overview.activePeriod.endDate}
                                        </strong>
                                    </p>
                                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[10px] font-semibold text-violet-700 shadow-2xs dark:bg-violet-500/20 dark:text-violet-200">
                                        <Clock className="h-3.5 w-3.5" />
                                        {overview.activePeriod.daysRemaining ===
                                        0
                                            ? 'Vence hoy'
                                            : `Quedan ${overview.activePeriod.daysRemaining} ${overview.activePeriod.daysRemaining === 1 ? 'día' : 'días'}`}
                                    </p>
                                </div>
                            ) : (
                                <p className="mt-3.5 rounded-xl border border-dashed border-violet-200/80 bg-violet-50/30 p-3 text-[11px] text-slate-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-400">
                                    No existe un período de recepción activo en
                                    esta fecha.
                                </p>
                            )}

                            {isSuperAdmin && (
                                <Link
                                    href="/admin/report-periods"
                                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-violet-200/80 bg-white px-3 py-2 text-[11px] font-medium text-violet-700 transition-colors hover:bg-violet-50 dark:border-white/15 dark:bg-white/5 dark:text-violet-200 dark:hover:bg-white/10"
                                >
                                    <span>Configurar períodos</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            )}
                        </section>

                        {/* Resumen de Tasa de Aprobación */}
                        <section className="rounded-2xl border border-violet-200/60 bg-white/95 p-4 shadow-xs dark:border-white/10 dark:bg-[#1e1a2e]/95">
                            <div className="flex items-center justify-between">
                                <h2 className="text-[12px] font-bold text-[#1b104e] dark:text-white">
                                    Tasa de aprobación
                                </h2>
                                <span className="text-[14px] font-bold text-violet-700 tabular-nums dark:text-violet-300">
                                    {approvalRate}%
                                </span>
                            </div>

                            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-violet-100 dark:bg-white/10">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#8b18a8] via-[#6d28d9] to-emerald-500 transition-all duration-500"
                                    style={{
                                        width: `${Math.min(100, Math.max(approvalRate > 0 ? 6 : 0, approvalRate))}%`,
                                    }}
                                />
                            </div>

                            <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
                                <div className="rounded-xl bg-emerald-50/80 p-2 dark:bg-emerald-500/10">
                                    <p className="text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                                        Aprobados
                                    </p>
                                    <p className="mt-0.5 text-[12px] font-bold text-emerald-800 tabular-nums dark:text-emerald-200">
                                        {overview.approvedReports}
                                    </p>
                                </div>
                                <div className="rounded-xl bg-amber-50/80 p-2 dark:bg-amber-500/10">
                                    <p className="text-[10px] font-medium text-amber-700 dark:text-amber-300">
                                        Pendientes
                                    </p>
                                    <p className="mt-0.5 text-[12px] font-bold text-amber-800 tabular-nums dark:text-amber-200">
                                        {overview.pendingReports}
                                    </p>
                                </div>
                                <div className="rounded-xl bg-rose-50/80 p-2 dark:bg-rose-500/10">
                                    <p className="text-[10px] font-medium text-rose-700 dark:text-rose-300">
                                        Observados
                                    </p>
                                    <p className="mt-0.5 text-[12px] font-bold text-rose-800 tabular-nums dark:text-rose-200">
                                        {overview.observedReports}
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Control de Mantenimiento (SOLO SUPER ADMIN) */}
                        {isSuperAdmin && (
                            <section className="rounded-2xl border border-violet-200/60 bg-white/95 p-4 shadow-xs dark:border-white/10 dark:bg-[#1e1a2e]/95">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                                maintenanceMode
                                                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                            }`}
                                        >
                                            <Construction className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <h2 className="text-[12px] font-bold text-[#1b104e] dark:text-white">
                                                Modo mantenimiento
                                            </h2>
                                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                                {maintenanceMode
                                                    ? 'Solo Super Admin tiene acceso'
                                                    : 'Acceso abierto a usuarios'}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                            maintenanceMode
                                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                                        }`}
                                    >
                                        {maintenanceMode
                                            ? 'Activo'
                                            : 'Desactivado'}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setConfirmMaintenanceOpen(true)
                                    }
                                    disabled={loadingMaintenance}
                                    className={`mt-3.5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] disabled:opacity-50 ${
                                        maintenanceMode
                                            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700'
                                            : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700'
                                    }`}
                                >
                                    {maintenanceMode ? (
                                        <>
                                            <PowerOff className="h-3.5 w-3.5" />
                                            <span>
                                                Desactivar mantenimiento
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <Power className="h-3.5 w-3.5" />
                                            <span>Activar mantenimiento</span>
                                        </>
                                    )}
                                </button>
                            </section>
                        )}
                    </div>
                </div>

                {/* 4. PIE DISCRETO */}
                <footer className="flex flex-col items-center justify-between gap-2 rounded-2xl border border-violet-200/50 bg-white/75 px-4 py-2.5 text-[11px] text-slate-500 sm:flex-row dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                            UGEL Ambo · UPDI
                        </span>
                        <span>· Sistema de Conformidad de Internet</span>
                    </div>
                    <span>v1.0 · {currentYear}</span>
                </footer>
            </div>

            {/* Modal accesible de confirmación para Modo Mantenimiento */}
            <Dialog
                open={confirmMaintenanceOpen}
                onOpenChange={setConfirmMaintenanceOpen}
            >
                <DialogContent
                    className="sm:max-w-md"
                    style={{ fontSize: '11px' }}
                >
                    <DialogHeader>
                        <DialogTitle className="text-[12px] font-bold">
                            {maintenanceMode
                                ? 'Desactivar modo mantenimiento'
                                : 'Activar modo mantenimiento'}
                        </DialogTitle>
                        <DialogDescription className="text-[11px]">
                            {maintenanceMode
                                ? 'Todos los directores, especialistas y administradores podrán ingresar nuevamente al sistema.'
                                : 'Mientras el modo mantenimiento esté activo, únicamente el Super Administrador podrá acceder al sistema.'}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-[11px]"
                            disabled={loadingMaintenance}
                            onClick={() => setConfirmMaintenanceOpen(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={loadingMaintenance}
                            onClick={handleToggleMaintenance}
                            className={`text-[11px] ${
                                maintenanceMode
                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                    : 'bg-amber-600 text-white hover:bg-amber-700'
                            }`}
                        >
                            {loadingMaintenance
                                ? 'Actualizando...'
                                : maintenanceMode
                                  ? 'Sí, desactivar'
                                  : 'Sí, activar'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Panel Principal',
            href: dashboard(),
        },
    ],
};
