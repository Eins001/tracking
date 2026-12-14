<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Invoice;
use App\Models\Trip;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $trips = Trip::query();

        if ($user->hasRole(UserRole::Driver)) {
            $trips->whereBelongsTo($user, 'driver');
        }

        $recentTrips = (clone $trips)
            ->with(['client:id,name', 'driver:id,name', 'truck:id,plate_number'])
            ->latest('scheduled_at')
            ->limit(6)
            ->get([
                'id',
                'trip_number',
                'client_id',
                'driver_id',
                'truck_id',
                'origin',
                'destination',
                'status',
                'scheduled_at',
            ]);

        $stats = [
            'totalTrips' => (clone $trips)->count(),
            'pendingTrips' => (clone $trips)->where('status', 'pending')->count(),
            'ongoingTrips' => (clone $trips)->where('status', 'ongoing')->count(),
            'completedTrips' => (clone $trips)->where('status', 'completed')->count(),
            'payrollTotal' => $user->hasRole(UserRole::Driver)
                ? (clone $trips)->whereNotNull('approved_at')->sum('driver_pay')
                : null,
            'invoiceTotal' => $user->hasRole(UserRole::Admin, UserRole::Manager)
                ? Invoice::query()->sum('amount')
                : null,
            'unpaidInvoices' => $user->hasRole(UserRole::Admin, UserRole::Manager)
                ? Invoice::query()->whereIn('status', ['draft', 'issued'])->count()
                : null,
        ];

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentTrips' => $recentTrips,
        ]);
    }
}
