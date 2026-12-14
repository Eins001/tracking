<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('manage-master-data');

        return Inertia::render('invoices/index', [
            'invoices' => Invoice::query()
                ->with(['client:id,name', 'trip:id,trip_number,distance_km,origin,destination'])
                ->latest()
                ->paginate(15),
        ]);
    }

    public function updateStatus(Request $request, Invoice $invoice): RedirectResponse
    {
        Gate::authorize('manage-master-data');

        $validated = $request->validate([
            'status' => ['required', Rule::in(['issued', 'paid'])],
        ]);

        if ($validated['status'] === 'issued' && $invoice->status === 'draft') {
            $invoice->update(['status' => 'issued', 'issued_at' => now()]);
        } elseif ($validated['status'] === 'paid' && $invoice->status === 'issued') {
            $invoice->update(['status' => 'paid', 'paid_at' => now()]);
        } else {
            abort(422, 'Invoice status transition is not allowed.');
        }

        return back()->with('success', 'Invoice status updated.');
    }
}
