<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class UpdateUniqueMailConstraintOnUsersTable extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique('users_mail_unique');
        });
        Schema::table('users', function (Blueprint $table) {
            DB::statement("
                ALTER TABLE users
                ADD COLUMN mail_active VARCHAR(35)
                GENERATED ALWAYS AS (
                    CASE WHEN deleted_at IS NULL THEN mail ELSE NULL END
                ) STORED
            ");
        });
        Schema::table('users', function (Blueprint $table) {
            $table->unique('mail_active', 'users_mail_active_unique');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique('users_mail_active_unique');
        });
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('mail_active');
        });
        Schema::table('users', function (Blueprint $table) {
            $table->unique('mail', 'users_mail_unique');
        });
    }
}
