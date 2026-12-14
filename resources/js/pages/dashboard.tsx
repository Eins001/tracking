import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, CircleDollarSign, ClipboardList, Clock3, Truck } from 'lucide-react';
import { dashboard } from '@/routes';
import { index as tripsIndex } from '@/routes/trips';

type TripRow = {
    id: number;
    trip_number: string;
    origin: string;
    destination: string;
    status: string;
    scheduled_at: string;
    client: { name: string };
    driver: { name: string };
    truck: { plate_number: string };
};

type Props = {
    stats: {
        totalTrips: number;
        pendingTrips: number;
        ongoingTrips: number;
        completedTrips: number;
        payrollTotal: number | string | null;
        invoiceTotal: number | string | null;
        unpaidInvoices: number | null;
    };
    recentTrips: TripRow[];
};

const money = (value: number | string | null) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 2,
    }).format(Number(value ?? 0));

export default function Dashboard({ stats, recentTrips }: Props) {
    const cards = [
        { label: 'Trips in system', value: stats.totalTrips, icon: ClipboardList, detail: `${stats.completedTrips} completed` },
        { label: 'Needs attention', value: stats.pendingTrips, icon: Clock3, detail: `${stats.ongoingTrips} currently ongoing` },
        ...(stats.invoiceTotal !== null
            ? [
                  { label: 'Invoice value', value: money(stats.invoiceTotal), icon: CircleDollarSign, detail: `${stats.unpaidInvoices} invoices to collect` },
              ]
            : []),
        ...(stats.payrollTotal !== null
            ? [
                  { label: 'Approved earnings', value: money(stats.payrollTotal), icon: CircleDollarSign, detail: 'Your approved trip pay' },
              ]
            : []),
    ];

    return (
        <>
            <Head title="Operations dashboard" />
            <div className="space-y-8 p-4 md:p-8">
                <section className="flex flex-col justify-between gap-5 rounded-2xl bg-slate-950 px-6 py-7 text-white md:flex-row md:items-end md:px-8">
                    <div className="space-y-2">
                        <p className="text-sm font-medium tracking-wide text-emerald-300">G.M.D &amp; G. Haulers</p>
                        <h1 className="text-3xl font-semibold tracking-tight">Operations overview</h1>
                        <p className="max-w-xl text-sm text-slate-300">A clear view of trip activity, delivery progress, and business performance.</p>
                    </div>
                    <Link href={tripsIndex()} className="inline-flex items-center gap-2 self-start rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 md:self-auto">
                        View trips <ArrowUpRight className="size-4" />
                    </Link>
                </section>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map(({ label, value, icon: Icon, detail }) => (
                        <article key={label} className="rounded-xl border bg-card p-5 shadow-sm">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm text-muted-foreground">{label}</p>
                                    <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
                                </div>
                                <span className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                    <Icon className="size-5" />
                                </span>
                            </div>
                            <p className="mt-4 text-xs text-muted-foreground">{detail}</p>
                        </article>
                    ))}
                    <article className="rounded-xl border bg-card p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-sm text-muted-foreground">Fleet status</p>
                                <p className="mt-3 text-2xl font-semibold tracking-tight">Truck assignments</p>
                            </div>
                            <span className="rounded-lg bg-sky-50 p-2.5 text-sky-700 dark:bg-sky-950 dark:text-sky-300"><Truck className="size-5" /></span>
                        </div>
                        <Link href={tripsIndex()} className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-300">
                            Monitor active trips <ArrowUpRight className="size-3.5" />
                        </Link>
                    </article>
                </section>

                <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
                        <div>
                            <h2 className="font-semibold">Recent trip activity</h2>
                            <p className="mt-1 text-sm text-muted-foreground">Latest scheduled deliveries across your operation.</p>
                        </div>
                        <Link href={tripsIndex()} className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-300">All trips</Link>
                    </div>
                    {recentTrips.length === 0 ? (
                        <div className="px-5 py-14 text-center">
                            <Truck className="mx-auto size-9 text-muted-foreground/60" />
                            <p className="mt-3 font-medium">No trips have been scheduled yet</p>
                            <p className="mt-1 text-sm text-muted-foreground">Create your first trip to start tracking deliveries.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left text-sm">
                                <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Trip</th>
                                        <th className="px-5 py-3 font-medium">Client</th>
                                        <th className="px-5 py-3 font-medium">Driver / truck</th>
                                        <th className="px-5 py-3 font-medium">Schedule</th>
                                        <th className="px-5 py-3 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {recentTrips.map((trip) => (
                                        <tr key={trip.id} className="hover:bg-muted/30">
                                            <td className="px-5 py-4">
                                                <p className="font-medium">{trip.trip_number}</p>
                                                <p className="mt-1 text-xs text-muted-foreground">{trip.origin} → {trip.destination}</p>
                                            </td>
                                            <td className="px-5 py-4">{trip.client.name}</td>
                                            <td className="px-5 py-4">
                                                <p>{trip.driver.name}</p>
                                                <p className="mt-1 text-xs text-muted-foreground">{trip.truck.plate_number}</p>
                                            </td>
                                            <td className="px-5 py-4 text-muted-foreground">{new Date(trip.scheduled_at).toLocaleDateString()}</td>
                                            <td className="px-5 py-4"><StatusBadge status={trip.status} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
        ongoing: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
        completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        cancelled: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    };

    return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status] ?? styles.pending}`}>{status}</span>;
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
