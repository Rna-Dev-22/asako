<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class UpdateEmailUniqueOnShopClientsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up(): void
    {
        $duplicates = DB::table('shop_clients')
            ->select('email', DB::raw('COUNT(*) as total'))
            ->whereNotNull('email')
            ->groupBy('email')
            ->having('total', '>', 1)
            ->get();

        foreach ($duplicates as $dup) {
            $toDelete = DB::table('shop_clients')
                ->where('email', $dup->email)
                ->orderBy('id', 'asc')
                ->skip(1) 
                ->take(PHP_INT_MAX)
                ->pluck('id');

            if ($toDelete->isNotEmpty()) {
                DB::table('shop_clients')->whereIn('id', $toDelete)->delete();
            }
        }

        Schema::table('shop_clients', function (Blueprint $table) {
            $table->unique('email');
        });
    }

    public function down(): void
    {
        Schema::table('shop_clients', function (Blueprint $table) {
            $table->dropUnique(['email']);
        });
    }
}
