<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OffersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        DB::table('offers')->insert([
            ['id' => 1, 'title' => 'Mini'],
            ['id' => 2, 'title' => 'Premium'],
            ['id' => 3, 'title' => 'Max'],
        ]);
    }
}
