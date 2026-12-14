import { Link } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { Banknote, Building2, ClipboardList, FileText, LayoutGrid, ShieldCheck, Truck } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as clientsIndex } from '@/routes/clients';
import { index as invoicesIndex } from '@/routes/invoices';
import { index as payrollIndex } from '@/routes/payroll';
import { index as staffIndex } from '@/routes/staff';
import { index as tripsIndex } from '@/routes/trips';
import { index as trucksIndex } from '@/routes/trucks';
import type { NavItem } from '@/types';

type PageProps = { auth: { user: { role: string } } };

export function AppSidebar() {
    const { auth } = usePage<PageProps>().props;
    const role = auth.user.role;
    const mainNavItems: NavItem[] = [
        { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
        { title: 'Trips', href: tripsIndex(), icon: ClipboardList },
        ...(role === 'admin' || role === 'manager'
            ? [
                  { title: 'Clients', href: clientsIndex(), icon: Building2 },
                  { title: 'Fleet', href: trucksIndex(), icon: Truck },
                  { title: 'Invoices', href: invoicesIndex(), icon: FileText },
                  { title: 'Payroll', href: payrollIndex(), icon: Banknote },
              ]
            : role === 'driver'
              ? [{ title: 'My payroll', href: payrollIndex(), icon: Banknote }]
              : []),
        ...(role === 'admin' ? [{ title: 'Staff & access', href: staffIndex(), icon: ShieldCheck }] : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
