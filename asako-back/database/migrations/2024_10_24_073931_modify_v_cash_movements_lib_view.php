<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class ModifyVCashMovementsLibView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE OR REPLACE VIEW v_cash_movements_lib AS
        SELECT 
            v.id, 
            m.id member_id,
            m.first_name member_first_name,
            m.last_name member_last_name,
            cmt.id cash_movement_type_id,
            cmt.name cash_movement_type_name,
            cmt.movement cash_movement_type_movement,
            cr.id cash_register_id,
            cr.name cash_register_name,
            s.id supplier_id,
            s.name supplier_name,
            v.product,
            v.quantity,
            v.unit_price,
            v.total_inflow,
            v.total_outflow,
            v.movement_date,
            v.project_id
        FROM v_active_cash_movements AS v
        JOIN users m ON v.member_id = m.id    
        JOIN cash_registers cr ON v.cash_register_id = cr.id
        JOIN cash_movement_types cmt ON v.cash_movement_type_id = cmt.id
        LEFT JOIN suppliers s ON v.supplier_id = s.id;
        ');




    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('
        CREATE OR REPLACE VIEW v_cash_movements_lib AS
        SELECT 
            v.id, 
            m.id member_id,
            m.first_name member_first_name,
            m.last_name member_last_name,
            cmt.id cash_movement_type_id,
            cmt.name cash_movement_type_name,
            cmt.movement cash_movement_type_movement,
            cr.id cash_register_id,
            cr.name cash_register_name,
            s.id supplier_id,
            s.name supplier_name,
            v.product,
            v.quantity,
            v.unit_price,
            v.total_inflow,
            v.total_outflow,
            v.movement_date,
            v.project_id
        FROM v_active_cash_movements AS v
        JOIN users m ON v.member_id = m.id    
        JOIN cash_registers cr ON v.cash_register_id = cr.id
        JOIN cash_movement_types cmt ON v.cash_movement_type_id = cmt.id
        JOIN suppliers s ON v.supplier_id = s.id;
        ');
    }
}
