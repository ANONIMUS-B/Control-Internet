import { Head } from '@inertiajs/react';
import {
    BookOpen,
    Clock,
    ExternalLink,
    FileText,
    Play,
    Search,
    Video,
} from 'lucide-react';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { dashboard } from '@/routes';

const tutorials = [
    {
        id: 'reporte-mensual',
        title: 'Cómo crear un reporte mensual',
        description:
            'Aprende paso a paso cómo crear y enviar un reporte mensual de conformidad del servicio de internet.',
        url: 'https://drive.google.com/file/d/1_qu6gp2L9xbofPHIrcpp87EiXZMZjbfb/view?usp=sharing',
        previewUrl:
            'https://drive.google.com/file/d/1_qu6gp2L9xbofPHIrcpp87EiXZMZjbfb/preview',
        duration: '1:39',
        category: 'Reportes',
    },
];

export default function TutorialsIndex() {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState<'all' | 'reportes'>('all');
    const term = search.trim().toLocaleLowerCase('es');
    const filteredTutorials = tutorials.filter(
        (tutorial) =>
            (category === 'all' || tutorial.category === 'Reportes') &&
            `${tutorial.title} ${tutorial.description}`
                .toLocaleLowerCase('es')
                .includes(term),
    );

    return (
        <>
            <Head title="Tutoriales" />
            <div className="w-full space-y-5 p-4 md:p-6">
                <header className="rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 to-indigo-50 p-5 sm:p-6 dark:border-violet-800/50 dark:from-violet-950/40 dark:to-indigo-950/30">
                    <div className="flex items-start gap-4">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm">
                            <BookOpen className="size-6" />
                        </span>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                                Tutoriales
                            </h1>
                            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-neutral-300">
                                Encuentra guías en video para realizar tus
                                tareas en el sistema.
                            </p>
                        </div>
                    </div>
                </header>
                <section
                    aria-label="Buscar tutoriales"
                    className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#211d2c]"
                >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:max-w-sm">
                            <Search
                                aria-hidden="true"
                                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="search"
                                aria-label="Buscar tutoriales"
                                placeholder="Buscar tutoriales"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 pr-3 pl-10 text-sm text-gray-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
                            />
                        </div>
                        <div
                            className="flex flex-wrap gap-2"
                            aria-label="Categorías de tutoriales"
                        >
                            {[
                                { value: 'all' as const, label: 'Todos' },
                                {
                                    value: 'reportes' as const,
                                    label: 'Reportes',
                                },
                            ].map((item) => (
                                <button
                                    key={item.value}
                                    type="button"
                                    onClick={() => setCategory(item.value)}
                                    aria-pressed={category === item.value}
                                    className={
                                        category === item.value
                                            ? 'rounded-full bg-violet-600 px-4 py-2 text-xs font-semibold text-white'
                                            : 'rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-violet-50 dark:border-white/15 dark:text-neutral-300 dark:hover:bg-white/5'
                                    }
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>
                <section aria-labelledby="tutorial-list-title">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h2
                            id="tutorial-list-title"
                            className="text-base font-bold text-gray-900 dark:text-white"
                        >
                            Videos disponibles
                        </h2>
                        <span className="text-xs text-gray-500 dark:text-neutral-400">
                            {filteredTutorials.length}{' '}
                            {filteredTutorials.length === 1
                                ? 'tutorial'
                                : 'tutoriales'}
                        </span>
                    </div>
                    {filteredTutorials.length ? (
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredTutorials.map((tutorial) => (
                                <Dialog key={tutorial.id}>
                                    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#211d2c]">
                                        <DialogTrigger asChild>
                                            <button
                                                type="button"
                                                aria-label={`Reproducir ${tutorial.title}`}
                                                className="group relative flex aspect-video w-full items-center justify-center overflow-hidden bg-gradient-to-br from-violet-600 via-indigo-700 to-violet-900 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="absolute -top-16 -right-10 size-48 rounded-full bg-cyan-300/20 blur-2xl"
                                                />
                                                <FileText
                                                    aria-hidden="true"
                                                    className="absolute size-28 rotate-[-12deg] text-white/10"
                                                />
                                                <span className="relative flex size-14 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white transition group-hover:scale-110 motion-reduce:transform-none">
                                                    <Play className="ml-1 size-6 fill-current" />
                                                </span>
                                                <span className="absolute right-3 bottom-3 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white">
                                                    {tutorial.duration}
                                                </span>
                                            </button>
                                        </DialogTrigger>
                                        <div className="p-5">
                                            <span className="inline-flex rounded-full bg-violet-100 px-2.5 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                                                {tutorial.category}
                                            </span>
                                            <h3 className="mt-3 text-base font-bold text-gray-900 dark:text-white">
                                                {tutorial.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-neutral-300">
                                                {tutorial.description}
                                            </p>
                                            <DialogTrigger asChild>
                                                <button
                                                    type="button"
                                                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:underline dark:text-violet-300"
                                                >
                                                    <Play className="size-4" />{' '}
                                                    Ver tutorial
                                                </button>
                                            </DialogTrigger>
                                        </div>
                                    </article>
                                    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
                                        <DialogHeader>
                                            <DialogTitle className="pr-8">
                                                {tutorial.title}
                                            </DialogTitle>
                                            <DialogDescription>
                                                {tutorial.description}
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="aspect-video overflow-hidden rounded-xl bg-black">
                                            <iframe
                                                src={tutorial.previewUrl}
                                                title={tutorial.title}
                                                className="h-full w-full"
                                                allow="autoplay; encrypted-media; picture-in-picture"
                                                allowFullScreen
                                            />
                                        </div>
                                        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600 dark:text-neutral-300">
                                            <span className="inline-flex items-center gap-2">
                                                <Clock className="size-4" />{' '}
                                                Duración: {tutorial.duration}
                                            </span>
                                            <a
                                                href={tutorial.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 font-semibold text-violet-700 hover:underline dark:text-violet-300"
                                            >
                                                <ExternalLink className="size-4" />{' '}
                                                Abrir en Google Drive
                                            </a>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center dark:border-white/20 dark:bg-[#211d2c]">
                            <Video className="mx-auto size-9 text-violet-400" />
                            <p className="mt-3 text-sm font-semibold text-gray-900 dark:text-white">
                                No encontramos tutoriales
                            </p>
                            <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">
                                Prueba con otra búsqueda o categoría.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setCategory('all');
                                }}
                                className="mt-4 text-sm font-semibold text-violet-700 hover:underline dark:text-violet-300"
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

TutorialsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Tutoriales', href: '#' },
    ],
};
