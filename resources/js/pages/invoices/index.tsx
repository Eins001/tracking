import { Head, router } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import Heading from '@/components/heading';
import { dashboard } from '@/routes';
import { index, status } from '@/routes/invoices';

type Invoice = {
    id: number;
    invoice_number: string;
    amount: string;
    status: 'draft' | 'issued' | 'paid';
    issued_at: string | null;
    paid_at: string | null;
    client: { name: string };
    trip: { trip_number: string; distance_km: string; origin: string; destination: string };
};
type Props = { invoices: { data: Invoice[] } };
const money = (value: string) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(Number(value));

export default function Invoices({ invoices }: Props) {
    return (
        <>
            <Head title="Invoices" />
            <div className="space-y-6 p-4 md:p-8">
                <Heading title="Billing & invoices" description="Invoices are generated from approved trip distance and the client rate snapshot." />
                <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="flex items-center gap-3 border-b px-5 py-4"><FileText className="size-5 text-emerald-700 dark:text-emerald-300" /><div><h2 className="font-semibold">Invoice register</h2><p className="text-sm text-muted-foreground">Issue drafts and record received payments.</p></div></div>
                    {invoices.data.length === 0 ? <p className="px-5 py-14 text-center text-sm text-muted-foreground">No invoices yet. Approve a completed trip to generate one.</p> : <div className="overflow-x-auto">
                        <table className="w-full min-w-[780px] text-left text-sm">
                            <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Invoice</th><th className="px-5 py-3 font-medium">Client</th><th className="px-5 py-3 font-medium">Trip</th><th className="px-5 py-3 font-medium">Amount</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Action</th></tr></thead>
                            <tbody className="divide-y">{invoices.data.map((invoice) => <tr key={invoice.id}>
                                <td className="px-5 py-4 font-medium">{invoice.invoice_number}</td><td className="px-5 py-4">{invoice.client.name}</td>
                                <td className="px-5 py-4"><p>{invoice.trip.trip_number}</p><p className="mt-1 text-xs text-muted-foreground">{invoice.trip.origin} → {invoice.trip.destination} · {invoice.trip.distance_km} km</p></td>
                                <td className="px-5 py-4 font-semibold">{money(invoice.amount)}</td>
                                <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${invoice.status === 'paid' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : invoice.status === 'issued' ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'}`}>{invoice.status}</span></td>
                                <td className="px-5 py-4">{invoice.status !== 'paid' && <button className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-300" onClick={() => router.patch(status.url(invoice.id), { status: invoice.status === 'draft' ? 'issued' : 'paid' }, { preserveScroll: true })}>{invoice.status === 'draft' ? 'Issue invoice' : 'Record payment'}</button>}</td>
                            </tr>)}</tbody>
                        </table>
                    </div>}
                </section>
            </div>
        </>
    );
}

Invoices.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, { title: 'Invoices', href: index() }] };
