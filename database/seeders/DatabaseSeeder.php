<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            $this->command?->warn('Demo accounts are only seeded in local and testing environments.');

            return;
        }

        $accounts = [
            ['name' => 'Test Administrator', 'email' => 'test@example.com', 'role' => UserRole::Admin],
            ['name' => 'Demo Manager', 'email' => 'manager@example.com', 'role' => UserRole::Manager],
            ['name' => 'Demo Dispatcher', 'email' => 'dispatcher@example.com', 'role' => UserRole::Dispatcher],
            ['name' => 'Demo Driver', 'email' => 'driver@example.com', 'role' => UserRole::Driver],
        ];

        foreach ($accounts as $account) {
            User::query()->firstOrCreate(
                ['email' => $account['email']],
                [
                    'name' => $account['name'],
                    'password' => 'password',
                    'email_verified_at' => now(),
                    'role' => $account['role'],
                ],
            );
        }
    }
}
