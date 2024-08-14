SELECT p.id, p.name, p.description, pt.name project_type
FROM projects p
JOIN  project_types pt ON p.project_type_id=pt.id

SELECT *
FROM projects
WHERE deleted_at IS NULL;

SELECT s.*
FROM supplier_products sp 
JOIN suppliers s 
    ON s.id = sp.supplier_id
WHERE product_id IN (2, 4)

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
    CASE WHEN count(p.id)
    JSON_ARRAYAGG(
        JSON_OBJECT(
            'id', p.id,
            'name', p.name,
            'description', sp.description,
            'notices', sp.notices
        )
    ) AS products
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