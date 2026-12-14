<?php

use App\Enums\UserRole;
use App\Models\Client;
use App\Models\Trip;
use App\Models\Truck;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('assigned drivers can download proof of delivery but other drivers cannot', function () {
    Storage::fake('local');
    $assignedDriver = User::factory()->create(['role' => UserRole::Driver]);
    $otherDriver = User::factory()->create(['role' => UserRole::Driver]);
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    $client = Client::query()->create(['name' => 'Northwind', 'rate_per_km' => 12.50]);
    $truck = Truck::query()->create(['plate_number' => 'ABC-123', 'status' => 'active']);
    Storage::disk('local')->put('proof-of-delivery/delivery.pdf', 'delivery receipt');

    $trip = Trip::query()->create([
        'trip_number' => 'TRP-20261214-ABC123',
        'client_id' => $client->id,
        'driver_id' => $assignedDriver->id,
        'truck_id' => $truck->id,
        'assigned_by' => $admin->id,
        'origin' => 'Manila',
        'destination' => 'Cebu',
        'distance_km' => 100,
        'driver_pay' => 500,
        'client_rate_per_km' => 12.50,
        'status' => 'completed',
        'scheduled_at' => now(),
        'proof_of_delivery_path' => 'proof-of-delivery/delivery.pdf',
    ]);

    $this->actingAs($otherDriver)->get(route('trips.proof', $trip))->assertForbidden();
    $this->actingAs($assignedDriver)
        ->get(route('trips.proof', $trip))
        ->assertOk()
        ->assertDownload('TRP-20261214-ABC123-proof.pdf');
    $this->actingAs($admin)
        ->get(route('trips.proof', $trip))
        ->assertOk()
        ->assertDownload('TRP-20261214-ABC123-proof.pdf');
});

test('trip responses expose proof availability without exposing private storage paths', function () {
    Storage::fake('local');
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    $driver = User::factory()->create(['role' => UserRole::Driver]);
    $client = Client::query()->create(['name' => 'Northwind', 'rate_per_km' => 12.50]);
    $truck = Truck::query()->create(['plate_number' => 'ABC-123', 'status' => 'active']);

    Trip::query()->create([
        'trip_number' => 'TRP-20261214-ABC123',
        'client_id' => $client->id,
        'driver_id' => $driver->id,
        'truck_id' => $truck->id,
        'assigned_by' => $admin->id,
        'origin' => 'Manila',
        'destination' => 'Cebu',
        'distance_km' => 100,
        'driver_pay' => 500,
        'client_rate_per_km' => 12.50,
        'status' => 'completed',
        'scheduled_at' => now(),
        'proof_of_delivery_path' => 'proof-of-delivery/delivery.pdf',
    ]);

    $this->withoutVite()
        ->actingAs($admin)
        ->get(route('trips.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('trips/index')
            ->where('trips.data.0.proof_available', true)
            ->missing('trips.data.0.proof_of_delivery_path'));
});

test('approving a completed trip creates an invoice using its snapshotted client rate', function () {
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    $driver = User::factory()->create(['role' => UserRole::Driver]);
    $client = Client::query()->create(['name' => 'Northwind', 'rate_per_km' => 20]);
    $truck = Truck::query()->create(['plate_number' => 'ABC-123', 'status' => 'active']);
    $trip = Trip::query()->create([
        'trip_number' => 'TRP-20261214-ABC123',
        'client_id' => $client->id,
        'driver_id' => $driver->id,
        'truck_id' => $truck->id,
        'assigned_by' => $admin->id,
        'origin' => 'Manila',
        'destination' => 'Cebu',
        'distance_km' => 25,
        'driver_pay' => 500,
        'client_rate_per_km' => 16.75,
        'status' => 'completed',
        'scheduled_at' => now(),
    ]);

    $this->actingAs($admin)->post(route('trips.approve', $trip))->assertRedirect();

    $this->assertDatabaseHas('invoices', [
        'trip_id' => $trip->id,
        'client_id' => $client->id,
        'amount' => 418.75,
        'status' => 'draft',
    ]);
    $this->assertNotNull($trip->fresh()->approved_at);
});

test('dispatchers can assign a trip using the active client rate', function () {
    $dispatcher = User::factory()->create(['role' => UserRole::Dispatcher]);
    $driver = User::factory()->create(['role' => UserRole::Driver]);
    $client = Client::query()->create(['name' => 'Northwind', 'rate_per_km' => 16.75]);
    $truck = Truck::query()->create(['plate_number' => 'ABC-123', 'status' => 'active']);

    $this->actingAs($dispatcher)->post(route('trips.store'), [
        'client_id' => $client->id,
        'driver_id' => $driver->id,
        'truck_id' => $truck->id,
        'origin' => 'Manila',
        'destination' => 'Cebu',
        'distance_km' => 25,
        'driver_pay' => 500,
        'scheduled_at' => now()->addDay()->toDateTimeString(),
    ])->assertRedirect();

    $this->assertDatabaseHas('trips', [
        'client_id' => $client->id,
        'driver_id' => $driver->id,
        'truck_id' => $truck->id,
        'client_rate_per_km' => 16.75,
        'driver_pay' => 500,
        'status' => 'pending',
        'assigned_by' => $dispatcher->id,
    ]);
});

test('only the assigned driver can submit proof to complete a trip', function () {
    Storage::fake('local');
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    $driver = User::factory()->create(['role' => UserRole::Driver]);
    $otherDriver = User::factory()->create(['role' => UserRole::Driver]);
    $client = Client::query()->create(['name' => 'Northwind', 'rate_per_km' => 12.50]);
    $truck = Truck::query()->create(['plate_number' => 'ABC-123', 'status' => 'active']);
    $trip = Trip::query()->create([
        'trip_number' => 'TRP-20261214-ABC123',
        'client_id' => $client->id,
        'driver_id' => $driver->id,
        'truck_id' => $truck->id,
        'assigned_by' => $admin->id,
        'origin' => 'Manila',
        'destination' => 'Cebu',
        'distance_km' => 100,
        'driver_pay' => 500,
        'client_rate_per_km' => 12.50,
        'status' => 'ongoing',
        'scheduled_at' => now(),
    ]);

    $this->actingAs($otherDriver)->post(route('trips.complete', $trip), [
        'proof_of_delivery' => UploadedFile::fake()->create('delivery.pdf', 10, 'application/pdf'),
    ])->assertForbidden();

    $this->actingAs($driver)->post(route('trips.complete', $trip), [
        'proof_of_delivery' => UploadedFile::fake()->create('delivery.pdf', 10, 'application/pdf'),
    ])->assertRedirect();

    $trip->refresh();
    expect($trip->status)->toBe('completed')
        ->and($trip->proof_of_delivery_path)->not->toBeNull();
    Storage::disk('local')->assertExists($trip->proof_of_delivery_path);
});

test('administrator promotion is available through the command and the final administrator cannot be demoted', function () {
    $firstAdmin = User::factory()->create(['role' => UserRole::Admin]);
    $secondAdmin = User::factory()->create(['role' => UserRole::Driver]);

    $this->actingAs($firstAdmin)
        ->put(route('staff.update', $firstAdmin), [
            'name' => $firstAdmin->name,
            'email' => $firstAdmin->email,
            'role' => UserRole::Manager->value,
        ])
        ->assertStatus(422);

    $this->assertSame(UserRole::Admin, $firstAdmin->fresh()->role);

    $this->artisan('tms:make-admin', ['email' => $secondAdmin->email])->assertExitCode(0);
    $this->assertSame(UserRole::Admin, $secondAdmin->fresh()->role);
});
