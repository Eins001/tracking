import { Form, Head, router } from '@inertiajs/react';
import { Building2, Plus } from 'lucide-react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { index, store, update } from '@/routes/clients';

type Client = {
    id: number;
    name: string;
    contact_name: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    rate_per_km: string;
    is_active: boolean;
    trips_count: number;
};

type Props = {
    clients: { data: Client[] };
};

const fieldClass = 'w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';

export default function Clients({ clients }: Props) {
    return (
        <>
            <Head title="Clients" />
            <div className="space-y-6 p-4 md:p-8">
                <Heading title="Clients" description="Manage customer contacts and the per-kilometer billing rate used for new trips." />
                <section className="rounded-xl border bg-card p-5 shadow-sm">
                    <div className="mb-5 flex items-center gap-3"><span className="rounded-lg bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><Plus className="size-5" /></span><div><h2 className="font-semibold">Add client</h2><p className="text-sm text-muted-foreground">Rates are copied to each trip so historical invoices remain unchanged.</p></div></div>
                    <Form {...store.form()} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        {({ errors, processing }) => <>
                            <Field label="Business / client name" error={errors.name}><input className={fieldClass} name="name" required /></Field>
                            <Field label="Contact person" error={errors.contact_name}><input className={fieldClass} name="contact_name" /></Field>
                            <Field label="Email" error={errors.email}><input className={fieldClass} name="email" type="email" /></Field>
                            <Field label="Phone" error={errors.phone}><input className={fieldClass} name="phone" /></Field>
                            <Field label="Address" error={errors.address}><input className={fieldClass} name="address" /></Field>
                            <Field label="Billing rate (₱ / km)" error={errors.rate_per_km}><input className={fieldClass} name="rate_per_km" type="number" step="0.01" min="0" required /></Field>
                            <input type="hidden" name="is_active" value="1" />
                            <div className="flex items-end"><Button disabled={processing}>{processing ? 'Saving…' : 'Save client'}</Button></div>
                        </>}
                    </Form>
                </section>
                <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="flex items-center gap-3 border-b px-5 py-4"><Building2 className="size-5 text-emerald-700 dark:text-emerald-300" /><div><h2 className="font-semibold">Client register</h2><p className="text-sm text-muted-foreground">{clients.data.length} client records</p></div></div>
                    {clients.data.length === 0 ? <p className="px-5 py-12 text-center text-sm text-muted-foreground">No clients have been added.</p> : <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Client</th><th className="px-5 py-3 font-medium">Contact</th><th className="px-5 py-3 font-medium">Rate</th><th className="px-5 py-3 font-medium">Trips</th><th className="px-5 py-3 font-medium">State</th><th className="px-5 py-3 font-medium">Action</th></tr></thead>
                            <tbody className="divide-y">{clients.data.map((client) => <tr key={client.id}>
                                <td className="px-5 py-4"><p className="font-medium">{client.name}</p><p className="mt-1 text-xs text-muted-foreground">{client.email ?? client.phone ?? 'No contact details'}</p></td>
                                <td className="px-5 py-4">{client.contact_name ?? '—'}</td>
                                <td className="px-5 py-4">₱{client.rate_per_km} / km</td><td className="px-5 py-4">{client.trips_count}</td>
                                <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${client.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>{client.is_active ? 'Active' : 'Inactive'}</span></td>
                                <td className="px-5 py-4"><button className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-300" onClick={() => updateClient(client)}>{client.is_active ? 'Deactivate' : 'Reactivate'}</button></td>
                            </tr>)}</tbody>
                        </table>
                    </div>}
                </section>
            </div>
        </>
    );
}

function updateClient(client: Client) {
    router.put(update.url(client.id), {
        name: client.name,
        contact_name: client.contact_name ?? '',
        email: client.email ?? '',
        phone: client.phone ?? '',
        address: client.address ?? '',
        rate_per_km: client.rate_per_km,
        is_active: !client.is_active,
    }, { preserveScroll: true });
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return <label className="grid gap-1.5 text-sm font-medium">{label}{children}<InputError message={error} /></label>;
}

Clients.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, { title: 'Clients', href: index() }] };
