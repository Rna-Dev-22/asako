import React, { useEffect, useState } from "react";
import { Form, Modal } from "react-bootstrap";
import projectService from "services/projectService";
import ReactQuill from "react-quill";
import quillConfig from "config/quillConfig";
import '../../../assets/css/admin/project.scss'
import 'react-quill/dist/quill.snow.css';

const ModifyProjectById = ({ data }) => {
    const initialData = data;
    const [name, setName] = useState(data.name);
    const [description, setDescription] = useState(data.description);
    const [type, setType] = useState(data.project_type_id?.toString() || "");
    const [errors, setErrors] = useState({
        name: [],
        description: [],
        type: []
    });
    const quillModule = quillConfig.getQuillModuleForProject();
    const quillFormat = quillConfig.getQuillFormatForProject();

    const [types, setTypes] = useState([]);

    useEffect(() => {
        projectService.getAllTypeProject()
            .then(result => {
                console.log("Types chargés:", result);
                console.log("Type attendu:", data.project_type_id);

                setTypes(result);
                console.log("Projet reçu:", data);

                if (data && Object.keys(data).length > 0) {
                let typeId = data.project_type_id?.toString() || "";
                setType(typeId);
                console.log("Type défini:", typeId);
                if (!typeId && data.project_type) {
                    // Cherche l'ID correspondant au nom (ex: "Formation")
                    const foundType = result.find(t => t.name === data.project_type);
                    typeId = foundType ? foundType.id.toString() : "";
                }
                setType(typeId);
                console.log("Type défini:", typeId);
                }
            })
            .catch(error => console.error("Error fetching project types:", error));

        if (data && Object.keys(data).length > 0) {
            setName(data.name || "");
            setDescription(data.description || "");
        }
    }, [data]);

    const [show, setShow] = useState(false);

    const handleClose = () => {
        setShow(false);
        initValue();
    };

    const handelemodif = () => {
        handleClose();
    }

    const handleShow = () => setShow(true);

    const showError = (field) => {
        if (errors[field] && errors[field].length > 0) {
            return errors[field][0];
        }
        return null;
    };

    const initValue = () => {
        setName(initialData.name);
        setDescription(initialData.description);
        setType(initialData.project_type_id?.toString() || "");
        let typeId = initialData.project_type_id?.toString() || "";
       if (!typeId && initialData.project_type) {
           const foundType = types.find(t => t.name === initialData.project_type);
           typeId = foundType ? foundType.id.toString() : "";
       }
       setType(typeId);
        setErrors({});
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = {
            name: name,
            description: description
        };
        projectService.updateProject(data, initialData.id)
            .then(() => {
                setShow(false);
                window.location.reload();
            })
            .catch(error => setErrors(error.response.data.errors));
    }

    return (
        <>
            <button className="asako-btn-primary-reverse" title="Modifier le projet" onClick={handleShow}>
                <i className="bi bi-pencil-fill"></i>
            </button>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal">
                <Form onSubmit={handleSubmit} className="project-form">
                    <Modal.Header className="header">
                        <Modal.Title>{initialData.name}</Modal.Title>
                        <i className="bi bi-x-lg" onClick={handelemodif}></i>
                    </Modal.Header>
                    <Modal.Body>
                        <Form.Group controlId="UpdateProjectFormName" className="project__form--group mb-3">
                            <Form.Label>
                                <span> <i className="bi bi-house"></i> </span>
                                Nom du projet
                            </Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Nom du projet"
                                name="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="project__form--input"
                                isInvalid={!!showError('name')}
                            />
                            <Form.Control.Feedback type="invalid">
                                {showError('name')}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group controlId="UpdateProjectFormType" className="project__form--group mb-3">
                            <Form.Label className="project__form--label">
                                <span> <i className="bi bi-tags"></i> </span>
                                Type de projet
                            </Form.Label>
                                <Form.Select
                                    className="form-control project__form--input"
                                    value={type}
                                    onChange={e => setType(e.target.value)}
                                    disabled={types.length === 0}
                                >
                                    <option value="">Sélectionner un type</option>
                                    {types.map((item) => (
                                        <option value={item.id.toString()} key={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </Form.Select>
                        </Form.Group>
                        <Form.Group controlId="UpdateProjectFormDescription" className="project__form--group description-form mb-3">
                            <Form.Label>
                                <span> <i className="bi bi-info-circle"></i> </span>
                                Description
                            </Form.Label>
                            <ReactQuill
                                theme="snow"
                                value={description}
                                onChange={(value) => setDescription(value)}
                                modules={quillModule}
                                formats={quillFormat}
                                placeholder="Écrivez la description ici..."
                            />
                            <Form.Control.Feedback type="invalid">
                                {showError('description')}
                            </Form.Control.Feedback>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <button className="asako-btn asako-btn-secondary" onClick={handleClose} type="button">
                            Fermer
                        </button>
                        <button className="asako-btn asako-btn-primary" type="submit">
                            Sauvegarder
                        </button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
}
export default ModifyProjectById;