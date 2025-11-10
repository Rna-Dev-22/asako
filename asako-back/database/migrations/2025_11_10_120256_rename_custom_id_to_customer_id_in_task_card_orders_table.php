<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class RenameCustomIdToCustomerIdInTaskCardOrdersTable extends Migration
{

    public function up(): void
    {
        DB::statement('ALTER TABLE task_card_orders DROP FOREIGN KEY task_card_orders_custom_id_foreign');
        DB::statement('ALTER TABLE task_card_orders CHANGE custom_id customer_id BIGINT(20) UNSIGNED NULL DEFAULT NULL');
        DB::statement('ALTER TABLE task_card_orders
            ADD CONSTRAINT task_card_orders_customer_id_foreign
            FOREIGN KEY (customer_id) REFERENCES users(id)
            ON DELETE SET NULL
            ON UPDATE CASCADE');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE task_card_orders DROP FOREIGN KEY task_card_orders_customer_id_foreign');
        DB::statement('ALTER TABLE task_card_orders CHANGE customer_id custom_id BIGINT(20) UNSIGNED NULL DEFAULT NULL');
        DB::statement('ALTER TABLE task_card_orders
            ADD CONSTRAINT task_card_orders_custom_id_foreign
            FOREIGN KEY (custom_id) REFERENCES users(id)
            ON DELETE SET NULL
            ON UPDATE CASCADE');
    }


}
