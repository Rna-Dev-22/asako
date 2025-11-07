<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddCustomTokenExpiresAtToUsersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('custom_token_expires_at')->nullable()->after('custom_token');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
        public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('custom_token_expires_at');
        });
    }
}
