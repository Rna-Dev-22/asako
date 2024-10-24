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
LEFT JOIN suppliers s ON v.supplier_id = s.id;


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
    asako.v.id AS id,
    asako.v.name AS name,
    asako.v.description AS description,
    asako.v.client_id AS client_id,
    pt.name AS project_type 
from 
    (asako.v_active_projects v 
join asako.project_types pt on((asako.v.project_type_id = pt.id))
    )

CREATE VIEW v_active_projects_lib_all AS 
select 
    asako.v.id AS id,
    asako.v.name AS name,
    asako.v.description AS description,
    asako.v.client_id AS client_id,
    pt.name AS project_type,
    asako.v.project_type_id AS project_type_id 
from (asako.v_active_projects v 
join asako.project_types pt on((asako.v.project_type_id = pt.id)))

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
    pr.name as profil,
    CASE 
    WHEN count(p.project_id) = 0 THEN JSON_ARRAY() 
    ELSE 
        JSON_ARRAYAGG(
            JSON_OBJECT(
                'id', r.id,
                'name', r.name
            )
        )
    END AS roles

FROM users u 
LEFT JOIN v_active_project_user_roles p ON p.user_id = u.id
LEFT JOIN roles r ON p.role_id=r.id
JOIN v_active_project_user_profils v ON v.user_id=u.id AND p.project_id=v.project_id
JOIN profils pr ON v.profil_id = pr.id
GROUP BY u.id, u.first_name, u.last_name, u.mail, u.contact, u.password, p.project_id;

CREATE VIEW v_cash_registers_flow AS 
select 
    temp.id AS id,
    sum(temp.total_inflow) AS total_inflow,
    sum(temp.total_outflow) AS total_outflow,
    (sum(temp.total_inflow) - sum(temp.total_outflow)) AS total_profit 
from (
    select 
        asako.cash_registers.id AS id,
        0 AS total_inflow,
        0 AS total_outflow,
        0 AS total_profit 
    from asako.cash_registers 
    union all 
    select 
        asako.v_active_cash_movements.cash_register_id AS id,
        asako.v_active_cash_movements.total_inflow AS total_inflow,
        asako.v_active_cash_movements.total_outflow AS total_outflow,
        (asako.v_active_cash_movements.total_inflow - asako.v_active_cash_movements.total_outflow) AS profit 
    from asako.v_active_cash_movements) temp 
group by temp.id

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


CREATE OR REPLACE VIEW v_active_task_card_attachments AS
SELECT *
FROM task_card_attachments
WHERE deleted_at IS NULL;

CREATE OR REPLACE VIEW v_active_task_card_comments AS
SELECT *
FROM task_card_comments
WHERE deleted_at IS NULL;

CREATE OR REPLACE VIEW v_task_cards_global_info AS
SELECT card.id, card.name, card.task_column_id, card.description, card.position,  COALESCE(comments.nb_comment, 0) nb_comment, COALESCE(attachments.nb_attachment, 0) nb_attachment
FROM v_active_task_cards card
LEFT JOIN (
    SELECT task_card_id, count(id) nb_attachment FROM v_active_task_card_attachments GROUP BY task_card_id
) attachments ON card.id = attachments.task_card_id
LEFT JOIN (
    SELECT task_card_id, count(id) nb_comment FROM v_active_task_card_comments GROUP BY task_card_id
) comments ON card.id = comments.task_card_id

CREATE VIEW v_active_task_cards AS
SELECT id, task_column_id, name, position, start_date, due_datetime, description
FROM task_cards 
WHERE deleted_at IS NULL

CREATE OR REPLACE VIEW v_task_columns_global_info AS
    SELECT 
        col.id,     
        col.project_id, 
        col.title, 
        col.position,
        CASE 
            WHEN count(card.id) = 0 THEN JSON_ARRAY()
            ELSE 
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'id', card.id,
                        'name', card.name,
                        'task_column_id', col.id,
                        'description', card.description,
                        'nb_comment', card.nb_comment,
                        'nb_attachment', card.nb_attachment,
                        'position', card.position,
                        'due_datetime', card.due_datetime,
                        'done', card.done
                    )
                ) 
        END as cards
    FROM v_active_task_columns col
    LEFT JOIN v_task_cards_global_info card ON col.id = card.task_column_id
    GROUP BY col.id, col.project_id, col.title, col.position

CREATE VIEW v_active_task_columns AS
SELECT id, project_id, title, position
FROM task_columns 
WHERE deleted_at IS NULL

SELECT 
    col.id,     
    col.project_id, 
    col.title, 
    col.position,
    card.id,
    card.name,
    card.description,
    card.nb_comment,
    card.nb_attachment,
    card.position
FROM task_columns col
LEFT JOIN v_task_cards_global_info card ON col.id = card.task_column_id

CREATE OR REPLACE VIEW v_task_card_comments_lib AS
SELECT comment.*, u.first_name user_first_name, u.last_name user_last_name
FROM v_active_task_card_comments comment
JOIN users u ON comment.user_id = u.id

CREATE OR REPLACE VIEW v_task_card_attachments_lib AS
SELECT attachments.*, u.first_name user_first_name, u.last_name user_last_name
FROM v_active_task_card_attachments attachments
JOIN users u ON attachments.user_id = u.id

CREATE OR REPLACE VIEW v_task_card_full_info AS
SELECT
    card.id, 
    card.task_column_id, 
    c.title AS column_title,
    card.name, 
    card.start_date, 
    card.due_datetime, 
    card.description,
    COALESCE(comments.comments, JSON_ARRAY()) AS comments,
    COALESCE(attachments.attachments, JSON_ARRAY()) AS attachments
FROM task_cards card
JOIN task_columns c ON card.task_column_id = c.id
LEFT JOIN (
    SELECT 
        task_card_id, 
        JSON_ARRAYAGG(
            JSON_OBJECT(
                'id', id,
                'comment', comment,
                'send_at', send_at,
                'user_id', user_id,
                'user_first_name', user_first_name,
                'user_last_name', user_last_name
            )
        ) AS comments
    FROM v_task_card_comments_lib
    GROUP BY task_card_id
) AS comments ON card.id = comments.task_card_id
LEFT JOIN (
    SELECT 
        task_card_id, 
        JSON_ARRAYAGG(
            JSON_OBJECT(
                'id', id,
                'filename', filename,
                'attachment', attachment,
                'send_at', send_at,
                'user_id', user_id,
                'user_first_name', user_first_name,
                'user_last_name', user_last_name
            )
        ) AS attachments
    FROM v_task_card_attachments_lib
    GROUP BY task_card_id
) AS attachments ON card.id = attachments.task_card_id;

CREATE VIEW v_active_task_card_members AS
SELECT task_card_id, user_id
FROM task_card_members 
where deleted_at IS NULL;


CREATE OR REPLACE VIEW v_project_user_not_in_card AS
SELECT cards.id task_card_id, project_user.user_id 
FROM task_cards cards
JOIN task_columns columns ON cards.task_column_id = columns.id 
LEFT JOIN v_active_project_user_profils project_user ON columns.project_id = project_user.project_id
LEFT JOIN v_active_task_card_members card_members ON cards.id = card_members.task_card_id AND card_members.user_id = project_user.user_id
WHERE card_members.task_card_id IS NULL

CREATE OR REPLACE VIEW v_task_card_members_lib AS
SELECT c.task_card_id, u.id user_id, u.first_name, u.last_name, u.mail
FROM v_active_task_card_members c 
JOIN users u on c.user_id = u.id

CREATE VIEW v_task_column_global_info AS
SELECT col.id, col.project_id, col.title, col.position, count(card.id) nb_card
FROM v_active_task_columns col
LEFT JOIN v_active_task_cards card ON col.id = card.task_column_id
GROUP BY col.id, col.project_id, col.title, col.position

CREATE OR REPLACE VIEW v_nb_task_column_in_project AS
SELECT p.id, count(col.id) nb_column
FROM projects p 
LEFT JOIN v_active_task_columns col ON p.id = col.project_id
GROUP BY p.id

CREATE VIEW v_task_cards_lib AS
SELECT card.*, col.title column_title
FROM task_cards card
JOIN task_columns col ON card.task_column_id = col.id
;

CREATE VIEW v_notifications_lib AS
SELECT 
    n.id,
    n.created_at,
    n.title,
    n.body,
    n.is_read,
    u.id user_id, 
    u.first_name,
    u.last_name,
    u.mail,
    u.contact,
    p.id project_id,
    p.name project_name
FROM notifications n
JOIN users u ON n.user_id = u.id
JOIN projects p ON n.project_id = p.id;

CREATE VIEW v_offers_full_info AS
SELECT o.id, o.title, 
    CASE 
    WHEN count(d.id) = 0 THEN JSON_ARRAY()
    ELSE 
    JSON_ARRAYAGG(
        JSON_OBJECT(
            'id', d.id,
            'label', d.label
        )
    ) 
    END AS details
FROM offers o
JOIN offer_details d
ON o.id = d.offer_id
GROUP BY o.id;

CREATE OR REPLACE VIEW v_orders_full_info AS
SELECT 
    o.id, o.member_id, o.client_name, o.contact, o.delivery_date, o.location , o.is_paid, o.project_id, o.notice, o.products, o.created_at, o.total_price, o.state, o.client_facebook_link,
    u.first_name member_first_name, u.last_name member_last_name
FROM orders o
JOIN users u ON o.member_id = u.id;


CREATE VIEW v_all_months_index AS
(SELECT 1 AS m UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL 
SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL 
SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL 
SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12);

CREATE OR REPLACE VIEW v_all_cash_movements_year as
SELECT project_id, YEAR(movement_date) AS y
FROM cash_movements
GROUP BY 
    project_id,
    YEAR(movement_date);

CREATE OR REPLACE VIEW v_init_cash_movement_dashboard AS
SELECT project_id, y.y, m.m, 0 total_inflow, 0 total_outflow, 0 total_profit
FROM v_all_cash_movements_year as y, v_all_months_index as m


CREATE OR REPLACE VIEW v_cash_movements_dashboard AS
SELECT project_id, year_movement, month_movement, sum(total_inflow) total_inflow, sum(total_outflow) total_outflow, sum(total_profit) total_profit
FROM (
    SELECT
        project_id,
        YEAR(movement_date) AS year_movement,
        MONTH(movement_date) AS month_movement,
        SUM(total_inflow) AS total_inflow,
        SUM(total_outflow) AS total_outflow,
        SUM(total_inflow) - SUM(total_outflow) AS total_profit
    FROM v_active_cash_movements
    GROUP BY 
        project_id,
        YEAR(movement_date),
        MONTH(movement_date)
    UNION ALL
    SELECT project_id, y, m, total_inflow, total_outflow, total_profit
    FROM v_init_cash_movement_dashboard
) as t
GROUP BY project_id, year_movement, month_movement;



CREATE VIEW v_project_init_count AS
SELECT id project_id, 0 nb
FROM projects;


CREATE OR REPLACE VIEW v_nb_orders_in_project AS
SELECT t.project_id, sum(nb) as nb
FROM (
    SELECT project_id, count(*) nb 
    FROM orders
    GROUP BY project_id
    UNION ALL 
    SELECT project_id, nb
    FROM v_project_init_count
) as t
GROUP BY t.project_id;

CREATE OR REPLACE VIEW v_nb_members_in_project AS
SELECT t.project_id, sum(t.nb) nb
FROM (
    SELECT 
        project_id,
        count(*) nb 
    FROM v_active_project_user_profils 
    GROUP BY project_id
    UNION ALL
    SELECT project_id, nb
    FROM v_project_init_count
) AS t
GROUP BY t.project_id;
