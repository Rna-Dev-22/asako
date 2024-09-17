import React from "react";

import '../../assets/css/admin/project.scss';
import { useHistory } from "react-router-dom";
import ModifyProjectModal from "./ModifyProjectModal";
import DeleteProjectModal from "./DeleteProjectModal";
import { useProfil } from "contexts/ProfilContext";
import clientService from "services/clientService";
import { Card } from "react-bootstrap";

const Project = ({ data, loadData }) => {
    const { setProfil, isAdmin } = useProfil(); 
    const history = useHistory();
    const chooseProject = () => {
        setProfil({
            id: data.profil_id,
            name: data.profil,
        })
        history.push(`/projects/${data.id}/dashboard`);
    }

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
                    {isAdmin(data.profil_id) &&
                    <>
                        <ModifyProjectModal data={data} loadData={loadData}/>
                        <DeleteProjectModal data={data} loadData={loadData}/>
                    </> 
                    }
                </Card.Footer>
            </Card>
        </>
    );
}

export default Project;