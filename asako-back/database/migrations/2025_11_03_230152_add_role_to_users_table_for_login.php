<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddRoleToUsersTableForLogin extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 50)->nullable()->after('password');
        });

        $users = DB::table('users')->get();

        foreach ($users as $user) {
            $role = 'custom'; 

            if ($user->contact) {
                $isJson = json_decode($user->contact, true);
                if (json_last_error() === JSON_ERROR_NONE && is_array($isJson) && isset($isJson['phone'])) {
                    $role = 'admin';
                }
            }

            DB::table('users')
                ->where('id', $user->id)
                ->update(['role' => $role]);
        }
        DB::statement("ALTER TABLE `users` MODIFY `role` VARCHAR(50) NOT NULL");
    }

    public function down()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });
    }
}
