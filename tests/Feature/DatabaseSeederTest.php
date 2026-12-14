<?php

use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Hash;

test('local database seeding creates repeatable accounts for each demo role', function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    $accounts = [
        'test@example.com' => UserRole::Admin,
        'manager@example.com' => UserRole::Manager,
        'dispatcher@example.com' => UserRole::Dispatcher,
        'driver@example.com' => UserRole::Driver,
    ];

    foreach ($accounts as $email => $role) {
        $this->assertDatabaseHas('users', ['email' => $email, 'role' => $role->value]);
        expect(Hash::check('password', User::query()->where('email', $email)->value('password')))->toBeTrue();
    }
});

test('database seeding skips demo accounts outside local and testing environments', function () {
    $this->app->detectEnvironment(fn () => 'production');

    $this->app->make(DatabaseSeeder::class)->run();

    $this->assertDatabaseMissing('users', ['email' => 'test@example.com']);
});
