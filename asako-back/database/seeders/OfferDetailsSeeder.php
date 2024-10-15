<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OfferDetailsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        DB::table('offer_details')->insert([
            ['id' => 1, 'offer_id' => 1, 'label' => 'Limité à 5 membres'],
            ['id' => 2, 'offer_id' => 1, 'label' => '1 caisse'],
            ['id' => 3, 'offer_id' => 2, 'label' => 'Limité à 15 membres'],
            ['id' => 4, 'offer_id' => 2, 'label' => 'moins de 3 caisses'],
            ['id' => 5, 'offer_id' => 3, 'label' => 'Aucune limite de membre'],
            ['id' => 6, 'offer_id' => 3, 'label' => 'Aucune limite de caisse'],
        ]);
    }
}
