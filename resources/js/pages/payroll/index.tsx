import { Form, Head } from '@inertiajs/react';
import { Banknote, CalendarRange } from 'lucide-react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { index } from '@/routes/payroll';

type PayrollRow = { driver_id: number; trip_count: number; total_pay: string; driver: { name: string } };
type Props = {
    rows: PayrollRow[];
    filters: { from: string; to: string };
    totalPay: number | string;
    totalTrips: number;
    isDriver: boolean;
};
const money = (value: string | number) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(Number(value));
const fieldClass = 'rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';

export default function Payroll({ rows, filters, totalPay, totalTrips, isDriver }: Props) {
    return (
        <>
            <Head title="Payroll summaries" />
            <div className="space-y-6 p-4 md:p-8">
                <Heading title={isDriver ? 'My payroll summary' : 'Payroll summaries'} description="Approved completed trips grouped by driver for the selected date range." />
                <section className="flex flex-col justify-between gap-5 rounded-xl border bg-card p-5 shadow-sm md:flex-row md:items-end">
                    <div className="flex gap-4">
                        <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><CalendarRange className="size-5" /></div>
                        <div><p className="font-semibold">Pay period</p><p className="text-sm text-muted-foreground">Only approved trips are included in these totals.</p></div>
                    </div>
                    <Form {...index.form()} className="flex flex-wrap items-end gap-3">
                        <label className="grid gap-1 text-xs font-medium text-muted-foreground">From<input className={fieldClass} type="date" name="from" defaultValue={filters.from} /></label>
                        <label className="grid gap-1 text-xs font-medium text-muted-foreground">To<input className={fieldClass} type="date" name="to" defaultValue={filters.to} /></label>
                        <Button variant="outline">Apply</Button>
                    </Form>
                </section>
                <section className="grid gap-4 sm:grid-cols-2">
                    <SummaryCard label={isDriver ? 'Approved earnings' : 'Total driver payroll'} value={money(totalPay)} icon={<Banknote className="size-5" />} />
                    <SummaryCard label="Approved trips" value={totalTrips} icon={<CalendarRange className="size-5" />} />
                </section>
                <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="border-b px-5 py-4"><h2 className="font-semibold">Driver breakdown</h2><p className="mt-1 text-sm text-muted-foreground">{filters.from} through {filters.to}</p></div>
                    {rows.length === 0 ? <p className="px-5 py-14 text-center text-sm text-muted-foreground">There are no approved trips in this period.</p> : <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm"><thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Driver</th><th className="px-5 py-3 font-medium">Approved trips</th><th className="px-5 py-3 text-right font-medium">Pay total</th></tr></thead>
                            <tbody className="divide-y">{rows.map((row) => <tr key={row.driver_id}><td className="px-5 py-4 font-medium">{row.driver.name}</td><td className="px-5 py-4">{row.trip_count}</td><td className="px-5 py-4 text-right font-semibold">{money(row.total_pay)}</td></tr>)}</tbody>
                        </table>
                    </div>}
                </section>
            </div>
        </>
    );
}

function SummaryCard({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
    return <article className="flex items-center justify-between rounded-xl border bg-card p-5 shadow-sm"><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div><span className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">{icon}</span></article>;
}

Payroll.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, { title: 'Payroll', href: index() }] };
