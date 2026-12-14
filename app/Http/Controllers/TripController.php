<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Trip;
use App\Models\Truck;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Inertia\Inertia;
use Inertia\Response;

class TripController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $query = Trip::query()->with([
            'client:id,name,rate_per_km',
            'driver:id,name',
            'truck:id,plate_number',
            'invoice:id,trip_id,invoice_number,status,amount',
        ]);

        if ($user->hasRole(UserRole::Driver)) {
            $query->whereBelongsTo($user, 'driver');
        }

        $trips = $query->latest('scheduled_at')->paginate(12)->withQueryString();
        $trips->through(function (Trip $trip): Trip {
            $trip->setAttribute('proof_available', filled($trip->proof_of_delivery_path));

            return $trip;
        });

        return Inertia::render('trips/index', [
            'trips' => $trips,
            'clients' => Gate::allows('manage-tms')
                ? Client::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'rate_per_km'])
                : [],
            'drivers' => Gate::allows('manage-tms')
                ? User::query()->where('role', UserRole::Driver->value)->orderBy('name')->get(['id', 'name'])
                : [],
            'trucks' => Gate::allows('manage-tms')
                ? Truck::query()->where('status', 'active')->orderBy('plate_number')->get(['id', 'plate_number'])
                : [],
            'canManageTrips' => Gate::allows('manage-tms'),
            'canReviewTrips' => Gate::allows('review-trips'),
            'canCompleteTrips' => $user->hasRole(UserRole::Driver),
            'canViewProof' => $user->hasRole(UserRole::Admin, UserRole::Manager, UserRole::Driver),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('manage-tms');

        $validated = $request->validate([
            'client_id' => ['required', 'integer', Rule::exists('clients', 'id')->where('is_active', true)],
            'driver_id' => ['required', 'integer', Rule::exists('users', 'id')->where('role', UserRole::Driver->value)],
            'truck_id' => ['required', 'integer', Rule::exists('trucks', 'id')->where('status', 'active')],
            'origin' => ['required', 'string', 'max:255'],
            'destination' => ['required', 'string', 'max:255'],
            'distance_km' => ['required', 'numeric', 'gt:0', 'max:99999999.99'],
            'driver_pay' => ['required', 'numeric', 'gte:0', 'max:99999999.99'],
            'scheduled_at' => ['required', 'date'],
        ]);

        $client = Client::query()->findOrFail($validated['client_id']);

        DB::transaction(function () use ($validated, $client, $request): void {
            $trip = Trip::query()->create([
                ...$validated,
                'trip_number' => 'TRP-'.now()->format('Ymd').'-'.Str::upper(Str::random(6)),
                'assigned_by' => $request->user()->id,
                'client_rate_per_km' => $client->rate_per_km,
                'status' => 'pending',
            ]);

        });

        return to_route('trips.index')->with('success', 'Trip assigned successfully.');
    }

    public function updateStatus(Request $request, Trip $trip): RedirectResponse
    {
        Gate::authorize('manage-tms');

        $validated = $request->validate([
            'status' => ['required', Rule::in(['ongoing', 'cancelled'])],
        ]);

        abort_unless(in_array($trip->status, ['pending', 'ongoing'], true), 422);

        $trip->update(['status' => $validated['status']]);

        return back()->with('success', 'Trip status updated.');
    }

    public function complete(Request $request, Trip $trip): RedirectResponse
    {
        abort_unless($request->user()->hasRole(UserRole::Driver) && $trip->driver_id === $request->user()->id, 403);
        abort_unless($trip->status === 'ongoing', 422);

        $validated = $request->validate([
            'proof_of_delivery' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:10240'],
        ]);

        $path = $validated['proof_of_delivery']->store('proof-of-delivery', 'local');

        $trip->update([
            'status' => 'completed',
            'delivered_at' => now(),
            'proof_of_delivery_path' => $path,
        ]);

        return back()->with('success', 'Trip completion submitted for review.');
    }

    public function approve(Trip $trip): RedirectResponse
    {
        Gate::authorize('review-trips');
        abort_unless($trip->status === 'completed' && $trip->approved_at === null, 422);

        DB::transaction(function () use ($trip): void {
            $trip->update([
                'approved_by' => auth()->id(),
                'approved_at' => now(),
            ]);

            Invoice::query()->create([
                'invoice_number' => 'INV-'.now()->format('Y').'-'.str_pad((string) $trip->id, 6, '0', STR_PAD_LEFT),
                'trip_id' => $trip->id,
                'client_id' => $trip->client_id,
                'amount' => round((float) $trip->distance_km * (float) $trip->client_rate_per_km, 2),
                'status' => 'draft',
            ]);
        });

        return back()->with('success', 'Trip approved and invoice generated.');
    }

    public function proof(Request $request, Trip $trip): StreamedResponse
    {
        $user = $request->user();
        abort_unless(
            $user->hasRole(UserRole::Admin, UserRole::Manager)
                || ($user->hasRole(UserRole::Driver) && $trip->driver_id === $user->id),
            403,
        );
        abort_if($trip->proof_of_delivery_path === null, 404);

        return Storage::disk('local')->download(
            $trip->proof_of_delivery_path,
            $trip->trip_number.'-proof.'.pathinfo($trip->proof_of_delivery_path, PATHINFO_EXTENSION),
        );
    }
}
