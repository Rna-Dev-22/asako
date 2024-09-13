<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVActiveTaskCardAttachmentsView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
            CREATE VIEW v_active_task_card_attachments AS 
            select 
            task_card_attachments.id AS id,
            task_card_attachments.task_card_id AS task_card_id,
            task_card_attachments.user_id AS user_id,
            task_card_attachments.deleted_at AS deleted_at,
            task_card_attachments.attachment AS attachment,
            task_card_attachments.filename AS filename 
            from task_card_attachments 
            where (task_card_attachments.deleted_at is null);        
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_active_task_card_attachments');
    }
}
