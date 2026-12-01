import { Head, useForm, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Save,
    Upload,
    X,
    CheckCircle,
    AlertCircle,
    Calendar,
    Building2,
    FileText,
    Camera,
    ChevronRight,
    Trash2,
    School,
    Loader2,
    ClipboardPaste,
    ChevronLeft,
    ChevronRight as ChevronRightIcon,
    Clock,
    CalendarDays,
    Info,
    Sparkles,
    Shield,
    Image as ImageIcon,
    Award,
    Users,
    Wifi,
    ExternalLink,
    WifiOff, // ✅ Solo WifiOff para Sin Servicio
    Eye,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState, useEffect, useRef } from 'react';
import { MissingSignatureAlert } from '@/components/missing-signature-alert';
import { PdfViewerModal } from '@/components/pdf-viewer-modal';
import type { FormattedPeriod } from '@/components/period-countdown-card';
import { PeriodCountdownCard } from '@/components/period-countdown-card';
import { dashboard } from '@/routes';

interface Institution {
    id: number;
    name: string;
    modular_code: string;
    level: string;
}

interface ReportPeriod extends FormattedPeriod {
    is_active?: boolean;
}

interface CreateReportProps {
    month: number;
    year: number;
    myInstitutions: Institution[];
    reportedMonths: Record<number, number[]>;
    months: Record<number, string>;
    currentYear: number;
    reportPeriod?: ReportPeriod | null;
    availablePeriods?: ReportPeriod[];
}

export default function Create({
    month,
    year,
    myInstitutions,
    reportedMonths,
    months: monthsList,
    currentYear,
    reportPeriod,
    availablePeriods = [],
}: CreateReportProps) {
    const [selectedMonth, setSelectedMonth] = useState<number>(month);
    const [selectedYear] = useState<number>(year);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const currentMonth = new Date().getMonth() + 1;
    const currentYearDate = new Date().getFullYear();
    const today = new Date();

    const { data, setData, post, processing, errors, reset } = useForm({
        month: month,
        year: year,
        educational_institution_id:
            myInstitutions.length > 0 ? myInstitutions[0].id : null,
        service_state: 'operative', // ✅ Valor por defecto: Operativo
        office_number: '',
        evidences: [] as File[],
    });

    const [previews, setPreviews] = useState<string[]>([]);
    const [dragActive, setDragActive] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [selectedInstitution, setSelectedInstitution] =
        useState<Institution | null>(
            myInstitutions.length > 0 ? myInstitutions[0] : null,
        );
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [isPasteActive, setIsPasteActive] = useState(false);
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

    // ✅ SOLO 2 OPCIONES: OPERATIVO Y SIN SERVICIO
    const serviceOptions = [
        {
            id: 'operative',
            label: 'Operativo',
            description: 'El servicio funciona correctamente',
            icon: Wifi,
            color: 'emerald',
            bgColor: 'bg-emerald-50 dark:bg-emerald-500/10',
            borderColor: 'border-emerald-200 dark:border-emerald-500/20',
            textColor: 'text-emerald-700 dark:text-emerald-300',
            iconColor: 'text-emerald-600 dark:text-emerald-400',
        },
        {
            id: 'no_service',
            label: 'Sin Servicio',
            description: 'El servicio no está disponible',
            icon: WifiOff,
            color: 'rose',
            bgColor: 'bg-rose-50 dark:bg-rose-500/10',
            borderColor: 'border-rose-200 dark:border-rose-500/20',
            textColor: 'text-rose-700 dark:text-rose-300',
            iconColor: 'text-rose-600 dark:text-rose-400',
        },
    ];

    // ✅ ABRIR TEST DE VELOCIDAD EN NUEVA PESTAÑA (COMENTADO)
    /*
    const openSpeedTest = () => {
        window.open('https://infistel.pe/test-velocidad', '_blank');
    };
    */

    // ✅ PREVISUALIZAR PDF ANTES DE GUARDAR
    const handlePreviewPdf = () => {
        if (!data.educational_institution_id) {
            setErrorMessage(
                'Por favor selecciona una institución para previsualizar el oficio.',
            );

            return;
        }

        const params = new URLSearchParams({
            educational_institution_id: String(data.educational_institution_id),
            month: String(data.month || selectedMonth),
            year: String(data.year || selectedYear),
            service_state: data.service_state,
            office_number: data.office_number || '001',
        });

        const activeMonth = data.month || selectedMonth;
        const activeYear = data.year || selectedYear;

        setPreviewPdfModal({
            isOpen: true,
            url: `/reportes/preview-pdf?${params.toString()}`,
            title: `Borrador del Oficio N° ${data.office_number || '001'}`,
            subtitle: `${selectedInstitution?.name || 'Institución'} • Mes: ${monthsList[activeMonth] || activeMonth} ${activeYear}`,
        });
    };

    useEffect(() => {
        if (availablePeriods && availablePeriods.length > 0) {
            const firstPeriod = availablePeriods[0];
            setSelectedMonth(firstPeriod.month);
            setData('month', firstPeriod.month);
            setData('year', firstPeriod.year);
        } else if (reportPeriod && reportPeriod.is_active) {
            setSelectedMonth(reportPeriod.month);
            setData('month', reportPeriod.month);
            setData('year', reportPeriod.year);
        }
    }, [availablePeriods, reportPeriod]);

    // ✅ FUNCIÓN PARA PROCESAR EL PEGADO DE IMÁGENES
    const processPastedImage = (file: File) => {
        if (file.size > 10 * 1024 * 1024) {
            setErrorMessage('La imagen no debe pesar más de 10MB.');

            return false;
        }

        setData('evidences', [...data.evidences, file]);

        const reader = new FileReader();
        reader.onload = (event) => {
            if (event.target?.result) {
                setPreviews([...previews, event.target.result as string]);
            }
        };
        reader.readAsDataURL(file);
        setErrorMessage(null);

        return true;
    };

    // ✅ MANEJADOR GLOBAL DE PEGADO (Ctrl+V)
    const handleGlobalPaste = (e: ClipboardEvent) => {
        const items = e.clipboardData?.items;

        if (!items) {
            return;
        }

        let hasImage = false;

        for (const item of items) {
            if (item.type.startsWith('image/')) {
                const file = item.getAsFile();

                if (file) {
                    processPastedImage(file);
                    hasImage = true;
                    setIsPasteActive(true);
                    setTimeout(() => setIsPasteActive(false), 2000);
                }

                break;
            }
        }

        if (hasImage) {
            e.preventDefault();
        }
    };

    // ✅ REGISTRAR Y DESREGISTRAR EL EVENTO GLOBAL
    useEffect(() => {
        document.addEventListener('paste', handleGlobalPaste);

        return () => {
            document.removeEventListener('paste', handleGlobalPaste);
        };
    }, [data.evidences, previews]);

    const isPeriodValid = (period: ReportPeriod) => {
        if (!period || !period.is_active) {
            return false;
        }

        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const todayStr = `${year}-${month}-${day}`;

        const startDate = (period.start_date || '').split('T')[0];
        const endDate = (period.end_date || '').split('T')[0];

        return todayStr >= startDate && todayStr <= endDate;
    };

    const isSelectedMonthInPeriod = (monthNum: number, yearNum: number) => {
        if (availablePeriods && availablePeriods.length > 0) {
            return availablePeriods.some(
                (p) =>
                    p.month === monthNum &&
                    p.year === yearNum &&
                    isPeriodValid(p),
            );
        }

        if (reportPeriod && isPeriodValid(reportPeriod)) {
            return (
                reportPeriod.month === monthNum && reportPeriod.year === yearNum
            );
        }

        return false;
    };

    const isFutureMonth = (month: number, year: number) => {
        if (year > currentYearDate) {
            return true;
        }

        if (year === currentYearDate && month > currentMonth) {
            return true;
        }

        return false;
    };

    const isMonthReported = (
        institutionId: number | null,
        month: number,
        year: number,
    ) => {
        if (!institutionId) {
            return false;
        }

        if (year !== currentYearDate) {
            return false;
        }

        const reported = reportedMonths[institutionId] || [];

        return reported.includes(month);
    };

    const getAvailableMonths = (institutionId: number | null) => {
        if (!institutionId) {
            return [];
        }

        const reported = reportedMonths[institutionId] || [];
        let available: number[] = [];

        if (availablePeriods && availablePeriods.length > 0) {
            available = availablePeriods
                .filter((p) => isPeriodValid(p))
                .map((p) => p.month)
                .filter((month) => {
                    const isReported = reported.includes(month);
                    const isFuture = isFutureMonth(month, currentYearDate);

                    return !isReported && !isFuture;
                });
        } else if (reportPeriod && isPeriodValid(reportPeriod)) {
            const periodMonth = reportPeriod.month;
            const isReported = reported.includes(periodMonth);
            const isFuture = isFutureMonth(periodMonth, reportPeriod.year);

            if (!isReported && !isFuture) {
                available = [periodMonth];
            }
        } else {
            available = [];
        }

        return available.map((m) => String(m));
    };

    const goToPreviousMonth = () => {
        const available = getAvailableMonths(
            data.educational_institution_id,
        ).map(Number);

        if (available.length === 0) {
            return;
        }

        const currentIndex = available.indexOf(selectedMonth);

        if (currentIndex > 0) {
            const newMonth = available[currentIndex - 1];
            setSelectedMonth(newMonth);
            setData('month', newMonth);
        }
    };

    const goToNextMonth = () => {
        const available = getAvailableMonths(
            data.educational_institution_id,
        ).map(Number);

        if (available.length === 0) {
            return;
        }

        const currentIndex = available.indexOf(selectedMonth);

        if (currentIndex < available.length - 1) {
            const newMonth = available[currentIndex + 1];
            setSelectedMonth(newMonth);
            setData('month', newMonth);
        }
    };

    const isCurrentPeriodValid = () => {
        if (!reportPeriod) {
            return true;
        }

        if (!reportPeriod.is_active) {
            return true;
        }

        return isPeriodValid(reportPeriod);
    };

    useEffect(() => {
        const institutionId = data.educational_institution_id;

        if (institutionId) {
            const available = getAvailableMonths(institutionId);

            if (
                available.length > 0 &&
                !available.includes(String(selectedMonth))
            ) {
                setSelectedMonth(parseInt(available[0]));
                setData('month', parseInt(available[0]));
            } else if (available.length === 0) {
                setSelectedMonth(0);
                setData('month', 0);
            }
        }
    }, [data.educational_institution_id, selectedYear]);

    useEffect(() => {
        const institution = myInstitutions.find(
            (inst) => inst.id === data.educational_institution_id,
        );
        setSelectedInstitution(institution || null);
    }, [data.educational_institution_id, myInstitutions]);

    useEffect(() => {
        return () => previews.forEach((url) => URL.revokeObjectURL(url));
    }, [previews]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const filesArray = Array.from(e.target.files);
            setData('evidences', [...data.evidences, ...filesArray]);
            const newPreviews = filesArray.map((file) =>
                URL.createObjectURL(file),
            );
            setPreviews([...previews, ...newPreviews]);
        }
    };

    const removeFile = (index: number) => {
        const newEvidences = data.evidences.filter((_, i) => i !== index);
        const newPreviews = previews.filter((_, i) => i !== index);
        setData('evidences', newEvidences);
        setPreviews(newPreviews);
        URL.revokeObjectURL(previews[index]);
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const filesArray = Array.from(e.dataTransfer.files);
            setData('evidences', [...data.evidences, ...filesArray]);
            const newPreviews = filesArray.map((file) =>
                URL.createObjectURL(file),
            );
            setPreviews([...previews, ...newPreviews]);
        }
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();

        if (!data.month || data.month === 0) {
            setErrorMessage('Debes seleccionar un mes.');

            return;
        }

        if (!isSelectedMonthInPeriod(data.month, data.year)) {
            setErrorMessage(
                'Este mes no está dentro del período de envío configurado.',
            );

            return;
        }

        if (isFutureMonth(selectedMonth, selectedYear)) {
            setErrorMessage('No puedes generar reportes para meses futuros.');

            return;
        }

        setData('month', selectedMonth);
        setData('year', selectedYear);

        if (data.evidences.length === 0) {
            post('/reportes', {
                onSuccess: () => {
                    setShowSuccess(true);
                    setTimeout(() => setShowSuccess(false), 3000);
                },
            });

            return;
        }

        setIsUploading(true);
        setUploadProgress(0);

        const interval = setInterval(() => {
            setUploadProgress((prev) => {
                if (prev >= 90) {
                    clearInterval(interval);

                    return 90;
                }

                return prev + 10;
            });
        }, 300);

        post('/reportes', {
            onSuccess: () => {
                clearInterval(interval);
                setUploadProgress(100);
                setTimeout(() => {
                    setIsUploading(false);
                    setUploadProgress(0);
                    setShowSuccess(true);
                    setTimeout(() => setShowSuccess(false), 3000);
                }, 500);
            },
            onError: () => {
                clearInterval(interval);
                setIsUploading(false);
                setUploadProgress(0);
            },
        });
    };

    const getMonthName = (month: number) => {
        return monthsList[month] || '';
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr) {
            return '';
        }

        const date = new Date(dateStr);

        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    const canCreateReport = () => {
        if (!reportPeriod) {
            return true;
        }

        if (!reportPeriod.is_active) {
            return true;
        }

        return isCurrentPeriodValid();
    };

    const availableMonthsList = getAvailableMonths(
        data.educational_institution_id,
    );

    if (myInstitutions.length === 0) {
        return (
            <>
                <Head title="Nuevo Reporte" />
                <div className="p-4 md:p-6" style={{ fontSize: '11px' }}>
                    <div className="mx-auto w-full max-w-5xl">
                        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-[#211d2c]/80 dark:shadow-2xl">
                            <AlertCircle className="mx-auto mb-4 h-16 w-16 text-amber-500" />
                            <h2 className="text-[11px] font-bold text-gray-900 dark:text-white">
                                No tienes instituciones asignadas
                            </h2>
                            <p className="mt-2 text-[11px] text-gray-500 dark:text-neutral-400">
                                Contacta al administrador para que te asigne una
                                institución.
                            </p>
                            <Link
                                href="/reportes"
                                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 px-4 py-2.5 text-[11px] font-medium text-white shadow-lg shadow-violet-500/20 transition-all hover:scale-105 hover:from-violet-600 hover:to-indigo-700 hover:shadow-violet-500/40 active:scale-95"
                            >
                                <ArrowLeft className="h-4 w-4" /> Volver
                            </Link>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title="Nuevo Reporte" />

            <div
                ref={containerRef}
                className="p-4 md:p-6"
                style={{ fontSize: '11px' }}
                onPaste={(e) => {
                    e.preventDefault();
                }}
            >
                <div className="mx-auto w-full max-w-5xl space-y-4">
                    {/* ===== HEADER ===== */}
                    <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6 dark:border-white/10 dark:bg-[#211d2c]/80 dark:shadow-2xl">
                        <div className="relative flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl border border-violet-200 bg-violet-100 p-2 dark:border-violet-500/20 dark:bg-violet-500/20">
                                    <FileText className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                                </div>
                                <div>
                                    <h1 className="text-[11px] font-bold text-gray-900 dark:text-white">
                                        Nuevo Reporte
                                    </h1>
                                    <div className="flex items-center gap-2 text-[11px] text-gray-500 dark:text-neutral-400">
                                        <Calendar className="h-3 w-3" />
                                        <span>
                                            {availablePeriods?.length ||
                                                'Selecciona'}{' '}
                                            mes(es) disponibles
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {/* ✅ BOTÓN TEST DE VELOCIDAD (COMENTADO)
                                <button
                                    onClick={openSpeedTest}
                                    className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white rounded-xl text-[11px] font-medium transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 hover:scale-105 active:scale-95"
                                    title="Realizar test de velocidad"
                                >
                                    <Wifi className="w-4 h-4" />
                                    <span className="hidden sm:inline">Test de Velocidad</span>
                                    <ExternalLink className="w-3 h-3" />
                                </button>
                                */}
                                <button
                                    type="button"
                                    onClick={handlePreviewPdf}
                                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 px-3 py-2 text-[11px] font-medium text-white shadow-md shadow-emerald-500/20 transition-all hover:scale-105 hover:from-teal-600 hover:to-emerald-700 hover:shadow-emerald-500/40 active:scale-95"
                                    title="Previsualizar el oficio en PDF antes de guardar"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>Previsualizar Oficio</span>
                                </button>
                                <Link
                                    href="/reportes"
                                    className="flex items-center gap-1.5 rounded-xl border border-gray-300 bg-gray-100 px-3 py-2 text-[11px] font-medium text-gray-700 transition-all hover:border-gray-400 hover:bg-gray-200 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-white/20 dark:hover:bg-white/10"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" /> Volver
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* ===== ALERTA DE FIRMA DIGITAL FALTANTE ===== */}
                    <MissingSignatureAlert />

                    {/* ===== ALERTA DE PLAZO / CONTADOR DE DÍAS RESTANTES ===== */}
                    {availablePeriods && availablePeriods.length > 0 && (
                        <PeriodCountdownCard
                            periods={availablePeriods}
                            showAction={false}
                        />
                    )}

                    {/* ===== ALERTA DE PEGADO (feedback visual) ===== */}
                    {isPasteActive && (
                        <div className="animate-in rounded-2xl border border-purple-200 bg-purple-50 p-3 duration-200 slide-in-from-top dark:border-purple-800 dark:bg-purple-950/30">
                            <div className="flex items-center gap-2">
                                <ClipboardPaste className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                <span className="text-[11px] font-medium text-purple-700 dark:text-purple-300">
                                    ✅ Imagen pegada correctamente
                                </span>
                            </div>
                        </div>
                    )}

                    {/* ===== FORMULARIO ===== */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6 dark:border-white/10 dark:bg-[#211d2c]/80 dark:shadow-2xl">
                        <form onSubmit={submit} className="space-y-4">
                            {/* ===== INSTITUCIÓN ===== */}
                            <div>
                                <label className="mb-1.5 block flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 dark:text-neutral-300">
                                    <School className="h-3.5 w-3.5 text-violet-500" />{' '}
                                    IE <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={
                                        data.educational_institution_id ?? ''
                                    }
                                    onChange={(e) => {
                                        const id = e.target.value
                                            ? parseInt(e.target.value)
                                            : null;
                                        setData(
                                            'educational_institution_id',
                                            id,
                                        );

                                        if (id) {
                                            const available =
                                                getAvailableMonths(id);

                                            if (available.length > 0) {
                                                const newMonth = parseInt(
                                                    available[0],
                                                );
                                                setSelectedMonth(newMonth);
                                                setData('month', newMonth);
                                            } else {
                                                setSelectedMonth(0);
                                                setData('month', 0);
                                            }
                                        }
                                    }}
                                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-3 py-2 text-[11px] text-gray-900 transition-all outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                >
                                    <option value="">Selecciona</option>
                                    {myInstitutions.map((inst) => (
                                        <option key={inst.id} value={inst.id}>
                                            {inst.name}{' '}
                                            {inst.modular_code
                                                ? `(${inst.modular_code})`
                                                : ''}
                                        </option>
                                    ))}
                                </select>
                                {errors.educational_institution_id && (
                                    <p className="mt-1 text-[11px] text-rose-500">
                                        {errors.educational_institution_id}
                                    </p>
                                )}
                            </div>

                            {/* ===== MES ===== */}
                            <div>
                                <label className="mb-1.5 block flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 dark:text-neutral-300">
                                    <Calendar className="h-3.5 w-3.5 text-violet-500" />{' '}
                                    Mes <span className="text-rose-500">*</span>
                                </label>

                                {availableMonthsList.length > 0 ? (
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={goToPreviousMonth}
                                            disabled={
                                                availableMonthsList.indexOf(
                                                    String(selectedMonth),
                                                ) <= 0
                                            }
                                            className="rounded-xl border border-gray-200 bg-gray-100 p-2 transition-all hover:bg-gray-200 disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>
                                        <select
                                            value={selectedMonth}
                                            onChange={(e) => {
                                                const month = parseInt(
                                                    e.target.value,
                                                );
                                                setSelectedMonth(month);
                                                setData('month', month);
                                            }}
                                            className="flex-1 rounded-xl border-2 border-gray-200 bg-white px-3 py-2 text-center text-[11px] font-medium text-gray-900 transition-all outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                        >
                                            {availableMonthsList.map(
                                                (monthKey) => {
                                                    const monthNum =
                                                        parseInt(monthKey);
                                                    const isReported =
                                                        isMonthReported(
                                                            data.educational_institution_id,
                                                            monthNum,
                                                            selectedYear,
                                                        );

                                                    return (
                                                        <option
                                                            key={monthKey}
                                                            value={monthKey}
                                                        >
                                                            {getMonthName(
                                                                monthNum,
                                                            )}{' '}
                                                            {selectedYear}
                                                            {isReported
                                                                ? ' ✅'
                                                                : ''}
                                                        </option>
                                                    );
                                                },
                                            )}
                                        </select>
                                        <button
                                            type="button"
                                            onClick={goToNextMonth}
                                            disabled={
                                                availableMonthsList.indexOf(
                                                    String(selectedMonth),
                                                ) >=
                                                availableMonthsList.length - 1
                                            }
                                            className="rounded-xl border border-gray-200 bg-gray-100 p-2 transition-all hover:bg-gray-200 disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                                        >
                                            <ChevronRightIcon className="h-4 w-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-[11px] text-amber-700 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                                        ⚠️ No hay meses disponibles
                                    </div>
                                )}
                            </div>

                            {/* ===== ESTADO DEL SERVICIO - 2 OPCIONES ===== */}
                            <div>
                                <label className="mb-2 block flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 dark:text-neutral-300">
                                    <Shield className="h-3.5 w-3.5 text-violet-500" />
                                    Estado del Servicio{' '}
                                    <span className="text-rose-500">*</span>
                                </label>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {serviceOptions.map((option) => {
                                        const Icon = option.icon;
                                        const isSelected =
                                            data.service_state === option.id;

                                        return (
                                            <button
                                                key={option.id}
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'service_state',
                                                        option.id,
                                                    )
                                                }
                                                className={`relative rounded-xl border-2 p-4 text-left transition-all ${
                                                    isSelected
                                                        ? `${option.bgColor} ${option.borderColor} ring-2 ring-offset-2 ring-${option.color}-500/50`
                                                        : 'border-gray-200 bg-white hover:border-gray-300 dark:border-white/10 dark:bg-slate-900 dark:hover:border-white/20'
                                                }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div
                                                        className={`rounded-lg p-2 ${isSelected ? option.bgColor : 'bg-gray-100 dark:bg-white/5'}`}
                                                    >
                                                        <Icon
                                                            className={`h-5 w-5 ${isSelected ? option.iconColor : 'text-gray-400 dark:text-neutral-500'}`}
                                                        />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p
                                                            className={`text-[11px] font-semibold ${isSelected ? option.textColor : 'text-gray-700 dark:text-neutral-300'}`}
                                                        >
                                                            {option.label}
                                                        </p>
                                                        <p className="text-[10px] text-gray-500 dark:text-neutral-400">
                                                            {option.description}
                                                        </p>
                                                    </div>
                                                    {isSelected && (
                                                        <div className="flex-shrink-0">
                                                            <CheckCircle
                                                                className={`h-4 w-4 ${option.iconColor}`}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                                {errors.service_state && (
                                    <p className="mt-1 text-[11px] text-rose-500">
                                        {errors.service_state}
                                    </p>
                                )}
                            </div>

                            {/* ===== N° OFICIO ===== */}
                            <div>
                                <label
                                    htmlFor="office_number"
                                    className="mb-1 block flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 dark:text-neutral-300"
                                >
                                    <FileText className="h-3.5 w-3.5 text-violet-500" />{' '}
                                    N° Oficio{' '}
                                    <span className="font-normal text-gray-400">
                                        (Obligatorio, solo números)
                                    </span>
                                </label>
                                <input
                                    id="office_number"
                                    name="office_number"
                                    type="text"
                                    required
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    value={data.office_number}
                                    onChange={(e) => {
                                        const numericValue =
                                            e.target.value.replace(/\D/g, '');
                                        setData('office_number', numericValue);
                                    }}
                                    placeholder="Ej. 039"
                                    maxLength={10}
                                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-3 py-2 text-[11px] text-gray-900 transition-all outline-none placeholder:text-gray-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:placeholder:text-neutral-500"
                                />
                                {errors.office_number && (
                                    <p className="mt-1 text-[11px] text-rose-500">
                                        {errors.office_number}
                                    </p>
                                )}
                            </div>

                            {/* ===== APARTADO DE EVIDENCIAS (DESHABILITADO TEMPORALMENTE) =====
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 dark:text-neutral-300">
                                        <ImageIcon className="w-3.5 h-3.5 text-violet-500" /> 
                                        Evidencias 
                                        <span className="text-gray-400 dark:text-neutral-500 font-normal">(10 max)</span>
                                    </label>
                                    <span className="text-[10px] text-purple-600 dark:text-purple-400 flex items-center gap-1">
                                        <ClipboardPaste className="w-3 h-3" />
                                        Ctrl+V para pegar
                                    </span>
                                </div>

                                <div
                                    className={`relative rounded-xl border-2 border-dashed transition-all min-h-[100px] ${
                                        dragActive ? 'border-violet-500 bg-violet-50/30 dark:bg-violet-500/10' : 
                                        previews.length > 0 ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/20 dark:bg-emerald-500/5' : 
                                        'border-gray-300 dark:border-white/10 hover:border-violet-400 dark:hover:border-violet-500/40 hover:bg-violet-50/10 dark:hover:bg-violet-500/5'
                                    }`}
                                    onDragEnter={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDragOver={handleDrag}
                                    onDrop={handleDrop}
                                >
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        disabled={processing}
                                        ref={fileInputRef}
                                    />
                                    <div className="p-4 text-center">
                                        <div className="flex flex-col items-center gap-1.5">
                                            {previews.length > 0 ? (
                                                <>
                                                    <Camera className="w-6 h-6 text-emerald-500" />
                                                    <p className="text-[11px] font-medium text-gray-700 dark:text-neutral-300">
                                                        {previews.length} imágenes seleccionadas
                                                    </p>
                                                    <p className="text-[10px] text-gray-400 dark:text-neutral-500">
                                                        Haz clic o arrastra para agregar más
                                                    </p>
                                                </>
                                            ) : (
                                                <>
                                                    <Upload className="w-6 h-6 text-violet-500" />
                                                    <p className="text-[11px] text-gray-500 dark:text-neutral-400">
                                                        Arrastra o haz clic para subir
                                                    </p>
                                                    <p className="text-[10px] text-purple-500 dark:text-purple-400">
                                                        💡 También puedes pegar imágenes con Ctrl+V
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {previews.length > 0 && (
                                    <div className="mt-2 grid grid-cols-4 gap-2">
                                        {previews.map((url, index) => (
                                            <div key={index} className="relative group">
                                                <img src={url} className="w-full h-16 object-cover rounded-xl border border-gray-200 dark:border-white/10" />
                                                <button
                                                    type="button"
                                                    onClick={() => removeFile(index)}
                                                    className="absolute -top-1 -right-1 bg-rose-500 text-white rounded-full p-0.5 hover:bg-rose-600 transition-all shadow-lg"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            isUploading && (
                                <div className="p-3 bg-violet-50 dark:bg-violet-950/30 rounded-xl border border-violet-200 dark:border-violet-800">
                                    <div className="flex items-center justify-between text-[11px]">
                                        <span className="text-violet-600 dark:text-violet-400">Subiendo... {uploadProgress}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-gray-200 dark:bg-white/5 rounded-full mt-1 overflow-hidden">
                                        <div className="bg-gradient-to-r from-violet-500 to-indigo-600 h-full rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                                    </div>
                                </div>
                            )
                            ===== FIN APARTADO DE EVIDENCIAS ===== */}

                            {/* ===== BOTONES ===== */}
                            <div className="flex flex-wrap gap-2 border-t border-gray-200 pt-3 dark:border-white/10">
                                {/* ✅ BOTÓN TEST DE VELOCIDAD EN EL FORMULARIO (COMENTADO)
                                <button
                                    type="button"
                                    onClick={openSpeedTest}
                                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white rounded-xl text-[11px] font-medium transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 hover:scale-105 active:scale-95"
                                >
                                    <Wifi className="w-4 h-4" />
                                    Test de Velocidad
                                    <ExternalLink className="w-3 h-3" />
                                </button>
                                */}

                                <button
                                    type="button"
                                    onClick={handlePreviewPdf}
                                    className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 px-4 py-2.5 text-[11px] font-medium text-white shadow-md shadow-emerald-500/20 transition-all hover:scale-105 hover:from-teal-600 hover:to-emerald-700 hover:shadow-emerald-500/40 active:scale-95"
                                >
                                    <Eye className="h-4 w-4" />
                                    Previsualizar Oficio
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        processing ||
                                        isUploading ||
                                        selectedMonth === 0 ||
                                        availableMonthsList.length === 0
                                    }
                                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 px-4 py-2.5 text-[11px] font-medium text-white shadow-lg shadow-violet-500/20 transition-all hover:scale-105 hover:from-violet-600 hover:to-indigo-700 hover:shadow-violet-500/40 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
                                >
                                    {processing || isUploading ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />{' '}
                                            Guardando...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" /> Enviar
                                            Reporte a la Ugel
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        reset();
                                        setPreviews([]);
                                    }}
                                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-[11px] font-medium text-gray-600 transition-all hover:bg-gray-100 dark:border-white/10 dark:text-neutral-400 dark:hover:bg-white/5"
                                >
                                    Limpiar
                                </button>
                            </div>

                            {/* ===== ERRORES ===== */}
                            {errorMessage && (
                                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[11px] dark:border-rose-800 dark:bg-rose-950/30">
                                    <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose-500" />
                                    <p className="text-rose-700 dark:text-rose-400">
                                        {errorMessage}
                                    </p>
                                    <button
                                        onClick={() => setErrorMessage(null)}
                                        className="ml-auto text-rose-500 hover:text-rose-700"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            )}

                            {/* ===== NOTIFICACIÓN DE ÉXITO ===== */}
                            {showSuccess && (
                                <div className="fixed right-4 bottom-4 flex animate-in items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 text-[11px] shadow-2xl slide-in-from-right dark:border-white/10 dark:bg-[#211d2c]">
                                    <div className="rounded-xl border border-emerald-200 bg-emerald-100 p-2 dark:border-emerald-500/20 dark:bg-emerald-500/20">
                                        <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">
                                            ¡Reporte guardado!
                                        </p>
                                        <p className="text-gray-500 dark:text-neutral-400">
                                            El reporte ha sido creado
                                            exitosamente.
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setShowSuccess(false)}
                                        className="text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-white"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            </div>

            {/* ===== MODAL DE PREVISUALIZACIÓN DE PDF ===== */}
            <PdfViewerModal
                isOpen={previewPdfModal.isOpen}
                onClose={() =>
                    setPreviewPdfModal((prev) => ({ ...prev, isOpen: false }))
                }
                pdfUrl={previewPdfModal.url}
                title={previewPdfModal.title}
                subtitle={previewPdfModal.subtitle}
                downloadFileName="Borrador_Oficio_Conformidad.pdf"
            />
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Nuevo Reporte', href: '#' },
    ],
};
