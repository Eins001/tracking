import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, ClipboardList, MapPinned, Truck } from 'lucide-react';
import { dashboard, login } from '@/routes';
import { register } from '@/routes';

const features = [
    {
        icon: ClipboardList,
        title: 'Coordinate every trip',
        description: 'Plan assignments, track delivery status, and keep dispatch details in one place.',
    },
    {
        icon: Truck,
        title: 'Know your fleet',
        description: 'Connect active trucks and drivers to each scheduled haul.',
    },
    {
        icon: MapPinned,
        title: 'Close the delivery loop',
        description: 'Collect proof of delivery, review completed trips, and prepare accurate invoices.',
    },
];

export default function Welcome() {
    const { auth } = usePage().props;
    const destination = auth.user ? dashboard() : login();

    return (
        <>
            <Head title="G.M.D & G. Haulers TMS" />
            <main className="relative isolate min-h-screen overflow-hidden bg-slate-950 text-white">
                <div
                    aria-hidden="true"
                    className="absolute inset-0 z-0 bg-cover bg-center"
                    style={{ backgroundImage: "url('/images/hauler-trucks.png')" }}
                />
                <div aria-hidden="true" className="absolute inset-0 z-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/45" />
                <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
                    <Link href={destination} className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-xl bg-emerald-400 text-slate-950">
                            <Truck className="size-5" />
                        </span>
                        <span>
                            <span className="block text-sm font-semibold">G.M.D &amp; G. Haulers</span>
                            <span className="block text-xs text-slate-400">Trucking Management System</span>
                        </span>
                    </Link>
                    <nav className="flex items-center gap-3">
                        {auth.user ? (
                            <Link href={destination} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-100">
                                Open dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href={login()} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10">
                                    Log in
                                </Link>
                                <Link href={register()} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-100">
                                    Get started
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <section className="relative z-10 mx-auto grid w-full max-w-7xl gap-12 px-6 pb-20 pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-10 lg:pb-28 lg:pt-24">
                    <div className="space-y-8">
                        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-xs font-medium text-emerald-200">
                            <span className="size-1.5 rounded-full bg-emerald-300" />
                            Reliable operations, from dispatch to delivery
                        </div>
                        <div className="space-y-5">
                            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                                Keep every haul <span className="text-emerald-300">moving forward.</span>
                            </h1>
                            <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                                One clear workspace for trip assignments, fleet coordination, delivery confirmation, invoicing, and driver earnings.
                            </p>
                        </div>
                        <Link href={destination} className="inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300">
                            {auth.user ? 'Go to dashboard' : 'Sign in to your workspace'}
                            <ArrowRight className="size-4" />
                        </Link>
                        <p className="text-xs text-slate-500">Built for the G.M.D &amp; G. Haulers operations team.</p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/20 sm:p-7">
                        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-5">
                            <div>
                                <p className="text-sm font-semibold">Operations at a glance</p>
                                <p className="mt-1 text-xs text-slate-400">From assignment to approval</p>
                            </div>
                            <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-xs font-medium text-emerald-200">Live workflow</span>
                        </div>
                        <div className="space-y-3">
                            {features.map(({ icon: Icon, title, description }, index) => (
                                <article key={title} className="flex gap-4 rounded-xl border border-white/5 bg-slate-900/70 p-4">
                                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-300/10 text-emerald-200">
                                        <Icon className="size-5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold">{String(index + 1).padStart(2, '0')} · {title}</p>
                                        <p className="mt-1 text-xs leading-5 text-slate-400">{description}</p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
