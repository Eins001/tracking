import { Head, Link, router, useForm } from '@inertiajs/react';
import { ClipboardList, Download, Plus, Upload } from 'lucide-react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { approve, complete, index, proof, status, store } from '@/routes/trips';

type Option = { id: number; name?: string; plate_number?: string; rate_per_km?: string };
type TripRow = {
    id: number;
    trip_number: string;
    origin: string;
    destination: string;
    distance_km: string;
    driver_pay: string;
    status: string;
    scheduled_at: string;
    approved_at: string | null;
    proof_available: boolean;
    client: { name: string };
    driver: { name: string };
    truck: { plate_number: string };
    invoice: { invoice_number: string; status: string; amount: string } | null;
};

type Props = {
    trips: { data: TripRow[]; links: { url: string | null; label: string; active: boolean }[] };
    clients: Option[];
    drivers: Option[];
    trucks: Option[];
    canManageTrips: boolean;
    canReviewTrips: boolean;
    canCompleteTrips: boolean;
    canViewProof: boolean;
};

const inputClass = 'w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';
const money = (value: string | number) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(Number(value));

export default function Trips({ trips, clients, drivers, trucks, canManageTrips, canReviewTrips, canCompleteTrips, canViewProof }: Props) {
    const form = useForm({
        client_id: '',
        driver_id: '',
        truck_id: '',
        origin: '',
        destination: '',
        distance_km: '',
        driver_pay: '',
        scheduled_at: '',
    });
    const selectedClient = clients.find((client) => String(client.id) === form.data.client_id);
    const distanceKm = Number(form.data.distance_km);
    const clientRate = selectedClient?.rate_per_km ?? '0.00';
    const ratePerKm = Number(clientRate);
    const estimatedClientBill = selectedClient && Number.isFinite(distanceKm) && distanceKm > 0 && Number.isFinite(ratePerKm)
        ? distanceKm * ratePerKm
        : null;

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(store.url(), { preserveScroll: true, onSuccess: () => form.reset() });
    }

    function updateStatus(tripId: number, next: 'ongoing' | 'cancelled') {
        router.patch(status.url(tripId), { status: next }, { preserveScroll: true });
    }

    return (
        <>
            <Head title="Trips" />
            <div className="space-y-6 p-4 md:p-8">
                <Heading title="Trip management" description="Schedule hauls, assign drivers and trucks, and follow delivery progress." />
                {canManageTrips && (
                    <section className="rounded-xl border bg-card p-5 shadow-sm">
                        <div className="mb-5 flex items-center gap-3">
                            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><Plus className="size-5" /></span>
                            <div><h2 className="font-semibold">Schedule a trip</h2><p className="text-sm text-muted-foreground">Pay is a fixed amount per completed trip; billing uses distance × client rate.</p></div>
                        </div>
                        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                            <Field label="Client" error={form.errors.client_id}>
                                <select className={inputClass} value={form.data.client_id} onChange={(event) => {
                                    form.setData('client_id', event.target.value);
                                }} required>
                                    <option value="">Select client</option>
                                    {clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
                                </select>
                            </Field>
                            <Field label="Driver" error={form.errors.driver_id}>
                                <select className={inputClass} value={form.data.driver_id} onChange={(event) => form.setData('driver_id', event.target.value)} required>
                                    <option value="">Select driver</option>{drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
                                </select>
                            </Field>
                            <Field label="Truck" error={form.errors.truck_id}>
                                <select className={inputClass} value={form.data.truck_id} onChange={(event) => form.setData('truck_id', event.target.value)} required>
                                    <option value="">Select truck</option>{trucks.map((truck) => <option key={truck.id} value={truck.id}>{truck.plate_number}</option>)}
                                </select>
                            </Field>
                            <Field label="Scheduled date and time" error={form.errors.scheduled_at}>
                                <input className={inputClass} type="datetime-local" value={form.data.scheduled_at} onChange={(event) => form.setData('scheduled_at', event.target.value)} required />
                            </Field>
                            <Field label="Origin" error={form.errors.origin}>
                                <input className={inputClass} value={form.data.origin} onChange={(event) => form.setData('origin', event.target.value)} placeholder="Pickup location" required />
                            </Field>
                            <Field label="Destination" error={form.errors.destination}>
                                <input className={inputClass} value={form.data.destination} onChange={(event) => form.setData('destination', event.target.value)} placeholder="Delivery location" required />
                            </Field>
                            <Field label="Distance (km)" error={form.errors.distance_km}>
                                <input className={inputClass} type="number" step="0.01" min="0.01" value={form.data.distance_km} onChange={(event) => form.setData('distance_km', event.target.value)} required />
                            </Field>
                            <Field label="Driver pay (₱ / trip)" error={form.errors.driver_pay}>
                                <input className={inputClass} type="number" step="0.01" min="0" value={form.data.driver_pay} onChange={(event) => form.setData('driver_pay', event.target.value)} required />
                            </Field>
                            <div className="flex items-end gap-3 md:col-span-2 xl:col-span-4">
                                <div aria-live="polite" className="mr-auto text-sm text-muted-foreground">
                                    {selectedClient && (
                                        <>
                                            <p>Client rate: ₱{clientRate} / km</p>
                                            {estimatedClientBill !== null ? (
                                                <p className="mt-1 font-medium text-foreground">
                                                    Estimated client billing: {money(estimatedClientBill)}
                                                    <span className="ml-1 font-normal text-muted-foreground">
                                                        ({form.data.distance_km} km × ₱{clientRate}/km)
                                                    </span>
                                                </p>
                                            ) : (
                                                <p className="mt-1 text-xs">Enter a distance to estimate client billing.</p>
                                            )}
                                            <p className="mt-1 text-xs">Estimate only; the final invoice is created after delivery is approved.</p>
                                        </>
                                    )}
                                </div>
                                <Button type="submit" disabled={form.processing}>{form.processing ? 'Saving…' : 'Assign trip'}</Button>
                            </div>
                        </form>
                    </section>
                )}

                <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="flex items-center gap-3 border-b px-5 py-4">
                        <ClipboardList className="size-5 text-emerald-700 dark:text-emerald-300" />
                        <div><h2 className="font-semibold">Trip register</h2><p className="text-sm text-muted-foreground">Assignments, proof of delivery, and approval status.</p></div>
                    </div>
                    {trips.data.length === 0 ? (
                        <div className="px-5 py-14 text-center"><p className="font-medium">No trips found</p><p className="mt-1 text-sm text-muted-foreground">New assignments will appear here.</p></div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1100px] text-left text-sm">
                                <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground"><tr>
                                    <th className="px-5 py-3 font-medium">Trip / route</th><th className="px-5 py-3 font-medium">Client</th><th className="px-5 py-3 font-medium">Driver / truck</th><th className="px-5 py-3 font-medium">Schedule</th><th className="px-5 py-3 font-medium">Pay</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Action</th>
                                </tr></thead>
                                <tbody className="divide-y">
                                    {trips.data.map((trip) => <tr key={trip.id} className="align-top hover:bg-muted/30">
                                        <td className="px-5 py-4"><p className="font-medium">{trip.trip_number}</p><p className="mt-1 text-xs text-muted-foreground">{trip.origin} → {trip.destination} · {trip.distance_km} km</p></td>
                                        <td className="px-5 py-4">{trip.client.name}</td>
                                        <td className="px-5 py-4"><p>{trip.driver.name}</p><p className="mt-1 text-xs text-muted-foreground">{trip.truck.plate_number}</p></td>
                                        <td className="px-5 py-4 text-muted-foreground">{new Date(trip.scheduled_at).toLocaleString()}</td>
                                        <td className="px-5 py-4 font-medium">{money(trip.driver_pay)}</td>
                                        <td className="px-5 py-4"><StatusBadge status={trip.status} />{trip.approved_at && <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">Approved</p>}{trip.invoice && <p className="mt-1 text-xs text-muted-foreground">{trip.invoice.invoice_number}</p>}</td>
                                        <td className="px-5 py-4">
                                            <div className="flex flex-wrap gap-2">
                                                {canManageTrips && trip.status === 'pending' && <button className="action-button" onClick={() => updateStatus(trip.id, 'ongoing')}>Start</button>}
                                                {canManageTrips && ['pending', 'ongoing'].includes(trip.status) && <button className="action-button text-destructive" onClick={() => updateStatus(trip.id, 'cancelled')}>Cancel</button>}
                                                {canReviewTrips && trip.status === 'completed' && !trip.approved_at && <button className="action-button text-emerald-700 dark:text-emerald-300" onClick={() => router.post(approve.url(trip.id), {}, { preserveScroll: true })}>Approve &amp; invoice</button>}
                                                {canCompleteTrips && trip.status === 'ongoing' && <CompletionForm tripId={trip.id} />}
                                                {canViewProof && trip.proof_available && <a className="action-button inline-flex items-center gap-1.5" href={proof.url(trip.id)}><Download className="size-3.5" /> Proof</a>}
                                            </div>
                                        </td>
                                    </tr>)}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {trips.links.length > 3 && <nav className="flex flex-wrap gap-2 border-t px-5 py-4">{trips.links.map((link, index) => {
                        const label = link.label.replace(/&laquo;|&raquo;/g, '').trim();
                        return link.url ? <Link key={index} href={link.url} className={`rounded-md border px-3 py-1.5 text-sm ${link.active ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'hover:bg-muted'}`}>{label}</Link> : <span key={index} className="rounded-md border px-3 py-1.5 text-sm text-muted-foreground">{label}</span>;
                    })}</nav>}
                </section>
            </div>
        </>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return <label className="grid gap-1.5 text-sm font-medium">{label}{children}<InputError message={error} /></label>;
}

function CompletionForm({ tripId }: { tripId: number }) {
    const form = useForm<{ proof_of_delivery: File | null }>({ proof_of_delivery: null });

    return (
        <form onSubmit={(event) => { event.preventDefault(); form.post(complete.url(tripId), { forceFormData: true, preserveScroll: true }); }} className="flex flex-col gap-1">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs hover:bg-muted">
                <Upload className="size-3.5" /> Add proof
                <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="sr-only" onChange={(event) => form.setData('proof_of_delivery', event.target.files?.[0] ?? null)} />
            </label>
            {form.data.proof_of_delivery && <button type="submit" disabled={form.processing} className="rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700">{form.processing ? 'Sending…' : 'Submit complete'}</button>}
            <InputError message={form.errors.proof_of_delivery} />
        </form>
    );
}

function StatusBadge({ status: tripStatus }: { status: string }) {
    const styles: Record<string, string> = {
        pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
        ongoing: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
        completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        cancelled: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    };
    return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[tripStatus] ?? styles.pending}`}>{tripStatus}</span>;
}

Trips.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, { title: 'Trips', href: index() }] };
