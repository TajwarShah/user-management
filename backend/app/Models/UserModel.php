<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * Persistence for the `user` table. Input validation is done at the HTTP
 * boundary (see App\Validation\UserRules), so the model stays a thin,
 * reusable gateway on top of the Query Builder.
 */
class UserModel extends Model
{
    protected $table         = 'user';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $allowedFields = [
        'first_name',
        'last_name',
        'email',
        'gender',
        'telephone',
        'age',
    ];

    // The table has exactly the columns the specification asks for.
    protected $useTimestamps = false;

    // Keeps JSON types stable (MySQLi would otherwise return numbers as strings).
    protected array $casts = [
        'id'  => 'int',
        'age' => 'int',
    ];
}
