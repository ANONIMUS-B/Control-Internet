import { Link } from '@inertiajs/react';
import { Wifi } from 'lucide-react';
import { useRef, useSyncExternalStore } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const MOBILE_SCENE_QUERY = '(pointer: coarse), (max-width: 767px)';

function subscribeToMobileScene(callback: () => void): () => void {
    const media = window.matchMedia(MOBILE_SCENE_QUERY);
    media.addEventListener('change', callback);

    return () => media.removeEventListener('change', callback);
}

function isMobileScene(): boolean {
    return window.matchMedia(MOBILE_SCENE_QUERY).matches;
}

function serverScene(): boolean {
    return false;
}

const FIBER_ARCS = [
    {
        d: 'M -40 280 Q 190 150 420 215 T 980 155 T 1490 250',
        color: '#ffffff',
        delay: '0s',
        duration: '7.5s',
    },
    {
        d: 'M 70 640 Q 320 490 610 535 T 1180 420 T 1480 490',
        color: '#fbbf24',
        delay: '-2.4s',
        duration: '9s',
    },
    {
        d: 'M -20 510 Q 250 380 480 430 T 1060 320 T 1460 175',
        color: '#38bdf8',
        delay: '-4.2s',
        duration: '8.5s',
    },
    {
        d: 'M 145 140 Q 430 60 720 130 T 1265 190',
        color: '#34d399',
        delay: '-1.3s',
        duration: '10s',
    },
    {
        d: 'M 95 760 Q 410 660 740 700 T 1345 640',
        color: '#ffffff',
        delay: '-3.6s',
        duration: '11s',
    },
    {
        d: 'M 195 660 Q 245 450 285 265',
        color: '#fbbf24',
        delay: '-1.8s',
        duration: '6.5s',
    },
    {
        d: 'M 1225 655 Q 1190 440 1255 215',
        color: '#38bdf8',
        delay: '-3.1s',
        duration: '6.8s',
    },
];

const CONNECTIVITY_NODES = [
    { x: 145, y: 140, r: 5.5, color: '#34d399', pulse: true },
    { x: 285, y: 265, r: 6.5, color: '#fbbf24', pulse: true },
    { x: 115, y: 455, r: 5, color: '#38bdf8', pulse: false },
    { x: 195, y: 660, r: 6, color: '#ffffff', pulse: true },
    { x: 420, y: 215, r: 4.5, color: '#ffffff', pulse: false },
    { x: 1035, y: 165, r: 5, color: '#34d399', pulse: true },
    { x: 1255, y: 215, r: 6.5, color: '#38bdf8', pulse: true },
    { x: 1320, y: 425, r: 5.5, color: '#fbbf24', pulse: true },
    { x: 1225, y: 655, r: 6, color: '#ffffff', pulse: true },
    { x: 1345, y: 640, r: 4.5, color: '#38bdf8', pulse: false },
];

export default function LoginLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const backgroundRef = useRef<HTMLDivElement>(null);
    const useLightweightScene = useSyncExternalStore(
        subscribeToMobileScene,
        isMobileScene,
        serverScene,
    );

    const moveScene = (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== 'mouse' || !backgroundRef.current) {
            return;
        }

        const bounds = event.currentTarget.getBoundingClientRect();
        backgroundRef.current.style.setProperty(
            '--mouse-x',
            `${((event.clientX - bounds.left) / bounds.width - 0.5) * 26}px`,
        );
        backgroundRef.current.style.setProperty(
            '--mouse-y',
            `${((event.clientY - bounds.top) / bounds.height - 0.5) * 20}px`,
        );
    };

    const resetScene = () => {
        backgroundRef.current?.style.setProperty('--mouse-x', '0px');
        backgroundRef.current?.style.setProperty('--mouse-y', '0px');
    };

    return (
        <main
            onPointerMove={moveScene}
            onPointerLeave={resetScene}
            className="login-scene relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-[linear-gradient(120deg,#ed168a_0%,#a014bc_38%,#4520d6_68%,#2411a3_100%)] px-4 py-6 sm:px-6"
        >
            <style>{`
                @keyframes login-fiber-flow {
                    0% { stroke-dashoffset: 360; }
                    100% { stroke-dashoffset: -360; }
                }
                @keyframes login-node-pulse {
                    0% { transform: scale(1); opacity: 0.72; }
                    100% { transform: scale(3.5); opacity: 0; }
                }
                @keyframes login-wave-breathe {
                    0%, 100% { opacity: 0.16; }
                    50% { opacity: 0.44; }
                }
                .login-layer-back {
                    transform: translate(calc(var(--mouse-x, 0px) * -0.4), calc(var(--mouse-y, 0px) * -0.4));
                    transition: transform 750ms ease-out;
                }
                .login-layer-mid {
                    transform: translate(calc(var(--mouse-x, 0px) * 0.65), calc(var(--mouse-y, 0px) * 0.55));
                    transition: transform 650ms ease-out;
                }
                .login-layer-front {
                    transform: translate(calc(var(--mouse-x, 0px) * 1), calc(var(--mouse-y, 0px) * 0.75));
                    transition: transform 600ms ease-out;
                }
                .login-fiber-stream {
                    stroke-dasharray: 46 314;
                    animation: login-fiber-flow var(--flow-duration, 8s) linear infinite;
                    animation-delay: var(--flow-delay, 0s);
                }
                .login-node-ripple {
                    transform-box: fill-box;
                    transform-origin: center;
                    animation: login-node-pulse 3.6s cubic-bezier(0, 0, 0.2, 1) infinite;
                }
                .login-wifi-wave {
                    animation: login-wave-breathe 4.4s ease-in-out infinite;
                }
                .login-scene:focus-within .login-fiber-stream,
                .login-scene:focus-within .login-node-ripple,
                .login-scene:focus-within .login-wifi-wave {
                    animation-play-state: paused;
                }
                @media (pointer: coarse), (max-width: 767px) {
                    .login-layer-back, .login-layer-mid, .login-layer-front, .login-grid { display: none; }
                    .login-fiber-stream,
                    .login-node-ripple,
                    .login-wifi-wave { animation: none; }
                    .login-layer-mid [filter] { filter: none; }
                    .login-card {
                        -webkit-backdrop-filter: none;
                        backdrop-filter: none;
                        background: rgba(43, 20, 115, 0.86);
                    }
                }
                @media (prefers-reduced-motion: reduce) {
                    .login-layer-back,
                    .login-layer-mid,
                    .login-layer-front { transform: none; transition: none; }
                    .login-fiber-stream,
                    .login-node-ripple,
                    .login-wifi-wave { animation: none; }
                }
            `}</style>

            {/* Fondo Temático: Conectividad Escolar, Red de Fibra Óptica y Valles de Ambo */}
            {!useLightweightScene && (
                <div
                    ref={backgroundRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                    {/* Brillos suaves coherentes con la paleta base */}
                    <div className="login-layer-back absolute inset-0">
                        <div className="absolute -top-24 left-[8%] h-96 w-96 rounded-full bg-[#ff4db8]/25 blur-[110px]" />
                        <div className="absolute right-[6%] bottom-[12%] h-[420px] w-[420px] rounded-full bg-[#38bdf8]/20 blur-[120px]" />
                        <div className="absolute top-[38%] left-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2411a3]/30 blur-[110px]" />
                    </div>

                    {/* Cuadrícula sutil de red e infraestructura */}
                    <div className="login-grid absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_85%)] [background-size:60px_60px]" />

                    {/* Red de Fibra Óptica, Señales Wi-Fi y Nodos Escolares */}
                    <svg
                        viewBox="0 0 1440 900"
                        preserveAspectRatio="xMidYMid slice"
                        className="login-layer-mid absolute inset-0 h-full w-full"
                        fill="none"
                    >
                        <defs>
                            <filter
                                id="connectivity-glow"
                                x="-40%"
                                y="-40%"
                                width="180%"
                                height="180%"
                            >
                                <feGaussianBlur
                                    stdDeviation="3"
                                    result="blur"
                                />
                                <feMerge>
                                    <feMergeNode in="blur" />
                                    <feMergeNode in="SourceGraphic" />
                                </feMerge>
                            </filter>
                        </defs>

                        {/* Ondas Wi-Fi concéntricas — zona superior izquierda */}
                        <g
                            transform="translate(285, 265)"
                            stroke="#ffffff"
                            strokeLinecap="round"
                            fill="none"
                        >
                            <circle
                                r="42"
                                strokeWidth="1.4"
                                className="login-wifi-wave"
                            />
                            <circle
                                r="84"
                                strokeWidth="1.15"
                                strokeDasharray="6 10"
                                className="login-wifi-wave"
                                style={{ animationDelay: '-1.2s' }}
                            />
                            <circle
                                r="132"
                                strokeWidth="1"
                                strokeDasharray="4 14"
                                className="login-wifi-wave"
                                style={{ animationDelay: '-2.4s' }}
                            />
                        </g>

                        {/* Ondas Wi-Fi concéntricas — zona superior derecha */}
                        <g
                            transform="translate(1255, 215)"
                            stroke="#ffffff"
                            strokeLinecap="round"
                            fill="none"
                        >
                            <circle
                                r="38"
                                strokeWidth="1.4"
                                className="login-wifi-wave"
                                style={{ animationDelay: '-0.6s' }}
                            />
                            <circle
                                r="78"
                                strokeWidth="1.15"
                                strokeDasharray="6 10"
                                className="login-wifi-wave"
                                style={{ animationDelay: '-1.8s' }}
                            />
                            <circle
                                r="124"
                                strokeWidth="1"
                                strokeDasharray="4 14"
                                className="login-wifi-wave"
                                style={{ animationDelay: '-3s' }}
                            />
                        </g>

                        {/* Enlaces de fibra óptica con flujo luminoso */}
                        {FIBER_ARCS.map((arc, idx) => (
                            <g key={idx}>
                                <path
                                    d={arc.d}
                                    stroke="rgba(255,255,255,0.16)"
                                    strokeWidth="1.35"
                                />
                                <path
                                    d={arc.d}
                                    stroke={arc.color}
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                    filter="url(#connectivity-glow)"
                                    className="login-fiber-stream"
                                    style={
                                        {
                                            '--flow-delay': arc.delay,
                                            '--flow-duration': arc.duration,
                                        } as CSSProperties
                                    }
                                    opacity="0.88"
                                />
                            </g>
                        ))}

                        {/* Íconos minimalistas de Instituciones Educativas conectadas (izquierda y derecha) */}
                        <g
                            transform="translate(173, 636)"
                            stroke="rgba(255,255,255,0.45)"
                            strokeWidth="1.5"
                            fill="rgba(36,17,163,0.35)"
                        >
                            <rect x="0" y="0" width="44" height="44" rx="12" />
                            <path
                                d="M11 21 L22 13 L33 21 M14 21 V31 H30 V21 M20 31 V25 H24 V31"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </g>

                        <g
                            transform="translate(1203, 631)"
                            stroke="rgba(255,255,255,0.45)"
                            strokeWidth="1.5"
                            fill="rgba(36,17,163,0.35)"
                        >
                            <rect x="0" y="0" width="44" height="44" rx="12" />
                            <path
                                d="M11 21 L22 13 L33 21 M14 21 V31 H30 V21 M20 31 V25 H24 V31"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </g>

                        {/* Ícono de antena / señal Wi-Fi institucional izquierda */}
                        <g
                            transform="translate(265, 245)"
                            stroke="rgba(255,255,255,0.55)"
                            strokeWidth="1.6"
                            fill="rgba(36,17,163,0.35)"
                        >
                            <rect x="0" y="0" width="40" height="40" rx="12" />
                            <path
                                d="M12 18 A11 11 0 0 1 28 18 M15 22 A7 7 0 0 1 25 22"
                                fill="none"
                                strokeLinecap="round"
                            />
                            <circle cx="20" cy="26" r="1.6" fill="#fbbf24" />
                        </g>

                        {/* Ícono de señal Wi-Fi institucional derecha */}
                        <g
                            transform="translate(1235, 195)"
                            stroke="rgba(255,255,255,0.55)"
                            strokeWidth="1.6"
                            fill="rgba(36,17,163,0.35)"
                        >
                            <rect x="0" y="0" width="40" height="40" rx="12" />
                            <path
                                d="M12 18 A11 11 0 0 1 28 18 M15 22 A7 7 0 0 1 25 22"
                                fill="none"
                                strokeLinecap="round"
                            />
                            <circle cx="20" cy="26" r="1.6" fill="#38bdf8" />
                        </g>

                        {/* Nodos luminosos de la red */}
                        {CONNECTIVITY_NODES.map((node, idx) => (
                            <g key={idx}>
                                {node.pulse && (
                                    <circle
                                        cx={node.x}
                                        cy={node.y}
                                        r={node.r + 2}
                                        stroke={node.color}
                                        strokeWidth="1.5"
                                        className="login-node-ripple"
                                        style={{
                                            animationDelay: `${idx * -0.5}s`,
                                        }}
                                    />
                                )}
                                <circle
                                    cx={node.x}
                                    cy={node.y}
                                    r={node.r + 4}
                                    fill={node.color}
                                    opacity="0.22"
                                />
                                <circle
                                    cx={node.x}
                                    cy={node.y}
                                    r={node.r}
                                    fill={node.color}
                                    filter="url(#connectivity-glow)"
                                />
                                <circle
                                    cx={node.x}
                                    cy={node.y}
                                    r={Math.max(1.8, node.r - 3)}
                                    fill="#ffffff"
                                />
                            </g>
                        ))}
                    </svg>

                    {/* Relieve Andino estilizado en la base (valles de Ambo en nuestra gama índigo-violeta) */}
                    <svg
                        viewBox="0 0 1440 300"
                        preserveAspectRatio="none"
                        className="login-layer-front absolute right-[-3%] bottom-[-1%] left-[-3%] h-[32vh] min-h-[180px] w-[106%]"
                        fill="none"
                    >
                        <defs>
                            <linearGradient
                                id="ambo-ridge-far"
                                x1="0%"
                                y1="0%"
                                x2="100%"
                                y2="0%"
                            >
                                <stop
                                    offset="0%"
                                    stopColor="#7a1588"
                                    stopOpacity="0.34"
                                />
                                <stop
                                    offset="50%"
                                    stopColor="#35189e"
                                    stopOpacity="0.42"
                                />
                                <stop
                                    offset="100%"
                                    stopColor="#1b0d75"
                                    stopOpacity="0.48"
                                />
                            </linearGradient>
                            <linearGradient
                                id="ambo-ridge-near"
                                x1="0%"
                                y1="0%"
                                x2="100%"
                                y2="100%"
                            >
                                <stop
                                    offset="0%"
                                    stopColor="#3e1175"
                                    stopOpacity="0.58"
                                />
                                <stop
                                    offset="55%"
                                    stopColor="#210e78"
                                    stopOpacity="0.72"
                                />
                                <stop
                                    offset="100%"
                                    stopColor="#150854"
                                    stopOpacity="0.82"
                                />
                            </linearGradient>
                        </defs>

                        <path
                            d="M0 175 L160 105 L315 148 L485 78 L665 142 L845 92 L1035 152 L1220 76 L1440 132 L1440 300 L0 300 Z"
                            fill="url(#ambo-ridge-far)"
                        />
                        <path
                            d="M0 175 L160 105 L315 148 L485 78 L665 142 L845 92 L1035 152 L1220 76 L1440 132"
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth="1.2"
                        />
                        <path
                            d="M0 230 Q260 165 520 218 T1040 198 T1440 222 L1440 300 L0 300 Z"
                            fill="url(#ambo-ridge-near)"
                        />
                        <path
                            d="M0 230 Q260 165 520 218 T1040 198 T1440 222"
                            stroke="rgba(255,255,255,0.16)"
                            strokeWidth="1"
                        />
                    </svg>
                </div>
            )}

            {/* Botón superior minimalista para volver al inicio (sin texto extra) */}
            <Link
                href={home()}
                aria-label="Volver al inicio"
                className="absolute top-6 left-6 z-20 flex size-11 items-center justify-center rounded-full border border-white/25 bg-[#2411a3]/60 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-[#2411a3]/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
                <Wifi className="size-5" />
            </Link>

            {/* Tarjeta Central Glassmorphism (amplia y sin textos añadidos) */}
            <section className="login-card relative z-10 mt-12 w-full max-w-xl rounded-[2rem] border border-white/30 bg-gradient-to-br from-white/24 via-white/14 to-[#1d0c6b]/35 px-7 py-8 text-white shadow-[0_28px_80px_-12px_rgba(20,7,78,0.45),inset_0_1px_0_rgba(255,255,255,0.4)] backdrop-blur-2xl sm:mt-0 sm:px-14 sm:py-10">
                <div className="mx-auto w-full max-w-[380px]">
                    <div className="mb-5 flex flex-col items-center text-center">
                        <div className="mb-3 flex size-13 items-center justify-center rounded-2xl bg-white/95 p-1.5 shadow-lg ring-4 shadow-indigo-950/25 ring-white/20">
                            <img
                                src="/Logo-Circular.png"
                                alt="UGEL Ambo"
                                className="h-full w-full rounded-full object-contain"
                            />
                        </div>
                        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                            {title}
                        </h1>
                        <p className="mt-1 text-sm text-white/80">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </section>
        </main>
    );
}
