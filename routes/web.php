<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\PayrollController;
use App\Http\Controllers\StaffController;
use App\Http\Controllers\TripController;
use App\Http\Controllers\TruckController;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::get('trips', [TripController::class, 'index'])->name('trips.index');
    Route::post('trips', [TripController::class, 'store'])->name('trips.store')->middleware('can:manage-tms');
    Route::patch('trips/{trip}/status', [TripController::class, 'updateStatus'])->name('trips.status')->middleware('can:manage-tms');
    Route::post('trips/{trip}/complete', [TripController::class, 'complete'])->name('trips.complete');
    Route::post('trips/{trip}/approve', [TripController::class, 'approve'])->name('trips.approve')->middleware('can:review-trips');
    Route::get('trips/{trip}/proof', [TripController::class, 'proof'])->name('trips.proof');

    Route::get('clients', [ClientController::class, 'index'])->name('clients.index')->middleware('can:manage-master-data');
    Route::post('clients', [ClientController::class, 'store'])->name('clients.store')->middleware('can:manage-master-data');
    Route::put('clients/{client}', [ClientController::class, 'update'])->name('clients.update')->middleware('can:manage-master-data');
    Route::delete('clients/{client}', [ClientController::class, 'destroy'])->name('clients.destroy')->middleware('can:manage-master-data');

    Route::get('trucks', [TruckController::class, 'index'])->name('trucks.index')->middleware('can:manage-master-data');
    Route::post('trucks', [TruckController::class, 'store'])->name('trucks.store')->middleware('can:manage-master-data');
    Route::put('trucks/{truck}', [TruckController::class, 'update'])->name('trucks.update')->middleware('can:manage-master-data');
    Route::delete('trucks/{truck}', [TruckController::class, 'destroy'])->name('trucks.destroy')->middleware('can:manage-master-data');

    Route::get('staff', [StaffController::class, 'index'])->name('staff.index')->middleware('can:manage-users');
    Route::post('staff', [StaffController::class, 'store'])->name('staff.store')->middleware('can:manage-users');
    Route::put('staff/{user}', [StaffController::class, 'update'])->name('staff.update')->middleware('can:manage-users');

    Route::get('invoices', [InvoiceController::class, 'index'])->name('invoices.index')->middleware('can:manage-master-data');
    Route::patch('invoices/{invoice}/status', [InvoiceController::class, 'updateStatus'])->name('invoices.status')->middleware('can:manage-master-data');

    Route::get('payroll', [PayrollController::class, 'index'])->name('payroll.index');
});

require __DIR__.'/settings.php';
