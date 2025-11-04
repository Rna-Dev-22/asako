<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use App\Models\UserCustom;
use App\Models\User;

class UpdateCustomToCustomer extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::table('users')
            ->where('role', 'custom')
            ->update(['role' => User::ROLE_CUSTOMER]);
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::table('users')
            ->where('role', User::ROLE_CUSTOMER)
            ->update(['role' => 'custome']);
    }
}
