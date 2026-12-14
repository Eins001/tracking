import { Link } from '@inertiajs/react';
import { MapPin, Truck } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-[#f2f8fd] lg:grid lg:grid-cols-[0.92fr_1.08fr]">
            <section className="relative flex min-h-[250px] flex-col overflow-hidden px-7 py-7 text-white sm:px-12 lg:min-h-screen lg:px-14 lg:py-10">
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-cover bg-[center_56%]"
                    style={{ backgroundImage: "url('/images/hauler-trucks.png')" }}
                />
                <div aria-hidden="true" className="absolute inset-0 bg-slate-950/65" />
                <div className="relative z-10 flex flex-1 flex-col justify-between gap-8">
                    <Link href={home()} className="flex w-fit items-center gap-3">
                        <span className="grid size-11 place-items-center rounded-xl bg-emerald-400 text-slate-950">
                            <Truck className="size-6" />
                        </span>
                        <span>
                            <span className="block text-sm font-semibold">G.M.D &amp; G. Haulers</span>
                            <span className="block text-xs text-white/75">Trucking Management System</span>
                        </span>
                    </Link>

                    <div className="max-w-lg space-y-4 pb-2">
                        <p className="text-xs font-semibold tracking-[0.22em] text-emerald-300">
                            OPERATIONS WORKSPACE
                        </p>
                        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                            Every delivery, <span className="text-emerald-300">moving together.</span>
                        </h2>
                        <p className="max-w-md text-sm leading-6 text-white/80">
                            Manage trips, drivers, and fleet activity in one secure place, from dispatch through proof of delivery.
                        </p>
                    </div>

                    <div className="hidden items-center gap-2 border-t border-white/25 pt-4 text-xs text-white/75 lg:flex">
                        <MapPin className="size-4 text-emerald-300" />
                        <span>Reliable hauling. Clear operations.</span>
                    </div>
                </div>
            </section>

            <section className="flex min-h-[calc(100vh-250px)] items-center justify-center px-6 py-10 sm:px-10 lg:min-h-screen lg:px-12">
                <div className="w-full max-w-md">
                    <div className="mb-7 space-y-2">
                        <h1 className="text-3xl font-semibold tracking-tight text-[#102b42]">{title}</h1>
                        <p className="text-sm text-[#526b80]">{description}</p>
                    </div>
                    {children}
                </div>
            </section>
        </div>
    );
}
