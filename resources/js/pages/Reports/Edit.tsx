// Edit.tsx - Versión definitiva con 2 opciones

import { Head, useForm, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Save,
    AlertCircle,
    Trash2,
    Upload,
    X,
    CheckCircle,
    Loader2,
    FileText,
    Calendar,
    Building2,
    Shield,
    Image as ImageIcon,
    Pencil,
    History,
    Wifi,
    ExternalLink,
    ClipboardPaste,
    ChevronLeft,
    ChevronRight as ChevronRightIcon,
    School,
    Camera,
    Signal,
    WifiOff,
    Eye,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState, useEffect, useRef } from 'react';
import { PdfViewerModal } from '@/components/pdf-viewer-modal';
import ReportHistory from '@/components/ReportHistory';
import { dashboard } from '@/routes';

// ✅ DEFINIR EL TIPO PARA EL ESTADO DEL SERVICIO
type ServiceState = 'operative' | 'intermittent';

interface Evidence {
    id: number;
    file_path: string;
}

interface HistoryItem {
    id: number;
    action: string;
    action_label: string;
    action_color: string;
    changes: Record<string, { old: any; new: any }> | null;
    comment: string | null;
    user: {
        name: string;
    };
    created_at: string;
}

interface EditReportProps {
    report: {
        id: number;
        educational_institution_id?: number;
        institution_id?: number;
        service_state: ServiceState | 'no_service';
        office_number: string;
        notes: string | null;
        admin_comments: string | null;
        evidences: Evidence[];
        status: string;
        history?: HistoryItem[];
        institution?: {
            id: number;
            name: string;
            modular_code: string;
        };
        month?: number;
        year?: number;
    };
    flash?: {
        success?: string;
        error?: string;
    };
    months?: Record<number, string>;
}

// ✅ TIPO PARA LAS OPCIONES DEL SERVICIO
interface ServiceOption {
    id: ServiceState;
    label: string;
    description: string;
    icon: any;
    bgColor: string;
    borderColor: string;
    textColor: string;
    iconColor: string;
    selectedRing: string;
}

export default function Edit({ report, flash, months = {} }: EditReportProps) {
    const { data, setData, post, processing } = useForm({
        _method: 'PUT',
        service_state:
            report.service_state === 'no_service'
                ? 'operative'
                : report.service_state || 'operative',
        office_number: report.office_number || '',
        notes: report.notes || '',
        evidences: [] as File[],
    });

    const [previews, setPreviews] = useState<string[]>([]);
    const [errorMessage, setErrorMessage] = useState<string | null>(
        flash?.error || null,
    );
    const [successMessage, setSuccessMessage] = useState<string | null>(
        flash?.success || null,
    );
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [isPasteActive, setIsPasteActive] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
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
    const fileInputRef = useRef<HTMLInputElement>(null);

    const monthsList = months || {
        1: 'Enero',
        2: 'Febrero',
        3: 'Marzo',
        4: 'Abril',
        5: 'Mayo',
        6: 'Junio',
        7: 'Julio',
        8: 'Agosto',
        9: 'Septiembre',
        10: 'Octubre',
        11: 'Noviembre',
        12: 'Diciembre',
    };

    // ✅ SOLO 2 OPCIONES: OPERATIVO E INTERMITENTE (tipadas correctamente)
    const serviceOptions: ServiceOption[] = [
        {
            id: 'operative',
            label: 'Operativo',
            description: 'El servicio funciona correctamente',
            icon: Wifi,
            bgColor: 'bg-emerald-50 dark:bg-emerald-500/10',
            borderColor: 'border-emerald-200 dark:border-emerald-500/20',
            textColor: 'text-emerald-700 dark:text-emerald-300',
            iconColor: 'text-emerald-600 dark:text-emerald-400',
            selectedRing: 'ring-emerald-500/50',
        },
        {
            id: 'intermittent',
            label: 'Intermitente',
            description: 'El servicio presenta fallas ocasionales',
            icon: Signal,
            bgColor: 'bg-amber-50 dark:bg-amber-500/10',
            borderColor: 'border-amber-200 dark:border-amber-500/20',
            textColor: 'text-amber-700 dark:text-amber-300',
            iconColor: 'text-amber-600 dark:text-amber-400',
            selectedRing: 'ring-amber-500/50',
        },
    ];

    // ✅ FUNCIÓN PARA CAMBIAR EL ESTADO DEL SERVICIO (CORREGIDA)
    const handleServiceStateChange = (state: ServiceState) => {
        setData('service_state', state);
    };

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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const filesArray = Array.from(e.target.files);
            setData('evidences', [...data.evidences, ...filesArray]);
            const newPreviews = filesArray.map((file) =>
                URL.createObjectURL(file),
            );
            setPreviews([...previews, ...newPreviews]);
        }
    };

    const deleteEvidence = (evidenceId: number) => {
        if (!confirm('¿Eliminar esta evidencia?')) {
            return;
        }

        router.delete(`/evidencias/${evidenceId}`, {
            onSuccess: (page) => {
                const flashData = page.props.flash as
                    { success?: string; error?: string } | undefined;

                if (flashData?.success) {
                    setSuccessMessage(flashData.success);
                    setTimeout(() => setSuccessMessage(null), 5000);
                }

                router.reload();
            },
            onError: (errors) => {
                const errorMessages = Object.values(errors).join(', ');
                setErrorMessage(errorMessages);
                setTimeout(() => setErrorMessage(null), 5000);
            },
        });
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

    const removeFile = (index: number) => {
        const newEvidences = data.evidences.filter((_, i) => i !== index);
        const newPreviews = previews.filter((_, i) => i !== index);
        setData('evidences', newEvidences);
        setPreviews(newPreviews);
        URL.revokeObjectURL(previews[index]);
    };

    // ✅ ABRIR TEST DE VELOCIDAD EN NUEVA PESTAÑA (COMENTADO)
    /*
    const openSpeedTest = () => {
        window.open('https://infistel.pe/test-velocidad', '_blank');
    };
    */

    // ✅ PREVISUALIZAR PDF ANTES DE GUARDAR
    const handlePreviewPdf = () => {
        const instId =
            report.educational_institution_id ||
            report.institution?.id ||
            report.institution_id ||
            '';
        const params = new URLSearchParams({
            report_id: String(report.id),
            educational_institution_id: String(instId),
            month: String(report.month || ''),
            year: String(report.year || ''),
            service_state: data.service_state,
            office_number: data.office_number || '001',
        });

        const reportMonth = report.month ?? 1;
        const monthLabel = monthsList[reportMonth] || String(reportMonth);

        setPreviewPdfModal({
            isOpen: true,
            url: `/reportes/preview-pdf?${params.toString()}`,
            title: `Borrador del Oficio N° ${data.office_number || '001'}`,
            subtitle: `${report.institution?.name || 'Institución'} • ${monthLabel} ${report.year ?? ''}`,
        });
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();

        /*
        if (data.evidences.length === 0 && report.evidences.length === 0) {
            setErrorMessage('Debes agregar al menos una evidencia.');
            return;
        }
        */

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

        post(`/reportes/${report.id}`, {
            onSuccess: (page) => {
                clearInterval(interval);
                setUploadProgress(100);
                setTimeout(() => {
                    setIsUploading(false);
                    setUploadProgress(0);
                    const flashData = page.props.flash as
                        { success?: string; error?: string } | undefined;

                    if (flashData?.success) {
                        setSuccessMessage(flashData.success);
                        setShowSuccess(true);
                    } else {
                        setSuccessMessage('✅ Reporte actualizado');
                        setShowSuccess(true);
                    }

                    setTimeout(() => {
                        setSuccessMessage(null);
                        setShowSuccess(false);
                    }, 5000);
                }, 500);
            },
            onError: (errors) => {
                clearInterval(interval);
                setIsUploading(false);
                setUploadProgress(0);
                const errorMessages = Object.values(errors).join(', ');
                setErrorMessage(errorMessages);
                setTimeout(() => setErrorMessage(null), 5000);
            },
        });
    };

    const canEdit = report.status === 'pending' || report.status === 'observed';

    const statusColors: Record<string, string> = {
        pending:
            'bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-200 dark:border-violet-500/25',
        observed:
            'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/25',
        approved:
            'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/25',
        rejected:
            'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/25',
    };

    const statusLabels: Record<string, string> = {
        pending: 'Pendiente',
        observed: 'Observado',
        approved: 'Aprobado',
        rejected: 'Rechazado',
    };

    if (!canEdit) {
        return (
            <>
                <Head title="Corregir Reporte" />
                <div className="p-4 md:p-6" style={{ fontSize: '11px' }}>
                    <div className="mx-auto w-full max-w-4xl">
                        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-[#211d2c]/80 dark:shadow-2xl">
                            <AlertCircle className="mx-auto mb-4 h-16 w-16 text-amber-500" />
                            <h2 className="text-[11px] font-bold text-gray-900 dark:text-white">
                                No se puede editar
                            </h2>
                            <p className="mt-2 text-[11px] text-gray-500 dark:text-neutral-400">
                                Este reporte ya está{' '}
                                {statusLabels[report.status]?.toLowerCase()} y
                                no puede ser modificado.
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
            <Head title="Corregir Reporte" />

            <div className="p-4 md:p-6" style={{ fontSize: '11px' }}>
                <div className="mx-auto w-full max-w-4xl space-y-4">
                    {/* ===== HEADER ===== */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6 dark:border-white/10 dark:bg-[#211d2c]/80 dark:shadow-2xl">
                        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl border border-violet-200 bg-violet-100 p-2 dark:border-violet-500/20 dark:bg-violet-500/20">
                                    <Pencil className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                                </div>
                                <div>
                                    <h2 className="text-[11px] font-bold text-gray-900 dark:text-white">
                                        Corregir Reporte
                                    </h2>
                                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500 dark:text-neutral-400">
                                        <span className="flex items-center gap-1">
                                            <Building2 className="h-3.5 w-3.5" />
                                            {report.institution?.name ||
                                                'Sin IE'}
                                        </span>
                                        <span className="h-1 w-1 rounded-full bg-gray-300 dark:bg-neutral-600"></span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3.5 w-3.5" />
                                            {report.month
                                                ? monthsList[report.month]
                                                : ''}{' '}
                                            {report.year}
                                        </span>
                                        <span
                                            className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusColors[report.status]}`}
                                        >
                                            {statusLabels[report.status] ||
                                                report.status}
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
                                    title="Previsualizar cómo quedará el oficio en PDF"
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

                    {/* ===== ALERTA DE PEGADO ===== */}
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

                    {/* ===== MENSAJES ===== */}
                    {successMessage && (
                        <div className="flex animate-in items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-[11px] dark:border-emerald-800 dark:bg-emerald-950/30">
                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                            <p className="text-emerald-700 dark:text-emerald-400">
                                {successMessage}
                            </p>
                            <button
                                onClick={() => setSuccessMessage(null)}
                                className="ml-auto text-emerald-500 hover:text-emerald-700"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}

                    {errorMessage && (
                        <div className="flex animate-in items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-[11px] dark:border-rose-800 dark:bg-rose-950/30">
                            <AlertCircle className="h-4 w-4 text-rose-500" />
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

                    {/* ===== OBSERVACIÓN UPDI ===== */}
                    {report.admin_comments && (
                        <div className="flex gap-3 rounded-2xl border border-l-4 border-amber-200 border-amber-500 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
                            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
                            <div>
                                <p className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                                    Observación:
                                </p>
                                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                                    {report.admin_comments}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* ===== FORMULARIO ===== */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6 dark:border-white/10 dark:bg-[#211d2c]/80 dark:shadow-2xl">
                        <form onSubmit={submit} className="space-y-4">
                            {/* ===== INSTITUCIÓN (solo lectura) ===== */}
                            <div>
                                <label
                                    htmlFor="institution"
                                    className="mb-1.5 block flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 dark:text-neutral-300"
                                >
                                    <School className="h-3.5 w-3.5 text-violet-500" />{' '}
                                    IE
                                </label>
                                <div
                                    id="institution"
                                    className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 px-3 py-2 text-[11px] text-gray-900 dark:border-white/10 dark:bg-[#211d2c] dark:text-white"
                                >
                                    {report.institution?.name || 'Sin IE'}
                                    {report.institution?.modular_code &&
                                        ` (${report.institution.modular_code})`}
                                </div>
                            </div>

                            {/* ===== MES (solo lectura) ===== */}
                            <div>
                                <label
                                    htmlFor="month"
                                    className="mb-1.5 block flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 dark:text-neutral-300"
                                >
                                    <Calendar className="h-3.5 w-3.5 text-violet-500" />{' '}
                                    Mes
                                </label>
                                <div
                                    id="month"
                                    className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 px-3 py-2 text-[11px] font-medium text-gray-900 dark:border-white/10 dark:bg-[#211d2c] dark:text-white"
                                >
                                    {report.month
                                        ? monthsList[report.month]
                                        : ''}{' '}
                                    {report.year}
                                </div>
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
                                                    handleServiceStateChange(
                                                        option.id,
                                                    )
                                                }
                                                className={`relative rounded-xl border-2 p-4 text-left transition-all ${
                                                    isSelected
                                                        ? `${option.bgColor} ${option.borderColor} ring-2 ring-offset-2 ${option.selectedRing}`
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
                            </div>

                            {/* ===== N° OFICIO ===== */}
                            <div>
                                <label
                                    htmlFor="office_number"
                                    className="mb-1.5 block flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 dark:text-neutral-300"
                                >
                                    <FileText className="h-3.5 w-3.5 text-violet-500" />{' '}
                                    N° Oficio{' '}
                                    <span className="font-normal text-gray-400">
                                        (Solo números)
                                    </span>
                                </label>
                                <input
                                    id="office_number"
                                    name="office_number"
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    value={data.office_number || ''}
                                    onChange={(e) => {
                                        const numericValue =
                                            e.target.value.replace(/\D/g, '');
                                        setData('office_number', numericValue);
                                    }}
                                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-3 py-2 text-[11px] text-gray-900 transition-all outline-none placeholder:text-gray-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:placeholder:text-neutral-500"
                                    placeholder="Ej. 039"
                                    maxLength={10}
                                    autoComplete="off"
                                />
                            </div>

                            {/* ===== APARTADO DE EVIDENCIAS (DESHABILITADO TEMPORALMENTE) =====
                            {report.evidences.length > 0 && (
                                <div>
                                    <p className="text-[11px] font-semibold text-gray-500 dark:text-neutral-400 mb-2">
                                        📷 Evidencias actuales ({report.evidences.length})
                                    </p>
                                    <div className="grid grid-cols-4 gap-2">
                                        {report.evidences.map((ev) => (
                                            <div key={ev.id} className="relative group">
                                                <img 
                                                    src={`/storage/${ev.file_path}`} 
                                                    className="h-16 w-full object-cover rounded-xl border border-gray-200 dark:border-white/10" 
                                                    alt={`Evidencia ${ev.id}`} 
                                                />
                                                <button 
                                                    type="button"
                                                    onClick={() => deleteEvidence(ev.id)}
                                                    className="absolute -top-1 -right-1 bg-rose-500 hover:bg-rose-600 text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                                    aria-label="Eliminar evidencia"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label htmlFor="evidences" className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 dark:text-neutral-300">
                                        <ImageIcon className="w-3.5 h-3.5 text-violet-500" /> 
                                        Agregar fotos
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
                                        id="evidences"
                                        name="evidences"
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        disabled={processing}
                                        ref={fileInputRef}
                                        aria-label="Subir evidencias"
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
                                                <img 
                                                    src={url} 
                                                    className="w-full h-16 object-cover rounded-xl border border-gray-200 dark:border-white/10" 
                                                    alt={`Vista previa ${index + 1}`} 
                                                />
                                                <button 
                                                    type="button"
                                                    onClick={() => removeFile(index)}
                                                    className="absolute -top-1 -right-1 bg-rose-500 text-white rounded-full p-0.5 hover:bg-rose-600 transition-all shadow-lg"
                                                    aria-label="Eliminar imagen"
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
                                        <span className="text-violet-600 dark:text-violet-400 flex items-center gap-1">
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Subiendo...
                                        </span>
                                        <span className="font-bold text-violet-600 dark:text-violet-400">{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-gray-200 dark:bg-white/5 rounded-full mt-1 overflow-hidden">
                                        <div 
                                            className="bg-gradient-to-r from-violet-500 to-indigo-600 h-full rounded-full transition-all" 
                                            style={{ width: `${uploadProgress}%` }}
                                            role="progressbar"
                                            aria-valuenow={uploadProgress}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                        />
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
                                    disabled={processing || isUploading}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 px-4 py-2.5 text-[11px] font-medium text-white shadow-lg shadow-violet-500/20 transition-all hover:scale-105 hover:from-violet-600 hover:to-indigo-700 hover:shadow-violet-500/40 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
                                >
                                    {processing || isUploading ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />{' '}
                                            Guardando...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" /> Guardar
                                            Correcciones
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* ===== HISTORIAL ===== */}
                    {report.history && report.history.length > 0 && (
                        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6 dark:border-white/10 dark:bg-[#211d2c]/80 dark:shadow-2xl">
                            <div className="mb-3 flex items-center gap-2">
                                <History className="h-4 w-4 text-gray-500 dark:text-neutral-400" />
                                <h3 className="text-[11px] font-semibold text-gray-700 dark:text-neutral-300">
                                    Historial
                                </h3>
                            </div>
                            <ReportHistory history={report.history} />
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
                                    ¡Reporte actualizado!
                                </p>
                                <p className="text-gray-500 dark:text-neutral-400">
                                    Las correcciones han sido guardadas.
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
                downloadFileName={`Oficio_Corregido_${data.office_number || '001'}.pdf`}
            />
        </>
    );
}

Edit.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Corregir Reporte', href: '#' },
    ],
};
