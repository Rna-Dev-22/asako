<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class UpdateUniqueConstraintOnProductsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('ALTER TABLE `products` DROP INDEX `unique_project_name_per_project`');

        DB::statement("
            ALTER TABLE `products`
            ADD COLUMN `unique_name_active` VARCHAR(100)
            GENERATED ALWAYS AS (
                CASE WHEN delete_at IS NULL THEN name ELSE NULL END
            ) VIRTUAL
        ");

        DB::statement("
            CREATE UNIQUE INDEX `unique_project_name_active`
            ON `products` (`project_id`, `unique_name_active`);
        ");
    }

    public function down()
    {
        DB::statement('DROP INDEX `unique_project_name_active` ON `products`');
        DB::statement('ALTER TABLE `products` DROP COLUMN `unique_name_active`');
        DB::statement('ALTER TABLE `products` ADD UNIQUE `unique_project_name_per_project` (`project_id`, `name`)');
    }

}
