<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RemunerationTypeSeeder extends Seeder
{
    public function run()
    {
        DB::table('remuneration_type')->insert([
            ['name' => 'fixe', 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'variable', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}
