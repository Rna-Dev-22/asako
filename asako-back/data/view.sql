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
