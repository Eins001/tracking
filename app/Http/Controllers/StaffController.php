<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('manage-users');

        return Inertia::render('staff/index', [
            'staff' => User::query()
                ->whereIn('role', UserRole::values())
                ->orderBy('name')
                ->paginate(15),
            'roles' => collect(UserRole::cases())->map(fn (UserRole $role) => [
                'value' => $role->value,
                'label' => $role->label(),
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('manage-users');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::enum(UserRole::class)],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        User::query()->create($validated);

        return back()->with('success', 'Staff account created.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('manage-users');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['required', Rule::enum(UserRole::class)],
        ]);

        abort_if($user->is($request->user()) && $validated['role'] !== UserRole::Admin->value, 422, 'You cannot remove your own administrator role.');
        abort_if(
            $user->role === UserRole::Admin
                && $validated['role'] !== UserRole::Admin->value
                && User::query()->where('role', UserRole::Admin->value)->count() === 1,
            422,
            'At least one administrator account must remain.',
        );

        $user->update($validated);

        return back()->with('success', 'Staff account updated.');
    }
}
