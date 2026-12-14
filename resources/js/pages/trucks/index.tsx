import { Form, Head, router } from '@inertiajs/react';
import { Plus, Truck as TruckIcon } from 'lucide-react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { index, store, update } from '@/routes/trucks';

type FleetTruck = {
    id: number;
    plate_number: string;
    make: string | null;
    model: string | null;
    capacity_tons: string | null;
    status: 'active' | 'maintenance' | 'inactive';
    trips_count: number;
};

type Props = { trucks: { data: FleetTruck[] } };
const fieldClass = 'w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';

export default function Trucks({ trucks }: Props) {
    return (
        <>
            <Head title="Fleet" />
            <div className="space-y-6 p-4 md:p-8">
                <Heading title="Fleet" description="Keep the truck register and availability current for dispatch." />
                <section className="rounded-xl border bg-card p-5 shadow-sm">
                    <div className="mb-5 flex items-center gap-3"><span className="rounded-lg bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><Plus className="size-5" /></span><div><h2 className="font-semibold">Add truck</h2><p className="text-sm text-muted-foreground">A truck with trip history can be deactivated but not deleted.</p></div></div>
                    <Form {...store.form()} className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                        {({ errors, processing }) => <>
                            <Field label="Plate number" error={errors.plate_number}><input className={fieldClass} name="plate_number" required /></Field>
                            <Field label="Make" error={errors.make}><input className={fieldClass} name="make" /></Field>
                            <Field label="Model" error={errors.model}><input className={fieldClass} name="model" /></Field>
                            <Field label="Capacity (tons)" error={errors.capacity_tons}><input className={fieldClass} name="capacity_tons" type="number" min="0.01" step="0.01" /></Field>
                            <Field label="Availability" error={errors.status}><select className={fieldClass} name="status" defaultValue="active"><option value="active">Active</option><option value="maintenance">Maintenance</option><option value="inactive">Inactive</option></select></Field>
                            <div className="flex items-end md:col-span-2 xl:col-span-5"><Button disabled={processing}>{processing ? 'Saving…' : 'Save truck'}</Button></div>
                        </>}
                    </Form>
                </section>
                <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="flex items-center gap-3 border-b px-5 py-4"><TruckIcon className="size-5 text-emerald-700 dark:text-emerald-300" /><div><h2 className="font-semibold">Truck register</h2><p className="text-sm text-muted-foreground">{trucks.data.length} registered vehicles</p></div></div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] text-left text-sm">
                            <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Vehicle</th><th className="px-5 py-3 font-medium">Capacity</th><th className="px-5 py-3 font-medium">Trips</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Action</th></tr></thead>
                            <tbody className="divide-y">{trucks.data.map((truck) => <tr key={truck.id}>
                                <td className="px-5 py-4"><p className="font-medium">{truck.plate_number}</p><p className="mt-1 text-xs text-muted-foreground">{[truck.make, truck.model].filter(Boolean).join(' ') || 'Vehicle details not recorded'}</p></td><td className="px-5 py-4">{truck.capacity_tons ? `${truck.capacity_tons} t` : '—'}</td><td className="px-5 py-4">{truck.trips_count}</td>
                                <td className="px-5 py-4"><span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium capitalize">{truck.status}</span></td>
                                <td className="px-5 py-4">{truck.status !== 'active' && <button className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-300" onClick={() => router.put(update.url(truck.id), { plate_number: truck.plate_number, make: truck.make ?? '', model: truck.model ?? '', capacity_tons: truck.capacity_tons ?? '', status: 'active' }, { preserveScroll: true })}>Mark active</button>}{truck.status === 'active' && <button className="text-xs font-medium text-amber-700 hover:underline dark:text-amber-300" onClick={() => router.put(update.url(truck.id), { plate_number: truck.plate_number, make: truck.make ?? '', model: truck.model ?? '', capacity_tons: truck.capacity_tons ?? '', status: 'maintenance' }, { preserveScroll: true })}>Maintenance</button>}</td>
                            </tr>)}</tbody>
                        </table>
                    </div>
                </section>
            </div>
        </>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return <label className="grid gap-1.5 text-sm font-medium">{label}{children}<InputError message={error} /></label>;
}

Trucks.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, { title: 'Fleet', href: index() }] };
