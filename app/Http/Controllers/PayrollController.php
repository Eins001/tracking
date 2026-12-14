<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Trip;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PayrollController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('view-payroll');

        $validated = $request->validate([
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date', 'after_or_equal:from'],
        ]);

        $from = $validated['from'] ?? now()->startOfMonth()->toDateString();
        $to = $validated['to'] ?? now()->endOfMonth()->toDateString();
        $query = Trip::query()
            ->whereNotNull('approved_at')
            ->whereBetween('scheduled_at', [$from.' 00:00:00', $to.' 23:59:59']);

        if ($request->user()->hasRole(UserRole::Driver)) {
            $query->where('driver_id', $request->user()->id);
        }

        $rows = $query
            ->selectRaw('driver_id, COUNT(*) as trip_count, SUM(driver_pay) as total_pay')
            ->with('driver:id,name')
            ->groupBy('driver_id')
            ->orderBy('driver_id')
            ->get();

        return Inertia::render('payroll/index', [
            'rows' => $rows,
            'filters' => ['from' => $from, 'to' => $to],
            'totalPay' => $rows->sum('total_pay'),
            'totalTrips' => $rows->sum('trip_count'),
            'isDriver' => $request->user()->hasRole(UserRole::Driver),
        ]);
    }
}
