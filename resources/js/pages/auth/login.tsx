import { Form, Head } from '@inertiajs/react';
import { Lock, Mail } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Iniciar Sesión" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-3.5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-3.5">
                            <div className="group grid gap-1.5">
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-semibold text-white/95"
                                >
                                    Correo electrónico
                                </Label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/70 transition-colors group-focus-within:text-amber-300" />
                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="email"
                                        placeholder="ejemplo@ugelambo.gob.pe"
                                        className="login-input h-11 rounded-xl border-white/25 bg-white/14 pl-10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all placeholder:text-white/60 hover:border-white/40 focus-visible:border-amber-300 focus-visible:bg-white/20 focus-visible:ring-2 focus-visible:ring-amber-300/30 dark:bg-white/14"
                                    />
                                </div>
                                <InputError
                                    message={errors.email}
                                    className="rounded-lg bg-rose-950/60 px-2.5 py-1 text-xs font-medium text-rose-100 ring-1 ring-rose-300/30"
                                />
                            </div>

                            <div className="group grid gap-1.5">
                                <div className="flex items-center">
                                    <Label
                                        htmlFor="password"
                                        className="text-xs font-semibold text-white/95"
                                    >
                                        Contraseña
                                    </Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-xs font-medium text-amber-200 hover:text-white"
                                            tabIndex={5}
                                        >
                                            ¿Olvidaste tu contraseña?
                                        </TextLink>
                                    )}
                                </div>
                                <div className="relative [&_button]:text-white/75 [&_button:hover]:text-amber-200">
                                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-white/70 transition-colors group-focus-within:text-amber-300" />
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        placeholder="••••••••"
                                        className="login-input h-11 rounded-xl border-white/25 bg-white/14 pl-10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all placeholder:text-white/60 hover:border-white/40 focus-visible:border-amber-300 focus-visible:bg-white/20 focus-visible:ring-2 focus-visible:ring-amber-300/30 dark:bg-white/14"
                                    />
                                </div>
                                <InputError
                                    message={errors.password}
                                    className="rounded-lg bg-rose-950/60 px-2.5 py-1 text-xs font-medium text-rose-100 ring-1 ring-rose-300/30"
                                />
                            </div>

                            <div className="flex items-center space-x-2.5">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                    className="border-white/70 bg-white/15 data-[state=checked]:border-amber-400 data-[state=checked]:bg-amber-400 data-[state=checked]:text-indigo-950"
                                />
                                <Label
                                    htmlFor="remember"
                                    className="cursor-pointer text-sm text-white/90"
                                >
                                    Recordarme
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                className="h-11 w-full cursor-pointer rounded-xl bg-amber-400 font-bold text-indigo-950 shadow-[0_10px_24px_-6px_rgba(251,191,36,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-300 hover:shadow-[0_14px_28px_-6px_rgba(251,191,36,0.55)] focus-visible:ring-white active:scale-[0.98]"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Iniciar Sesión
                            </Button>
                        </div>

                        <div className="text-center text-sm text-white/85">
                            <p>¿Necesitas una cuenta o ayuda para ingresar?</p>
                            <p className="mt-1">
                                Comunícate con{' '}
                                <span className="font-semibold text-white">
                                    Soporte Informático
                                </span>{' '}
                                al{' '}
                                <span className="font-semibold text-amber-200">
                                    925 523 419
                                </span>
                            </p>
                        </div>

                        {/* Footer */}
                        <div className="border-t border-white/20 pt-3">
                            <p className="text-center text-xs text-white/80">
                                UGEL Ambo · Sistema de Conformidad de Internet
                            </p>
                            <p className="mt-0.5 text-center text-[10px] text-white/65">
                                v1.0 · {new Date().getFullYear()}
                            </p>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div className="mt-4 text-center text-sm font-medium text-emerald-200">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Conformidad de Internet',
    description: 'Inicia sesión para gestionar tus reportes',
};
