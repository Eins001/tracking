<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use App\Enums\UserRole;
use App\Models\User;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('tms:make-admin {email}', function (string $email) {
    $user = User::query()->where('email', $email)->firstOrFail();
    $user->forceFill(['role' => UserRole::Admin])->save();

    $this->info("{$user->email} is now an administrator.");
})->purpose('Promote an existing account to TMS administrator');
