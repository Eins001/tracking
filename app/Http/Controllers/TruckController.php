<?php

namespace App\Http\Controllers;

use App\Models\Truck;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TruckController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('manage-master-data');

        return Inertia::render('trucks/index', [
            'trucks' => Truck::query()->withCount('trips')->orderBy('plate_number')->paginate(15),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('manage-master-data');

        Truck::query()->create($this->validated($request));

        return back()->with('success', 'Truck added.');
    }

    public function update(Request $request, Truck $truck): RedirectResponse
    {
        Gate::authorize('manage-master-data');

        $truck->update($this->validated($request, $truck));

        return back()->with('success', 'Truck updated.');
    }

    public function destroy(Truck $truck): RedirectResponse
    {
        Gate::authorize('manage-master-data');
        abort_if($truck->trips()->exists(), 422, 'Trucks with trip history cannot be deleted.');

        $truck->delete();

        return back()->with('success', 'Truck deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?Truck $truck = null): array
    {
        return $request->validate([
            'plate_number' => ['required', 'string', 'max:30', Rule::unique('trucks', 'plate_number')->ignore($truck?->id)],
            'make' => ['nullable', 'string', 'max:100'],
            'model' => ['nullable', 'string', 'max:100'],
            'capacity_tons' => ['nullable', 'numeric', 'gt:0', 'max:999999.99'],
            'status' => ['required', Rule::in(['active', 'maintenance', 'inactive'])],
        ]);
    }
}
