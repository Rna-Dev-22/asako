<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TrainingTypesSeeder extends Seeder
{
    public function run()
    {
        DB::table('training_types')->insert([
            ['nom_type' => 'en salle', 'created_at' => now(), 'updated_at' => now()],
            ['nom_type' => 'en ligne', 'created_at' => now(), 'updated_at' => now()],
            ['nom_type' => 'à domicile', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}
