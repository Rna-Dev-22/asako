<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVOrdersFullInfoView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE OR REPLACE VIEW v_orders_full_info AS
        SELECT 
        o.id, o.member_id, o.client_name, o.contact, o.delivery_date, o.location , o.is_paid, o.project_id, o.notice, o.products, o.created_at, o.total_price, o.state, o.client_facebook_link,
        u.first_name member_first_name, u.last_name member_last_name
        FROM orders o
        JOIN users u ON o.member_id = u.id;'
        );
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_orders_full_info_view');
    }
}
