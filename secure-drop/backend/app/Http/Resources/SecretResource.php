<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * SecretResource transforms Secret model into API response.
 *
 * @property string $id
 * @property string $text
 * @property int $remaining_views
 * @property int $max_views
 * @property string|null $expires_at
 */
class SecretResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'text' => $this->text,
            'remainingViews' => $this->remaining_views,
            'maxViews' => $this->max_views,
            'expiresAt' => $this->expires_at,
        ];
    }
}
