import { Form, Head } from '@inertiajs/react';
import { ShieldCheck, UserPlus } from 'lucide-react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { index, store, update } from '@/routes/staff';

type StaffUser = { id: number; name: string; email: string; role: string; created_at: string };
type RoleOption = { value: string; label: string };
type Props = { staff: { data: StaffUser[] }; roles: RoleOption[] };

const inputClass = 'w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';

export default function Staff({ staff, roles }: Props) {
    return (
        <>
            <Head title="Staff access" />
            <div className="space-y-6 p-4 md:p-8">
                <Heading title="Staff & access" description="Create company accounts and assign least-privilege system roles." />
                <section className="rounded-xl border bg-card p-5 shadow-sm">
                    <div className="mb-5 flex items-center gap-3"><span className="rounded-lg bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><UserPlus className="size-5" /></span><div><h2 className="font-semibold">Create account</h2><p className="text-sm text-muted-foreground">Share the initial password securely with the staff member.</p></div></div>
                    <Form {...store.form()} className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                        {({ errors, processing }) => <>
                            <Field label="Full name" error={errors.name}><input className={inputClass} name="name" required /></Field>
                            <Field label="Email" error={errors.email}><input className={inputClass} name="email" type="email" required /></Field>
                            <Field label="Role" error={errors.role}><select className={inputClass} name="role" defaultValue="driver">{roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}</select></Field>
                            <Field label="Initial password" error={errors.password}><input className={inputClass} name="password" type="password" minLength={8} required /></Field>
                            <Field label="Confirm password" error={errors.password}><input className={inputClass} name="password_confirmation" type="password" minLength={8} required /></Field>
                            <div className="flex items-end md:col-span-2 xl:col-span-5"><Button disabled={processing}>{processing ? 'Creating…' : 'Create staff account'}</Button></div>
                        </>}
                    </Form>
                </section>
                <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="flex items-center gap-3 border-b px-5 py-4"><ShieldCheck className="size-5 text-emerald-700 dark:text-emerald-300" /><div><h2 className="font-semibold">Registered staff</h2><p className="text-sm text-muted-foreground">Role changes take effect on the next request.</p></div></div>
                    <div className="divide-y">{staff.data.map((person) => <Form key={person.id} {...update.form(person.id)} className="grid gap-3 p-4 md:grid-cols-[1fr_1.2fr_1fr_auto] md:items-end">
                        {({ errors, processing }) => <>
                            <Field label="Name" error={errors.name}><input className={inputClass} name="name" defaultValue={person.name} required /></Field>
                            <Field label="Email" error={errors.email}><input className={inputClass} name="email" type="email" defaultValue={person.email} required /></Field>
                            <Field label="Role" error={errors.role}><select className={inputClass} name="role" defaultValue={person.role}>{roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}</select></Field>
                            <Button variant="outline" disabled={processing}>{processing ? 'Saving…' : 'Update'}</Button>
                        </>}
                    </Form>)}</div>
                </section>
            </div>
        </>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return <label className="grid gap-1.5 text-sm font-medium">{label}{children}<InputError message={error} /></label>;
}

Staff.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, { title: 'Staff', href: index() }] };
