import React, { useEffect, useState } from "react";
import { Form, Modal } from "react-bootstrap";
import projectService from "services/projectService";

const AddProjectModal = ({loadData}) => {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [type, setType] = useState("");
    const [errors, setErrors] = useState({
        name: [],
        description: [],
        type: []
    });
    
    const [types, setTypes] = useState([]);

    useEffect(() => {
        projectService.getAllTypeProject()
        .then(result => setTypes(result))
        .catch(error => console.error(error));
    }, []);
    
    const [show, setShow] = useState(false);

    const handleClose = () => {
        setErrors({});
        setShow(false);
    };
    const handleShow = () => setShow(true);
    const initValue = () => {
        setName("");
        setDescription("");
        setType(0);
        setErrors({});
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = {name: name, description: description, project_type_id: type}
        projectService.createProject(data)
        .then(result => {
            loadData();
            initValue();
            handleClose();
        })
        .catch(error => {
            setErrors(error.response.data.errors);
        });
    }

    const showError = (field) => {
        if (errors[field] && errors[field].length > 0) {
          return errors[field][0]; 
        }
        return null;
    };


    return (
        <>
            <button className="asako-btn asako-btn-primary mt-4" onClick={handleShow}>
                <i className="bi bi-plus"></i> Ajouter un projet
            </button>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal"> 
                <Form onSubmit={handleSubmit}>
                    <Modal.Header className="header">
                        <Modal.Title>Ajouter un Projet</Modal.Title>
                        <i className="bi bi-x-lg" onClick={handleClose}></i>
                    </Modal.Header>
                    <Modal.Body>
                        <Form.Group controlId="AddProjectFormName" className="project__form--group mb-3">
                        <Form.Label>
                            <span> <i className="bi bi-house"></i> </span>
                            Nom du projet
                        </Form.Label>
                        <Form.Control
                            type="text"
                            autoFocus
                            placeholder="Nom du projet"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="project__form--input"
                            isInvalid={!!showError('name')}
                        />
                        <Form.Control.Feedback type="invalid">
                            {showError('name')}
                        </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group controlId="AddProjectFormType" className="project__form--group mb-3">
                            <Form.Label className="project__form--label">
                                <span> <i className="bi bi-tags"></i> </span>
                                Type de projet
                            </Form.Label>
                            <Form.Select 
                                className="form-control project__form--input"
                                value={type}
                                onChange={e => setType(e.target.value)}
                                isInvalid={!!showError('project_type_id')}
                            >
                                <option>Choisissez le type du projet</option>
                                {types.map((item) => 
                                    <option value={item.id} key={item.id}>{item.name}</option>
                                )}                            
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">
                                    {showError('project_type_id')}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group controlId="AddProjectFormDescription" className="project__form--group mb-3">
                        <Form.Label>
                            <span> <i className="bi bi-info-circle"></i> </span>
                            Description
                        </Form.Label>
                        <Form.Control
                            type="text"
                            className="project__form--input"
                            placeholder="Description"
                            as="textarea"
                            rows="5"
                            value={description}
                            isInvalid={!!showError('description')}
                            onChange={e => setDescription(e.target.value)}
                        />

                        <Form.Control.Feedback type="invalid">
                            {showError('description')}
                        </Form.Control.Feedback>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <button className="asako-btn asako-btn-secondary" onClick={handleClose} type="button" > Fermer </button>
                        <button className="asako-btn asako-btn-primary" > Ajouter </button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
}

export default AddProjectModal;