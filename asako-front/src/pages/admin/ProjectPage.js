import React, { useEffect, useState } from "react";
import '../../assets/css/admin/project-page.scss';
import Project from "../../components/admin/Project";
import AddProjectModal from "../../components/admin/AddProjectModal";
import projectService from "services/projectService";

const ProjectPage = () => {
    const [projects, setProjects] = useState([]);
    useEffect(() => {
        
        const fetchProjects = async () => {
            try {
                const data = await projectService.getClientConnectedProject();
                setProjects(data);
            } catch (error) {
                alert(error.message || "An error occurred");
            }
        };
    
        fetchProjects();

    }, [])

    return (
        <>
            <div className="project">
                <h1>Configuration des projets</h1>
                <AddProjectModal />
                
                <h3 className="mt-3 mb-3">Vos projets (<span>2</span>)</h3>
                <div className="row">

                {projects.map((project, index) => 
                    <Project data={project} key={index}/>
                )}
                </div>
            </div>
        </>
    );
}

export default ProjectPage;

const fakeData = [
    {
        "name": "RnaDev",
        "type": "Formation",
        "description": "Aliquip mollit culpa incididunt reprehenderit sit deserunt enim eiusmod sit nulla cupidatat est aute. Amet fugiat consequat proident velit"
    }, 
    {
        "name": "Impression'eko",
        "type": "Boutique",
        "description": "Aliquip mollit culpa incididunt reprehenderit sit deserunt enim eiusmod sit nulla cupidatat est aute. Amet fugiat consequat proident velit"
    }, 
]