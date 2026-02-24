<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * StoreSecretRequest validates incoming requests to create secrets.
 *
 * @property string $text The secret text to store (required)
 * @property int|null $ttlSeconds Time-to-live in seconds (optional)
 * @property int|null $maxViews Maximum number of views (optional, default 1)
 */
class StoreSecretRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array|string>
     */
    public function rules(): array
    {
        return [
            'text' => 'required|string|max:10000',
            'ttlSeconds' => 'nullable|integer|min:1|max:2592000', // max 30 days
            'maxViews' => 'nullable|integer|min:1|max:100',
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'text.required' => 'The secret text is required.',
            'text.max' => 'The secret text must not exceed 10000 characters.',
            'ttlSeconds.min' => 'TTL must be at least 1 second.',
            'ttlSeconds.max' => 'TTL must not exceed 30 days (2592000 seconds).',
            'maxViews.min' => 'Max views must be at least 1.',
            'maxViews.max' => 'Max views must not exceed 100.',
        ];
    }
}
