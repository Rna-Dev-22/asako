<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVTaskCardAttachmentsLibView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE VIEW v_task_card_attachments_lib AS 
        select 
        attachments.id AS id,
        attachments.task_card_id AS task_card_id,
        attachments.user_id AS user_id,
        attachments.deleted_at AS deleted_at,
        attachments.attachment AS attachment,
        attachments.filename AS filename,
        attachments.send_at AS send_at,
        u.first_name AS user_first_name,
        u.last_name AS user_last_name 
        from (task_card_attachments attachments join users u on((attachments.user_id = u.id)));
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_task_card_attachments_lib');
    }
}
