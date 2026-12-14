<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'trip_number',
    'client_id',
    'driver_id',
    'truck_id',
    'assigned_by',
    'origin',
    'destination',
    'distance_km',
    'driver_pay',
    'client_rate_per_km',
    'status',
    'scheduled_at',
    'delivered_at',
    'proof_of_delivery_path',
    'approved_by',
    'approved_at',
])]
class Trip extends Model
{
    protected $hidden = ['proof_of_delivery_path'];

    protected function casts(): array
    {
        return [
            'distance_km' => 'decimal:2',
            'driver_pay' => 'decimal:2',
            'client_rate_per_km' => 'decimal:2',
            'scheduled_at' => 'datetime',
            'delivered_at' => 'datetime',
            'approved_at' => 'datetime',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function driver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    public function truck(): BelongsTo
    {
        return $this->belongsTo(Truck::class);
    }

    public function assigner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function invoice(): HasOne
    {
        return $this->hasOne(Invoice::class);
    }
}
