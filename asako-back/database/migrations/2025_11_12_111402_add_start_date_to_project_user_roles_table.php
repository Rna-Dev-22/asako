<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Support;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up()
    {
        Schema::table('project_user_roles', function (Blueprint $table) {
            $table->date('start_date')->nullable()->after('status');
        });
    }

    public function down()
    {
        Schema::table('project_user_roles', function (Blueprint $table) {
            $table->dropColumn('start_date');
        });
    }
};