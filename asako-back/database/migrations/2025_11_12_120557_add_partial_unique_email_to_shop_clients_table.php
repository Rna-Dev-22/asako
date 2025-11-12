<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddPartialUniqueEmailToShopClientsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::table('shop_clients', function (Blueprint $table) {
            $table->dropUnique('shop_clients_email_unique');
        });

        Schema::table('shop_clients', function (Blueprint $table) {
            DB::statement('ALTER TABLE shop_clients ADD COLUMN email_not_deleted varchar(150) GENERATED ALWAYS AS (CASE WHEN deleted_at IS NULL THEN email ELSE NULL END) STORED;');
        });

        Schema::table('shop_clients', function (Blueprint $table) {
            $table->unique('email_not_deleted', 'unique_email_not_deleted');
        });
    }

    public function down(): void
    {
        Schema::table('shop_clients', function (Blueprint $table) {
            $table->dropUnique('unique_email_not_deleted');
            $table->dropColumn('email_not_deleted');

            $table->unique('email', 'shop_clients_email_unique');
        });
    }
}
