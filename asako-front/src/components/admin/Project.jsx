import React, { useEffect, useState, useCallback } from "react";

import '../../assets/css/admin/project.scss';
import ModifyProjectModal from "./ModifyProjectModal.jsx";
import DeleteProjectModal from "./DeleteProjectModal.jsx";
import { useProfil } from "contexts/ProfilContext.jsx";
import { Card } from "react-bootstrap";
import projectService from "services/projectService";

const Project = ({ data, loadData, projectIndex, remove, update }) => {
    const { setProfil, setProjectId } = useProfil(); 
    const [ project, setProject ] = useState({});
    const chooseProject = () => {
        setProfil({
            id: data.profil_id,
            name: data.profil,
        });
        setProjectId(data.id);
        window.location.href = `/projects/${data.id}/dashboard`;
    }

    const handleRemove = () => {
        remove(projectIndex);
    }

    const handleUpdate = (data) => {
        update(data, projectIndex)
    }

    const loadDataProject = useCallback(() => {
        if(data.id){
            projectService.getProjectById(data.id)
                .then(( project ) => {
                    setProject(project);
                })
                .catch(error => console.error(error));
        }
    }, [data.id]);

    useEffect(() => {
        loadDataProject();
    }, [loadDataProject]);

    return (
        <>
            <Card className="project">
                <Card.Header onClick={chooseProject} >
                    <h4>{data.name} ({data.project_type})</h4>
                </Card.Header>
                <Card.Body onClick={chooseProject} >
                    <div
                        dangerouslySetInnerHTML={{__html: data.description}}
                    />
                </Card.Body>
                <Card.Footer>
                    {/* {isThisProfilAdmin(data.profil_id) && */}
                    <>
                        <ModifyProjectModal
                            data={project}
                            update={handleUpdate}
                        />
                        <DeleteProjectModal 
                            data={data} 
                            remove={handleRemove}
                        />
                    </> 
                    {/* } */}
                </Card.Footer>
            </Card>
        </>
    );
}

export default Project;