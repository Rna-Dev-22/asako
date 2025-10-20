<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class AddUidToPasswordResetsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::table('password_resets', function (Blueprint $table) {
            if (!Schema::hasColumn('password_resets', 'uid')) {
                $table->string('uid')->nullable()->after('user_id');
            }
        });

        DB::table('password_resets')
            ->whereNull('uid')
            ->orWhere('uid', '')
            ->update(['uid' => DB::raw('(UUID())')]);

        Schema::table('password_resets', function (Blueprint $table) {
            $table->unique('uid', 'password_resets_uid_unique');
        });
    }

    public function down(): void
    {
        Schema::table('password_resets', function (Blueprint $table) {
            $table->dropUnique(['uid']);
            $table->dropColumn('uid');
        });
    }
}

