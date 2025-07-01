<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProfilAndRoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        DB::table('roles')->insertOrIgnore([
            ['name' => 'Formateur'],
        ]);

        DB::table('profils')->insertOrIgnore([
            ['id' => 3, 'name' => 'Personnel Administratif'],
        ]);
    }
}