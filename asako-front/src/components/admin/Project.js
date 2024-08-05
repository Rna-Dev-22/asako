import React from "react";

import '../../assets/css/admin/project.scss';
import ModifyProjectModal from "./ModifyProjectModal";
import DeleteProjectModal from "./DeleteProjectModal";

const Project = ({ data }) => {
    return (
        <>
            <div className="card project__card mb-3 mr-3">
                <div className="card-header">
                    <h4>{data.name}</h4>
                </div>
                <div className="card-body">
                    <h5>{data.type}</h5>
                    <p>{data.description}</p>
                </div>
                <div className="card-footer project__card--footer">
                    <DeleteProjectModal/>
                    <ModifyProjectModal/>
                </div>
            </div>
        </>
    );
}

export default Project;