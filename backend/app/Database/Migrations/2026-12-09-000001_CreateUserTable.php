<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateUserTable extends Migration
{
    public function up(): void
    {
        $this->forge->addField([
            'id' => [
                'type'           => 'INT',
                'unsigned'       => true,
                'auto_increment' => true,
            ],
            'first_name' => [
                'type'       => 'VARCHAR',
                'constraint' => 100,
            ],
            'last_name' => [
                'type'       => 'VARCHAR',
                'constraint' => 100,
            ],
            'email' => [
                'type'       => 'VARCHAR',
                'constraint' => 254,
            ],
            'gender' => [
                'type'       => 'VARCHAR',
                'constraint' => 10,
            ],
            'telephone' => [
                'type'       => 'VARCHAR',
                'constraint' => 30,
                'null'       => true,
            ],
            'age' => [
                'type'     => 'TINYINT',
                'unsigned' => true,
            ],
        ]);

        $this->forge->addPrimaryKey('id');
        // The unique index is the real guarantee of email uniqueness; the
        // is_unique validation rule only exists to produce a friendly 422.
        $this->forge->addUniqueKey('email', 'uq_user_email');

        // InnoDB is stated explicitly on MySQL: some local setups (WAMP) still
        // default to MyISAM, which has no transactions and a shorter index key
        // limit. Other drivers (SQLite in the test suite) have no engine option.
        $attributes = $this->db->DBDriver === 'MySQLi' ? ['ENGINE' => 'InnoDB'] : [];

        $this->forge->createTable('user', false, $attributes);
    }

    public function down(): void
    {
        $this->forge->dropTable('user', true);
    }
}
