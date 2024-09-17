import React, { useEffect, useState } from "react";
import '../../assets/css/admin/project-page.scss';
import Project from "../../components/admin/Project";
import AddProjectModal from "../../components/admin/AddProjectModal";
import projectService from "services/projectService";
import Navbar from "templates/shared/Navbar";
import { Col, Container, Row } from "react-bootstrap";
import ReactQuill from "react-quill";

const ProjectPage = () => {
    const [projects, setProjects] = useState([]);
    const [nbProject, setNbProject] = useState(0);
    const [loading, setLoading] = useState(true);

    const loadData = () => {
        projectService.getClientConnectedProject()
        .then(result => {
            setProjects(result.projects);
            setNbProject(result.nb_project);
        })
        .catch(error => console.error(error))
        .finally(() => setLoading(false));
    }

    useEffect(() => {
        loadData();
    }, [])

    return (
        <>
            <Navbar fullWidth/>
            <div className="projects-container">
                <h1>Configuration <span>des projets</span></h1>
                <AddProjectModal loadData={loadData}/>
                <h3 className="mt-3 mb-4">Vos projets (<span>{nbProject}</span>)</h3>
                <Row>
                    {loading ? (
                        <p>Chargement des projets...</p> 
                    ) : (
                        projects.map((project) => (
                            <Col md={3} className="mb-3 mr-3" key={project.id}>
                                <Project data={project} loadData={loadData} />
                            </Col>
                        ))
                    )}
                </Row>
            </div>
        </>
    );
}

export default ProjectPage;
