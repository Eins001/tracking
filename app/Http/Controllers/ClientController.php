<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ClientController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('manage-master-data');

        return Inertia::render('clients/index', [
            'clients' => Client::query()->withCount('trips')->orderBy('name')->paginate(15),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('manage-master-data');

        Client::query()->create($this->validated($request));

        return back()->with('success', 'Client added.');
    }

    public function update(Request $request, Client $client): RedirectResponse
    {
        Gate::authorize('manage-master-data');

        $client->update($this->validated($request));

        return back()->with('success', 'Client updated.');
    }

    public function destroy(Client $client): RedirectResponse
    {
        Gate::authorize('manage-master-data');
        abort_if($client->trips()->exists(), 422, 'Clients with trip history cannot be deleted. Deactivate the client instead.');

        $client->delete();

        return back()->with('success', 'Client deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'contact_name' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:2000'],
            'rate_per_km' => ['required', 'numeric', 'gte:0', 'max:99999999.99'],
            'is_active' => ['required', 'boolean'],
        ]);
    }
}
