<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class ModifyTaskColumnIdNullableTaskCardIdOrdersTable extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE task_card_orders DROP FOREIGN KEY task_card_orders_task_card_id_foreign');

        DB::statement('ALTER TABLE task_card_orders MODIFY task_card_id BIGINT(20) UNSIGNED NULL');

        DB::statement('ALTER TABLE task_card_orders 
            ADD CONSTRAINT task_card_orders_task_card_id_foreign 
            FOREIGN KEY (task_card_id) REFERENCES task_cards(id) 
            ON DELETE SET NULL ON UPDATE CASCADE');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE task_card_orders DROP FOREIGN KEY task_card_orders_task_card_id_foreign');

        DB::statement('ALTER TABLE task_card_orders MODIFY task_card_id BIGINT(20) UNSIGNED NOT NULL');

        DB::statement('ALTER TABLE task_card_orders 
            ADD CONSTRAINT task_card_orders_task_card_id_foreign 
            FOREIGN KEY (task_card_id) REFERENCES task_cards(id) 
            ON DELETE CASCADE ON UPDATE CASCADE');
    }
}
