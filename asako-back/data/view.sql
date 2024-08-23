CREATE VIEW v_users_with_profil_in_project AS
SELECT u.*, p.id profil_id, p.name profil, pup.project_id
FROM project_user_profils pup
JOIN profils p ON pup.profil_id = p.id
JOIN users u ON pup.user_id = u.id

CREATE VIEW v_supplier_products_active AS
SELECT *
FROM supplier_products
WHERE deleted_at IS NULL;

CREATE VIEW v_suppliers_active AS
SELECT *
FROM suppliers 
WHERE deleted_at IS NULL;

CREATE VIEW v_suppliers_with_json_products AS
SELECT s.*, 
    CASE 
    WHEN count(p.id) = 0 THEN JSON_ARRAY()
    ELSE 
    JSON_ARRAYAGG(
        JSON_OBJECT(
            'id', p.id,
            'name', p.name,
            'description', sp.description,
            'notices', sp.notices
        )
    ) 
    END AS products
FROM v_supplier_products_active sp 
RIGHT JOIN suppliers s ON sp.supplier_id=s.id
LEFT JOIN products p ON sp.product_id=p.id
GROUP BY s.id;

CREATE VIEW v_suppliers_with_products AS
SELECT va.product_id, vs.*
FROM v_supplier_products_active va
JOIN v_suppliers_with_json_products vs ON va.supplier_id = vs.id;

CREATE VIEW v_member_with_roles AS
SELECT m.id, m.name, m.contact, m.project_id, m.deleted_at, 
    CASE WHEN count(r.id) = 0 THEN JSON_ARRAY()
    ELSE
	    JSON_ARRAYAGG(
	        JSON_OBJECT(
	            'id', r.id,
	            'name', r.name
	        )
	    ) 
    END AS roles
FROM member_roles mr
JOIN roles r ON mr.role_id=r.id
RIGHT JOIN members m ON mr.member_id=m.id
GROUP BY m.id, m.name, m.contact, m.project_id, m.deleted_at

CREATE VIEW v_active_member_roles AS
SELECT id, name
FROM member_roles
WHERE deleted_at IS NULL

CREATE VIEW v_active_members AS
SELECT id, name, contact
FROM members
WHERE deleted_at IS NULL

CREATE VIEW v_active_cash_movements AS
SELECT *
FROM cash_movements
WHERE deleted_at IS NULL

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


CREATE VIEW v_active_project_user_roles AS 
SELECT *
FROM project_user_roles pur
WHERE deleted_at IS NULL;

CREATE VIEW v_active_projects AS
SELECT * 
FROM projects
WHERE deleted_at IS NULL;

CREATE VIEW v_active_projects_lib AS 
select 
    `asako`.`v`.`id` AS `id`,
    `asako`.`v`.`name` AS `name`,
    `asako`.`v`.`description` AS `description`,
    `asako`.`v`.`client_id` AS `client_id`,
    `pt`.`name` AS `project_type` 
from 
    (`asako`.`v_active_projects` `v` 
join `asako`.`project_types` `pt` on((`asako`.`v`.`project_type_id` = `pt`.`id`))
    )

CREATE VIEW v_active_projects_lib_all AS 
select 
    `asako`.`v`.`id` AS `id`,
    `asako`.`v`.`name` AS `name`,
    `asako`.`v`.`description` AS `description`,
    `asako`.`v`.`client_id` AS `client_id`,
    `pt`.`name` AS `project_type`,
    `asako`.`v`.`project_type_id` AS `project_type_id` 
from (`asako`.`v_active_projects` `v` 
join `asako`.`project_types` `pt` on((`asako`.`v`.`project_type_id` = `pt`.`id`)))

CREATE VIEW v_active_project_user_profils AS
SELECT user_id, project_id, profil_id
FROM project_user_profils
WHERE deleted_at IS NULL;

CREATE OR REPLACE VIEW v_users_with_roles AS
SELECT 
    u.id, 
    u.first_name, 
    u.last_name, 
    u.mail, 
    u.contact, 
    u.password,
    p.project_id,
    pr.id as profil_id,
    pr.name as profil
    CASE 
    WHEN count(p.project_id) = 0 THEN JSON_ARRAY() 
    ELSE 
        JSON_ARRAYAGG(
            JSON_OBJECT(
                'id', r.id,
                'name', r.name
            )
        )
    END AS roles,

FROM users u 
LEFT JOIN v_active_project_user_roles p ON p.user_id = u.id
LEFT JOIN roles r ON p.role_id=r.id
JOIN v_active_project_user_profils v ON v.user_id=u.user_id AND p.project_id=v.project_id
JOIN profils pr ON v.profil_id = pr.id
GROUP BY u.id, u.first_name, u.last_name, u.mail, u.contact, u.password, p.project_id;

CREATE VIEW v_cash_registers_flow AS 
select 
    `temp`.`id` AS `id`,
    sum(`temp`.`total_inflow`) AS `total_inflow`,
    sum(`temp`.`total_outflow`) AS `total_outflow`,
    (sum(`temp`.`total_inflow`) - sum(`temp`.`total_outflow`)) AS `total_profit` 
from (
    select 
        `asako`.`cash_registers`.`id` AS `id`,
        0 AS `total_inflow`,
        0 AS `total_outflow`,
        0 AS `total_profit` 
    from `asako`.`cash_registers` 
    union all 
    select 
        `asako`.`v_active_cash_movements`.`cash_register_id` AS `id`,
        `asako`.`v_active_cash_movements`.`total_inflow` AS `total_inflow`,
        `asako`.`v_active_cash_movements`.`total_outflow` AS `total_outflow`,
        (`asako`.`v_active_cash_movements`.`total_inflow` - `asako`.`v_active_cash_movements`.`total_outflow`) AS `profit` 
    from `asako`.`v_active_cash_movements`) `temp` 
group by `temp`.`id`

CREATE VIEW v_cash_registers_flow_lib AS
SELECT c.id, c.name, c.project_id, v.total_inflow, v.total_outflow, v.total_profit
FROM v_cash_registers_flow v
JOIN cash_registers c ON v.id = c.id;

CREATE VIEW v_projects_flow AS
SELECT temp.id, sum(total_inflow) total_inflow, sum(total_outflow) total_outflow, sum(total_profit) total_profit
FROM (
    SELECT id, 0 total_inflow, 0 total_outflow, 0 total_profit
    FROM projects
    UNION ALL 
    SELECT project_id AS id, total_inflow, total_outflow, total_inflow - total_outflow AS total_profit
    FROM cash_movements 
) as temp
GROUP BY temp.id

SELECT 
    v.id, 
    v.name, 
    v.description, 
    v.client_id, 
    v.project_type_id, 
    v.project_type
FROM 
    v_active_projects_lib_all as v
JOIN 
    project_user_roles as pur 
    ON pur.project_id = v.id
WHERE 
    pur.user_id = 37
GROUP BY 
    v.id, 
    v.name, 
    v.description, 
    v.client_id, 
    v.project_type_id, 
    v.project_type;


CREATE OR REPLACE VIEW v_projects_with_user_profils AS
SELECT p.*, pup.profil_id, pur.user_id, pt.name project_type, pr.name profil
FROM v_active_projects p
JOIN v_active_project_user_roles pur
    ON pur.project_id = p.id
JOIN v_active_project_user_profils pup
    ON pup.project_id = p.id AND pur.user_id = pup.user_id
JOIN project_types pt 
    ON p.project_type_id = pt.id
JOIN profils pr
    ON pup.profil_id = pr.id
GROUP BY p.id, p.name, p.description, p.client_id, pup.profil_id, pur.user_id 