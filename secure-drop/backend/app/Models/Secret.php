<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $encrypted_text
 * @property int $max_views
 * @property int $remaining_views
 * @property Carbon|null $expires_at
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
class Secret extends Model
{
    use HasUuids;

    /**
     * The data type of the auto-incrementing ID.
     *
     * @var string
     */
    protected $keyType = 'string';

    /**
     * Indicates if the model's ID is auto-incrementing.
     *
     * @var bool
     */
    public $incrementing = false;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'encrypted_text',
        'max_views',
        'remaining_views',
        'expires_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    /**
     * Check if the secret has expired.
     */
    public function hasExpired(): bool
    {
        if ($this->expires_at === null) {
            return false;
        }

        return now()->isAfter($this->expires_at);
    }

    /**
     * Check if the secret has been exhausted.
     */
    public function isExhausted(): bool
    {
        return $this->remaining_views <= 0;
    }

    /**
     * Check if the secret is valid (not expired and not exhausted).
     */
    public function isValid(): bool
    {
        return ! $this->hasExpired() && ! $this->isExhausted();
    }
}
