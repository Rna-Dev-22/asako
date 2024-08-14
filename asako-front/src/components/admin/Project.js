import React from "react";

import '../../assets/css/admin/project.scss';
import { Link } from "react-router-dom";
import ModifyProjectModal from "./ModifyProjectModal";
import DeleteProjectModal from "./DeleteProjectModal";

const Project = ({ data, loadData }) => {
    return (
        <>
            <div className="card project__card mb-3 mr-3">
                <Link to={`/admin/projects/${data.id}/teams`}>
                    <div className="card-header project__card--header">
                        <h4>{data.name}</h4>
                    </div>
                    <div className="card-body">
                        <h5>{data.project_type}</h5>
                        <p>{data.description}</p>
                    </div>
                </Link>
                <div className="card-footer project__card--footer">
                    <ModifyProjectModal data={data} loadData={loadData}/>
                    <DeleteProjectModal data={data} loadData={loadData}/>
                </div>
            </div>
        </>
    );
}

export default Project;