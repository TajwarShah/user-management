<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            ['first_name' => 'Ana',      'last_name' => 'Morales',   'email' => 'ana.morales@example.com',    'gender' => 'female', 'telephone' => '+34 600 111 222', 'age' => 29],
            ['first_name' => 'Liam',     'last_name' => 'Carter',    'email' => 'liam.carter@example.com',    'gender' => 'male',   'telephone' => '+1 305 555 0142', 'age' => 41],
            ['first_name' => 'Sofia',    'last_name' => 'Rossi',     'email' => 'sofia.rossi@example.com',    'gender' => 'female', 'telephone' => null,              'age' => 35],
            ['first_name' => 'Noah',     'last_name' => 'Schmidt',   'email' => 'noah.schmidt@example.com',   'gender' => 'male',   'telephone' => '+49 30 5550 199', 'age' => 52],
            ['first_name' => 'Aiko',     'last_name' => 'Tanaka',    'email' => 'aiko.tanaka@example.com',    'gender' => 'female', 'telephone' => '+81 3 5550 1234', 'age' => 24],
            ['first_name' => 'Mateo',    'last_name' => 'Fernandez', 'email' => 'mateo.fernandez@example.com', 'gender' => 'male',  'telephone' => '+54 11 5550 7788', 'age' => 33],
            ['first_name' => 'Riley',    'last_name' => 'Morgan',    'email' => 'riley.morgan@example.com',   'gender' => 'other',  'telephone' => null,              'age' => 27],
            ['first_name' => 'Chloe',    'last_name' => 'Dubois',    'email' => 'chloe.dubois@example.com',   'gender' => 'female', 'telephone' => '+33 1 55 50 12 34', 'age' => 46],
            ['first_name' => 'Omar',     'last_name' => 'Haddad',    'email' => 'omar.haddad@example.com',    'gender' => 'male',   'telephone' => '+971 4 555 0101', 'age' => 38],
            ['first_name' => 'Grace',    'last_name' => 'Okafor',    'email' => 'grace.okafor@example.com',   'gender' => 'female', 'telephone' => '+234 1 555 0167', 'age' => 31],
            ['first_name' => 'Ethan',    'last_name' => 'Walker',    'email' => 'ethan.walker@example.com',   'gender' => 'male',   'telephone' => null,              'age' => 19],
            ['first_name' => 'Isabella', 'last_name' => 'Costa',     'email' => 'isabella.costa@example.com', 'gender' => 'female', 'telephone' => '+55 11 5550 4321', 'age' => 58],
        ];

        // Skip emails that already exist so the seeder is safe to run more than once.
        $table    = $this->db->table('user');
        $existing = array_column($table->select('email')->get()->getResultArray(), 'email');
        $missing  = array_values(array_filter(
            $users,
            static fn (array $user): bool => ! in_array($user['email'], $existing, true),
        ));

        if ($missing !== []) {
            $this->db->table('user')->insertBatch($missing);
        }
    }
}
