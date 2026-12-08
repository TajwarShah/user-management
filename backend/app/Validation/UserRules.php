<?php

namespace App\Validation;

/**
 * Validation rules for a USER payload, shared by create and update.
 *
 * PUT replaces the whole resource, so both operations require the same
 * fields; the only difference is that an update must ignore the user's own
 * row when checking that the email is unique.
 */
final class UserRules
{
    public const GENDERS = ['male', 'female', 'other'];

    public const FIELDS = ['first_name', 'last_name', 'email', 'gender', 'telephone', 'age'];

    /**
     * @return array<string, array{label: string, rules: string}>
     */
    public static function rules(?int $ignoreId = null): array
    {
        $unique = $ignoreId === null
            ? 'is_unique[user.email]'
            : "is_unique[user.email,id,{$ignoreId}]";

        return [
            'first_name' => [
                'label' => 'First name',
                'rules' => 'required|string|max_length[100]',
            ],
            'last_name' => [
                'label' => 'Last name',
                'rules' => 'required|string|max_length[100]',
            ],
            'email' => [
                'label' => 'Email',
                'rules' => "required|string|max_length[254]|valid_email|{$unique}",
            ],
            'gender' => [
                'label' => 'Gender',
                'rules' => 'required|in_list[' . implode(',', self::GENDERS) . ']',
            ],
            'telephone' => [
                'label' => 'Telephone',
                'rules' => 'permit_empty|string|max_length[30]|regex_match[/\A\+?[0-9 ().\-]{6,30}\z/]',
            ],
            'age' => [
                'label' => 'Age',
                'rules' => 'required|is_natural|less_than_equal_to[150]',
            ],
        ];
    }

    /**
     * @return array<string, array<string, string>>
     */
    public static function messages(): array
    {
        return [
            'email' => [
                'is_unique' => 'This email is already in use.',
            ],
            'telephone' => [
                'regex_match' => 'Telephone may only contain digits, spaces and + ( ) . - (6 to 30 characters).',
            ],
        ];
    }
}
