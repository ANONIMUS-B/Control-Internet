import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart2,
    Check,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileCheck2,
    FileText,
    Globe,
    PenLine,
    Phone,
    ShieldCheck,
    Sparkles,
    Star,
    User,
    Wifi,
} from 'lucide-react';
import { dashboard, login } from '@/routes';
import { index as reportsIndex } from '@/routes/reports';
import { index as signatureIndex } from '@/routes/signature';

const AUDIT_CHECKS = [
    {
        label: 'Acta mensual emitida y firmada por Dirección IE',
        icon: FileText,
        iconBox: 'bg-violet-100/90 text-violet-600',
    },
    {
        label: 'Velocidad de internet y latencia verificadas',
        icon: BarChart2,
        iconBox: 'bg-indigo-100/90 text-indigo-600',
    },
    {
        label: 'Visto Bueno y Conformidad técnica UPDI aprobada',
        icon: ShieldCheck,
        iconBox: 'bg-fuchsia-100/90 text-fuchsia-600',
    },
    {
        label: 'Cumplimiento de estándares de conectividad',
        icon: Star,
        iconBox: 'bg-amber-100/90 text-amber-600',
        fillIcon: true,
    },
];

const WORKFLOW_STEPS = [
    {
        step: '01',
        title: 'Registra tu reporte mensual',
        description:
            'Reporta el estado operativo del servicio, adjunta evidencias y valida la velocidad desde tu institución educativa.',
        icon: FileText,
        badge: 'bg-violet-100 text-violet-700',
        bar: 'from-[#d91a9c] via-[#7c2ae8] to-[#4520d6]',
    },
    {
        step: '02',
        title: 'Suscribe con firma digital',
        description:
            'Aplica tu firma digital registrada para emitir el oficio oficial de conformidad de manera inmediata y segura.',
        icon: PenLine,
        badge: 'bg-fuchsia-100 text-fuchsia-700',
        bar: 'from-[#ed168a] to-[#a014bc]',
    },
    {
        step: '03',
        title: 'Validación técnica UPDI',
        description:
            'Los especialistas de la UGEL Ambo revisan, observan o aprueban cada envío y habilitan el documento PDF final.',
        icon: FileCheck2,
        badge: 'bg-emerald-100 text-emerald-700',
        bar: 'from-emerald-400 to-teal-500',
    },
];

export default function Welcome() {
    const { auth } = usePage().props;
    const isAuthenticated = Boolean(auth.user);

    const primaryUrl = isAuthenticated ? dashboard() : login();
    const reportUrl = isAuthenticated ? reportsIndex() : login();
    const signatureUrl = isAuthenticated ? signatureIndex() : login();

    return (
        <>
            <Head title="Conformidad del Servicio de Internet - UGEL Ambo" />

            {/* Contenedor Principal con Fondo Panorámico y Paleta Unificada */}
            <div className="relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden bg-[#f6f3fc] text-slate-800 selection:bg-[#7c2ae8] selection:text-white">
                {/* Capa de Fondo Panorámico (Paisaje educativo + velos lavanda/magenta/cian) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                    <div
                        className="absolute inset-0 bg-cover bg-top opacity-90 sm:bg-center"
                        style={{
                            backgroundImage: `url('/images/hero_landscape_bg.jpg')`,
                        }}
                    />

                    {/* Velo institucional luminoso lavanda-perla para lectura cristalina */}
                    <div className="absolute inset-0 bg-gradient-to-br from-[#f8f2ff]/60 via-[#f6f2fd]/88 to-[#ece9ff]/92 backdrop-blur-[1px]" />

                    {/* Destellos ambientales inspirados en el login */}
                    <div className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full bg-[#ed168a]/12 blur-3xl" />
                    <div className="absolute top-1/4 left-1/3 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-white/75 blur-3xl" />
                    <div className="absolute right-0 bottom-0 h-[420px] w-[420px] rounded-full bg-[#4520d6]/10 blur-3xl" />
                    <div className="absolute top-12 right-12 h-64 w-64 rounded-full bg-cyan-400/12 blur-3xl" />

                    {/* Ondas decorativas Wi-Fi en esquina superior derecha */}
                    <svg
                        className="absolute -top-6 -right-6 h-80 w-80 text-[#7c2ae8]/12"
                        viewBox="0 0 100 100"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                    >
                        <path d="M 12 36 A 48 48 0 0 1 88 36" />
                        <path d="M 26 50 A 32 32 0 0 1 74 50" />
                        <path d="M 38 64 A 16 16 0 0 1 62 64" />
                        <circle cx="50" cy="78" r="3.5" fill="currentColor" />
                    </svg>
                </div>

                {/* Contenido Principal Centrado */}
                <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
                    {/* A. Encabezado Institucional Flotante */}
                    <header className="w-full">
                        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200/70 bg-white/88 px-4 py-2.5 shadow-[0_10px_32px_-14px_rgba(76,29,149,0.16)] backdrop-blur-xl sm:flex-nowrap sm:rounded-full sm:px-6">
                            {/* Identidad Institucional UGEL Ambo */}
                            <Link
                                href="/"
                                className="group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600"
                            >
                                <div className="relative shrink-0">
                                    <div className="rounded-full bg-white p-0.5 shadow-sm ring-2 ring-violet-500/20 transition-transform duration-200 group-hover:scale-105">
                                        <img
                                            src="/Logo-Circular.png"
                                            alt="Logo Oficial UGEL Ambo"
                                            className="h-9 w-9 rounded-full object-contain sm:h-10 sm:w-10"
                                        />
                                    </div>
                                    <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#08BE80]" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-black tracking-tight text-[#1b104e] sm:text-base">
                                            UGEL Ambo
                                        </span>
                                        <span className="rounded-full bg-gradient-to-r from-[#a014bc] to-[#4520d6] px-2.5 py-0.5 text-[10px] font-black tracking-wider text-white uppercase shadow-xs">
                                            UPDI
                                        </span>
                                    </div>
                                    <p className="text-[11px] font-medium text-slate-500 sm:text-xs">
                                        Conectividad & Conformidad Digital
                                    </p>
                                </div>
                            </Link>

                            {/* Enlaces rápidos discretos en escritorio */}
                            <div className="hidden items-center gap-6 text-xs font-semibold text-slate-600 md:flex">
                                <a
                                    href="#proceso"
                                    className="transition-colors hover:text-violet-700"
                                >
                                    Cómo funciona
                                </a>
                                <a
                                    href="tel:925523419"
                                    className="inline-flex items-center gap-1.5 transition-colors hover:text-violet-700"
                                >
                                    <Phone className="h-3.5 w-3.5 text-violet-600" />
                                    Soporte: 925 523 419
                                </a>
                            </div>

                            {/* Botón de acceso principal */}
                            <div className="flex items-center">
                                <Link
                                    href={primaryUrl}
                                    className="group inline-flex items-center gap-2.5 rounded-full bg-amber-400 px-5 py-2 text-xs font-bold text-indigo-950 shadow-md shadow-amber-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-300 hover:shadow-lg hover:shadow-amber-500/30 active:scale-95 sm:px-6 sm:py-2.5 sm:text-sm"
                                >
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-950/10 text-indigo-950">
                                        <User className="h-3.5 w-3.5 stroke-[2.5]" />
                                    </span>
                                    <span>
                                        {isAuthenticated
                                            ? 'Panel Principal'
                                            : 'Ingresar'}
                                    </span>
                                    <ChevronRight className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-0.5" />
                                </Link>
                            </div>
                        </nav>
                    </header>

                    {/* B. Sección Principal (Hero) */}
                    <main className="my-auto space-y-10 py-8 lg:space-y-12 lg:py-10">
                        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
                            {/* Columna Izquierda (Hero + Estudiante + Accesos Rápidos) */}
                            <div className="relative flex flex-col justify-between pb-1 lg:col-span-7 lg:min-h-[470px]">
                                {/* Halo suave detrás de la estudiante en escritorio */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute bottom-12 left-4 hidden h-64 w-64 rounded-full bg-gradient-to-tr from-[#ed168a]/15 via-[#7c2ae8]/15 to-cyan-300/20 blur-2xl lg:block"
                                />

                                {/* Estudiante en Escritorio */}
                                <div className="pointer-events-none absolute bottom-0 left-0 z-10 hidden select-none lg:block lg:h-[455px] lg:w-[255px] xl:h-[490px] xl:w-[285px]">
                                    <img
                                        src="/images/student_girl_hq.png"
                                        alt="Estudiante escolar de UGEL Ambo con tableta"
                                        className="h-full w-full [mask-image:linear-gradient(to_bottom,black_84%,transparent_100%)] object-contain object-bottom drop-shadow-[0_20px_28px_rgba(36,17,163,0.18)]"
                                    />
                                </div>

                                {/* Estudiante en Móviles */}
                                <div className="pointer-events-none relative mx-auto -mb-2 h-52 w-44 select-none sm:h-64 sm:w-52 lg:hidden">
                                    <img
                                        src="/images/student_girl_hq.png"
                                        alt="Estudiante escolar de UGEL Ambo"
                                        className="h-full w-full [mask-image:linear-gradient(to_bottom,black_82%,transparent_100%)] object-contain object-bottom drop-shadow-xl"
                                    />
                                </div>

                                {/* Bloque Superior: Insignia, Título, Descripción y CTAs */}
                                <div className="relative z-20 space-y-4 text-center lg:pl-[230px] lg:text-left xl:pl-[260px]">
                                    {/* Insignia oficial */}
                                    <div className="inline-flex w-fit items-center gap-2 rounded-full border border-violet-200/80 bg-white/95 px-3.5 py-1 text-xs font-bold text-[#24116b] shadow-xs backdrop-blur-xs">
                                        <span className="relative flex h-2.5 w-2.5">
                                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#08BE80] opacity-75" />
                                            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#08BE80]" />
                                        </span>
                                        <span>
                                            UGEL Ambo · Plataforma Oficial de
                                            Conectividad
                                        </span>
                                    </div>

                                    {/* Título principal */}
                                    <h1 className="text-3xl leading-[1.09] font-black tracking-tight sm:text-4xl xl:text-[44px]">
                                        <span className="block text-[#1b104e]">
                                            CONFORMIDAD DEL
                                        </span>
                                        <span className="block bg-gradient-to-r from-[#7c2ae8] to-[#4520d6] bg-clip-text text-transparent">
                                            SERVICIO DE
                                        </span>
                                        <span className="mt-2 inline-flex items-center gap-3">
                                            <span className="rounded-2xl bg-gradient-to-r from-[#ed168a] via-[#a014bc] to-[#4520d6] px-4 py-1 font-black tracking-wider text-white shadow-[0_14px_30px_-8px_rgba(124,42,232,0.55)] ring-1 ring-white/25">
                                                INTERNET
                                            </span>
                                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-200/80 bg-white/90 text-[#7c2ae8] shadow-sm">
                                                <Wifi className="h-6 w-6 stroke-[2.5]" />
                                            </span>
                                        </span>
                                    </h1>

                                    {/* Descripción */}
                                    <p className="mx-auto max-w-lg text-sm leading-relaxed font-medium text-slate-600 lg:mx-0">
                                        Plataforma oficial para la emisión,
                                        validación técnica UPDI y suscripción
                                        digital mensual del servicio de internet
                                        de las Instituciones Educativas de la
                                        provincia de Ambo.
                                    </p>

                                    {/* Acciones Principales en Hero */}
                                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1 lg:justify-start">
                                        <Link
                                            href={primaryUrl}
                                            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8b18a8] via-[#5e1ec7] to-[#391cc2] px-5 py-2.5 text-xs font-bold text-white shadow-[0_10px_24px_-6px_rgba(94,30,199,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#9c1ab8] hover:via-[#6b24d9] hover:to-[#4423d4] hover:shadow-[0_14px_28px_-6px_rgba(94,30,199,0.6)] active:scale-95 sm:text-sm"
                                        >
                                            <span>
                                                {isAuthenticated
                                                    ? 'Ir a mi Panel'
                                                    : 'Ingresar al Sistema'}
                                            </span>
                                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                                        </Link>

                                        <a
                                            href="#proceso"
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200/80 bg-white/90 px-4 py-2.5 text-xs font-semibold text-[#2a146b] shadow-xs backdrop-blur-sm transition-all duration-200 hover:border-violet-300 hover:bg-white sm:text-sm"
                                        >
                                            <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                                            <span>Ver proceso</span>
                                        </a>
                                    </div>
                                </div>

                                {/* Tarjetas Rápidas de Módulos (alineadas a la estética limpia del panel) */}
                                <div className="relative z-20 grid grid-cols-1 gap-3 pt-6 sm:grid-cols-3 lg:pl-14">
                                    <Link
                                        href={reportUrl}
                                        className="group flex items-center justify-between gap-2 rounded-2xl border border-violet-200/75 bg-white/92 p-3 shadow-[0_8px_24px_-12px_rgba(76,29,149,0.16)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:bg-white hover:shadow-lg"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 transition-colors duration-200 group-hover:bg-violet-600 group-hover:text-white">
                                                <FileText className="h-4 w-4" />
                                            </div>
                                            <div className="text-left">
                                                <p className="text-xs font-bold text-[#1b104e]">
                                                    Reporte
                                                </p>
                                                <p className="text-[10px] font-medium text-slate-500">
                                                    Mensual IE
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-50 text-violet-400 transition-all group-hover:translate-x-0.5 group-hover:bg-violet-100 group-hover:text-violet-700">
                                            <ChevronRight className="h-3.5 w-3.5 stroke-[2.5]" />
                                        </div>
                                    </Link>

                                    <Link
                                        href={reportUrl}
                                        className="group flex items-center justify-between gap-2 rounded-2xl border border-violet-200/75 bg-white/92 p-3 shadow-[0_8px_24px_-12px_rgba(76,29,149,0.16)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white hover:shadow-lg"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-colors duration-200 group-hover:bg-emerald-600 group-hover:text-white">
                                                <CheckCircle2 className="h-4 w-4" />
                                            </div>
                                            <div className="text-left">
                                                <p className="text-xs font-bold text-[#1b104e]">
                                                    Validación
                                                </p>
                                                <p className="text-[10px] font-medium text-slate-500">
                                                    UPDI Ambo
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 transition-all group-hover:translate-x-0.5 group-hover:bg-emerald-100 group-hover:text-emerald-700">
                                            <ChevronRight className="h-3.5 w-3.5 stroke-[2.5]" />
                                        </div>
                                    </Link>

                                    <Link
                                        href={signatureUrl}
                                        className="group flex items-center justify-between gap-2 rounded-2xl border border-violet-200/75 bg-white/92 p-3 shadow-[0_8px_24px_-12px_rgba(76,29,149,0.16)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-fuchsia-300 hover:bg-white hover:shadow-lg"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fuchsia-100 text-fuchsia-700 transition-colors duration-200 group-hover:bg-fuchsia-600 group-hover:text-white">
                                                <PenLine className="h-4 w-4" />
                                            </div>
                                            <div className="text-left">
                                                <p className="text-xs font-bold text-[#1b104e]">
                                                    Firma
                                                </p>
                                                <p className="text-[10px] font-medium text-slate-500">
                                                    Digital PDF
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-fuchsia-50 text-fuchsia-400 transition-all group-hover:translate-x-0.5 group-hover:bg-fuchsia-100 group-hover:text-fuchsia-700">
                                            <ChevronRight className="h-3.5 w-3.5 stroke-[2.5]" />
                                        </div>
                                    </Link>
                                </div>
                            </div>

                            {/* Columna Derecha: Tarjeta de Auditoría, Telemetría Router y Mesa de Ayuda */}
                            <div className="w-full space-y-4 lg:col-span-5">
                                {/* C. Panel de Auditoría de Red y Conectividad */}
                                <div className="overflow-hidden rounded-2xl border border-violet-200/80 bg-white/95 shadow-[0_18px_42px_-16px_rgba(59,23,130,0.18)] backdrop-blur-md">
                                    {/* Encabezado con degradado signature del login */}
                                    <div className="relative overflow-hidden bg-gradient-to-r from-[#8b1696] via-[#5f1cc2] to-[#2c1598] px-4 py-3.5 text-white sm:px-5">
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-cyan-300/20 blur-xl"
                                        />
                                        <div className="relative flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-amber-300 backdrop-blur-sm">
                                                    <Globe className="h-4.5 w-4.5 stroke-[2]" />
                                                </div>
                                                <div>
                                                    <h2 className="text-xs font-bold tracking-tight text-white sm:text-sm">
                                                        Auditoría de Red y
                                                        Conectividad
                                                    </h2>
                                                    <p className="text-[10px] font-medium text-white/75 sm:text-xs">
                                                        UGEL Ambo · Región
                                                        Huánuco
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#08BE80] px-3 py-1 text-[10px] font-extrabold tracking-wide text-white shadow-sm shadow-emerald-950/20 sm:text-[11px]">
                                                <Check className="h-3 w-3 stroke-[3]" />
                                                VERIFICADO
                                            </span>
                                        </div>
                                    </div>

                                    {/* Indicador de cumplimiento */}
                                    <div className="border-b border-violet-100/80 bg-[#faf8fe] px-4 py-2.5 sm:px-5">
                                        <div className="mb-1.5 flex items-center justify-between text-[11px]">
                                            <span className="font-semibold text-slate-600">
                                                Estándar de conformidad mensual
                                            </span>
                                            <span className="font-bold text-violet-700">
                                                4 / 4 criterios
                                            </span>
                                        </div>
                                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-violet-100">
                                            <div className="h-full w-full rounded-full bg-gradient-to-r from-[#ed168a] via-[#7c2ae8] to-[#08BE80]" />
                                        </div>
                                    </div>

                                    {/* Filas de verificación */}
                                    <div className="space-y-2 p-3.5 sm:p-4">
                                        {AUDIT_CHECKS.map((item) => {
                                            const Icon = item.icon;

                                            return (
                                                <div
                                                    key={item.label}
                                                    className="flex items-center gap-3 rounded-xl border border-violet-100/80 bg-[#fbfaff] p-2.5 transition-colors hover:border-violet-200 hover:bg-violet-50/50"
                                                >
                                                    <div
                                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${item.iconBox}`}
                                                    >
                                                        <Icon
                                                            className={`h-4 w-4 ${item.fillIcon ? 'fill-amber-400 text-amber-500' : ''}`}
                                                        />
                                                    </div>
                                                    <span className="flex-1 text-xs font-semibold text-slate-700">
                                                        {item.label}
                                                    </span>
                                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#08BE80]" />
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* D. Panel de Estado del Router Institucional */}
                                <div className="relative overflow-hidden rounded-2xl border border-violet-400/25 bg-gradient-to-r from-[#341273] via-[#2b147d] to-[#1b0f56] p-3.5 text-white shadow-[0_14px_32px_-12px_rgba(36,17,163,0.45)] sm:p-4">
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute -right-8 -bottom-8 h-28 w-28 rounded-full bg-fuchsia-500/20 blur-2xl"
                                    />
                                    <div className="relative flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-cyan-300 backdrop-blur-sm">
                                                <Wifi className="h-5 w-5 animate-pulse" />
                                                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#2b147d] bg-[#08BE80]" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-white sm:text-sm">
                                                        Router Institucional
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                                                        <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                                                        En línea
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-[10px] font-medium text-white/70 sm:text-[11px]">
                                                    Fibra Óptica · Ancho de
                                                    Banda Garantizado
                                                </p>
                                            </div>
                                        </div>

                                        <div className="shrink-0 text-right">
                                            <span className="inline-block rounded-lg border border-amber-300/35 bg-amber-400/15 px-3 py-1 font-mono text-xs font-black tracking-tight text-amber-300 sm:text-sm">
                                                100 Mbps
                                            </span>
                                            <p className="mt-0.5 text-[9px] font-bold tracking-wider text-white/55 uppercase">
                                                Simétrico
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* E. Barra de Soporte Técnico */}
                                <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-300/75 bg-gradient-to-r from-amber-50/95 via-[#fffdf6] to-amber-50/80 px-4 py-2.5 text-xs shadow-xs transition-all hover:border-amber-400 hover:shadow-sm">
                                    <a
                                        href="tel:925523419"
                                        className="flex items-center gap-2.5 font-bold text-slate-800 transition-colors hover:text-amber-800"
                                    >
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400/25 text-amber-700">
                                            <Phone className="h-3.5 w-3.5" />
                                        </span>
                                        <span>
                                            Mesa de Ayuda UPDI:{' '}
                                            <strong className="text-[#1b104e]">
                                                925 523 419
                                            </strong>
                                        </span>
                                    </a>
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 sm:text-xs">
                                        <Clock className="h-3 w-3" />
                                        Lun - Vie
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* F. Flujo Institucional en 3 Pasos (estética limpia idéntica al panel) */}
                        <section
                            id="proceso"
                            className="scroll-mt-6 rounded-3xl border border-violet-200/70 bg-white/85 p-5 shadow-[0_12px_36px_-18px_rgba(76,29,149,0.14)] backdrop-blur-md sm:p-6"
                        >
                            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                                <div>
                                    <span className="text-[10px] font-extrabold tracking-[0.16em] text-violet-600 uppercase">
                                        Proceso Digital Simplificado
                                    </span>
                                    <h2 className="mt-1 text-base font-black tracking-tight text-[#1b104e] sm:text-lg">
                                        ¿Cómo emitir tu conformidad mensual?
                                    </h2>
                                </div>
                                <p className="text-xs font-medium text-slate-500">
                                    Trazabilidad completa desde la I.E. hasta la
                                    aprobación UPDI
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                {WORKFLOW_STEPS.map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <div
                                            key={item.step}
                                            className="group relative overflow-hidden rounded-2xl border border-violet-100 bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
                                        >
                                            <div className="mb-3 flex items-center justify-between">
                                                <span
                                                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.badge}`}
                                                >
                                                    <Icon className="h-4.5 w-4.5" />
                                                </span>
                                                <span className="font-mono text-xs font-black tracking-widest text-violet-300">
                                                    PASO {item.step}
                                                </span>
                                            </div>
                                            <h3 className="text-sm font-bold text-[#1b104e]">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                                                {item.description}
                                            </p>
                                            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-violet-50">
                                                <div
                                                    className={`h-full w-2/3 rounded-full bg-gradient-to-r transition-all duration-300 group-hover:w-full ${item.bar}`}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </main>

                    {/* G. Pie de página institucional */}
                    <footer className="mt-4 rounded-2xl border border-violet-200/60 bg-white/75 px-5 py-4 backdrop-blur-md">
                        <div className="flex flex-col gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
                            <div className="flex items-center justify-center gap-3 sm:justify-start">
                                <img
                                    src="/Logo-Circular.png"
                                    alt=""
                                    className="size-9 rounded-full bg-white object-contain p-0.5 ring-1 ring-violet-200"
                                />
                                <div>
                                    <p className="text-xs font-bold text-[#1b104e]">
                                        UGEL Ambo · Unidad de Planeamiento y
                                        Desarrollo Institucional
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Sistema Oficial de Conformidad de
                                        Internet
                                    </p>
                                </div>
                            </div>
                            <div className="text-xs leading-relaxed text-slate-500 sm:text-right">
                                <p className="font-medium text-slate-600">
                                    Provincia de Ambo · Región Huánuco
                                </p>
                                <p>
                                    © {new Date().getFullYear()} · Jordan
                                    Brandon Ayala Romero
                                </p>
                            </div>
                        </div>
                    </footer>
                </div>
            </div>
        </>
    );
}
