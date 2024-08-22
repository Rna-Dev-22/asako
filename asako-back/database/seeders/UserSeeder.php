<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        DB::table('users')->insert([
            [
                'mail' => 'rnadev@yopmail.com', 
                'password' => Hash::make('12345678'), 
                'first_name' => 'Rna', 
                'last_name' => 'Dev',
                'contact' => json_encode(["main" => '0326613180', "secondary" => '0341545678']) 
            ]
        ]);
    }
}
