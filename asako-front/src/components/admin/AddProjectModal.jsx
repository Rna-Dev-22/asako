import React, { useEffect, useState } from "react";
import { Form, Modal, Spinner } from "react-bootstrap";
import ReactQuill from "react-quill";
import projectService from "services/projectService";
import quillConfig from "config/quillConfig";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import FormRequired from "components/FormRequired";
import 'react-quill/dist/quill.snow.css';

const AddProjectModal = ({loadData}) => {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [type, setType] = useState("");
    const [remunerationTypeId, setRemunerationTypeId] = useState("");

    const [show, setShow] = useState(false);
    const [loadingSubmit, setLoadingSubmit] = useState(false);
    const [errors, setErrors] = useState({
        name: [],
        description: [],
        type: [],
        project_type_id: [],
        remuneration_type_id: [],
    });

    const quillModule = quillConfig.getQuillModuleForProject();
    const quillFormat = quillConfig.getQuillFormatForProject();

    const [types, setTypes] = useState([]);
    const [remunerationTypes, setRemunerationTypes] = useState([]);
    const [loadingLookups, setLoadingLookups] = useState(false);
    const [lookupError, setLookupError] = useState("");

    const history = useHistory();

    useEffect(() => {
        const fetchLookups = async () => {
            try {
                setLoadingLookups(true);
                setLookupError("");

                const projectTypes = await projectService.getAllTypeProject();
                setTypes(projectTypes || []);

                const rtypes = await projectService.getAllRemunerationTypes();
                setRemunerationTypes(rtypes || []);
            } catch (e) {
                console.error(e);
                setLookupError("Impossible de charger les listes (types & rémunérations).");
            } finally {
                setLoadingLookups(false);
            }
        };
        fetchLookups();
    }, []);

    const handleClose = () => {
        setErrors({});
        setShow(false);
    };
    const handleShow = () => setShow(true);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoadingSubmit(true);

        const newErrors = {};
        if (!name) newErrors.name = ["Le nom du projet est requis."];
        if (!type) newErrors.project_type_id = ["Le type de projet est requis."];
        if (!remunerationTypeId) newErrors.remuneration_type_id = ["Le type de rémunération est requis."];

        if (Object.keys(newErrors).length > 0) {
            setErrors((prev) => ({ ...prev, ...newErrors }));
            setLoadingSubmit(false);
            return;
        }

        const data = {
            name,
            description,
            project_type_id: Number(type),
            remuneration_type_id: Number(remunerationTypeId),
        };

        projectService
            .createProject(data)
            .then((result) => {
                if (typeof loadData === "function") loadData();
                history.push(`/projects/${result.id}/dashboard`);
            })
            .catch((error) => {
                setErrors(error?.response?.data?.errors || {});
            })
            .finally(() => setLoadingSubmit(false));
    };

    const showError = (field) =>
        errors[field] && errors[field].length > 0 ? errors[field][0] : null;

    return (
        <>
            <button className="asako-btn asako-btn-primary" onClick={handleShow}>
                <i className="bi bi-plus"></i> Ajouter un projet
            </button>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal">
                <Form onSubmit={handleSubmit} className="project-form">
                    <Modal.Header className="header">
                        <Modal.Title>Ajouter un Projet</Modal.Title>
                        <i className="bi bi-x-lg" onClick={handleClose}></i>
                    </Modal.Header>

                    <Modal.Body>
                        {/* Nom */}
                        <Form.Group controlId="AddProjectFormName" className="project__form--group mb-3">
                            <Form.Label>
                                <span><i className="bi bi-house"></i></span> Nom du projet<FormRequired />
                            </Form.Label>
                            <Form.Control
                                type="text"
                                autoFocus
                                placeholder="Nom du projet"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="project__form--input"
                                isInvalid={!!showError("name")}
                            />
                            <Form.Control.Feedback type="invalid">
                                {showError("name")}
                            </Form.Control.Feedback>
                        </Form.Group>

                        {/* Type de projet */}
                        <Form.Group controlId="AddProjectFormType" className="project__form--group mb-3">
                            <Form.Label className="project__form--label">
                                <span><i className="bi bi-tags"></i></span> Type de projet<FormRequired />
                            </Form.Label>
                            <Form.Select
                                className="form-control project__form--input"
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                disabled={loadingLookups || !!lookupError}
                                isInvalid={!!showError("project_type_id")}
                            >
                                <option value="" disabled>
                                    {loadingLookups ? "Chargement..." : "Choisissez le type du projet"}
                                </option>
                                {types.map((item) => (
                                    <option value={item.id} key={item.id}>{item.name}</option>
                                ))}
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">
                                {showError("project_type_id")}
                            </Form.Control.Feedback>
                        </Form.Group>

                        {/* Type de rémunération (dynamique) */}
                        <Form.Group controlId="AddProjectFormRemunerationType" className="project__form--group mb-3">
                            <Form.Label className="project__form--label">
                                <span><i className="bi bi-cash-coin"></i></span> Type de rémunération<FormRequired />
                            </Form.Label>

                            <Form.Select
                                className="form-control project__form--input text-capitalize"
                                value={remunerationTypeId}
                                onChange={(e) => setRemunerationTypeId(e.target.value)}
                                disabled={loadingLookups || !!lookupError}
                                isInvalid={!!showError("remuneration_type_id")}
                            >
                                <option value="" disabled>
                                    {loadingLookups ? "Chargement..." : "Choisissez le type de rémunération"}
                                </option>
                                {remunerationTypes.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name}
                                    </option>
                                ))}
                            </Form.Select>

                            {lookupError && (
                                <div className="text-danger small mt-1">{lookupError}</div>
                            )}

                            <Form.Control.Feedback type="invalid">
                                {showError("remuneration_type_id")}
                            </Form.Control.Feedback>
                        </Form.Group>

                        {/* Description */}
                        <Form.Group controlId="AddProjectFormDescription" className="project__form--group description-form mb-3">
                            <Form.Label>
                                <span><i className="bi bi-info-circle"></i></span> Description<FormRequired />
                            </Form.Label>
                            <ReactQuill
                                theme="snow"
                                value={description}
                                onChange={(value) => setDescription(value)}
                                modules={quillModule}
                                formats={quillFormat}
                                placeholder="Écrivez la description ici..."
                            />
                            <Form.Control isInvalid={!!showError("description")} style={{ display: "none" }} />
                            <Form.Control.Feedback type="invalid">
                                {showError("description")}
                            </Form.Control.Feedback>
                        </Form.Group>
                    </Modal.Body>

                    <Modal.Footer>
                        <button className="asako-btn asako-btn-secondary" onClick={handleClose} type="button">
                            Fermer
                        </button>
                        <button className="asako-btn asako-btn-primary" disabled={loadingSubmit}>
                            Ajouter {loadingSubmit && <Spinner size="sm" />}
                        </button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
}

export default AddProjectModal;