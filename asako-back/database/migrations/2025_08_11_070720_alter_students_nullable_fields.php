<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn(['phone', 'email', 'remark']);
        });

        Schema::table('students', function (Blueprint $table) {
            $table->string('phone', 50)->nullable();
            $table->string('email', 255)->nullable();
            $table->text('remark')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn(['phone', 'email', 'remark']);
        });

        Schema::table('students', function (Blueprint $table) {
            $table->string('phone', 50)->default('');
            $table->string('email', 255)->default('');
            $table->text('remark')->default('');
        });
    }
};
