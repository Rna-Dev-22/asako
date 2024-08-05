SELECT p.id, p.name, p.description, pt.name project_type
FROM projects p
JOIN  project_types pt ON p.project_type_id=pt.id

SELECT *
FROM projects
WHERE deleted_at IS NULL;
