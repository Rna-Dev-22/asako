import React, { useState } from "react";
import { Form, Modal, Spinner } from "react-bootstrap";
import ReactQuill from "react-quill";
import projectService from "services/projectService";
import quillConfig from "config/quillConfig";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import FormRequired from "components/FormRequired";
import "react-quill/dist/quill.snow.css";
import notifyService from "services/notifyService";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";
import { useProjectLookup } from "contexts/ProjectLookupContext";
import { useProfil } from "contexts/ProfilContext";

const AddProjectModal = ({ loadData }) => {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [type, setType] = useState("");
    const [nif, setNif] = useState("");
    const [stat, setStat] = useState("");
    const [rcs, setRcs] = useState("");
    const [adress, setAdress] = useState("");
    const [phone_number, setPhoneNumber] = useState("");
    const [email, setEmail] = useState("");
    const [remunerationTypeId, setRemunerationTypeId] = useState("");

    const [show, setShow] = useState(false);
    const [loadingSubmit, setLoadingSubmit] = useState(false);
    const [errors, setErrors] = useState({
        name: [],
        description: [],
        type: [],
        nif: [],
        stat: [],
        rcs: [],
        adress: [],
        phone_number: [],
        email: [],
        project_type_id: [],
        remuneration_type_id: [],
    });

    const quillModule = quillConfig.getQuillModuleForProject();
    const quillFormat = quillConfig.getQuillFormatForProject();

    const { types, remunerationTypes } = useProjectLookup();

    const history = useHistory();
    const { setProjectId } = useProfil();

    const handleClose = () => {
        setErrors({});
        setShow(false);
    };
    const handleShow = () => setShow(true);

    const handleSubmit = (e) => {
        e.preventDefault();
        setErrors({});
        setLoadingSubmit(true);

        const newErrors = {};
        if (!name) newErrors.name = ["Le nom du projet est requis."];
        if (!type) newErrors.project_type_id = ["Le type de projet est requis."];
        if (!adress) newErrors.adress = ["L'adresse du projet est requis."];
        if (!phone_number) newErrors.phone_number = ["Le numéro de téléphone du projet est requis."];
        if (!email) newErrors.email = ["L'email du projet est requis."];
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
            nif,
            stat,
            rcs,
            adress,
            phone_number,
            email,
            remuneration_type_id: Number(remunerationTypeId),
        };

        projectService
            .createProject(data)
            .then((result) => {
                if (typeof loadData === "function") loadData();
                setProjectId(result.id);
                history.push(`/projects/${result.id}/dashboard`);
            })
            .catch((error) => {
                if (error.response && error.response.status === 422) {
                    setErrors(error.response.data.errors);
                } else {
                    notifyService.error("Une erreur serveur est survenue.");
                }
            })
            .finally(() => setLoadingSubmit(false));
    };

    const showError = (field) => {
        if (errors[field] && errors[field].length > 0) {
            return errors[field][0];
        }
        return null;
    };

    return (
        <>
            <button className="asako-btn asako-btn-primary" onClick={handleShow}>
                <i className="bi bi-plus"></i> Ajouter un projet
            </button>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal" size="xl">
                <Form onSubmit={handleSubmit} className="project-form">
                    <Modal.Header className="header">
                        <Modal.Title>Ajouter un Projet</Modal.Title>
                        <i className="bi bi-x-lg" onClick={handleClose}></i>
                    </Modal.Header>

                    <Modal.Body>
                        <div className="row">
                            {/* Colonne gauche */}
                            <div className="col-md-6">
                                {/* Nom */}
                                <Form.Group controlId="AddProjectFormName" className="project__form--group mb-3">
                                    <Form.Label>
                                        <span>
                                            <i className="bi bi-house"></i>
                                        </span>{" "}
                                        Nom du projet
                                        <FormRequired />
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
                                    <Form.Control.Feedback type="invalid">{showError("name")}</Form.Control.Feedback>
                                </Form.Group>

                                {/* NIF du projet */}
                                <Form.Group controlId="AddProjectFormNif" className="project__form--group mb-3">
                                    <Form.Label>
                                        <span>
                                            <i className="bi bi-file-earmark-check"></i>
                                        </span>{" "}
                                        NIF
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="NIF"
                                        value={nif}
                                        onChange={(e) => setNif(e.target.value)}
                                        className="project__form--input"
                                        isInvalid={!!showError("nif")}
                                    />
                                    <Form.Control.Feedback type="invalid">{showError("nif")}</Form.Control.Feedback>
                                </Form.Group>

                                {/* STAT du projet */}
                                <Form.Group controlId="AddProjectFormStat" className="project__form--group mb-3">
                                    <Form.Label>
                                        <span>
                                            <i className="bi bi-file-earmark-check"></i>
                                        </span>{" "}
                                        STAT
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="STAT"
                                        value={stat}
                                        onChange={(e) => setStat(e.target.value)}
                                        className="project__form--input"
                                        isInvalid={!!showError("stat")}
                                    />
                                    <Form.Control.Feedback type="invalid">{showError("stat")}</Form.Control.Feedback>
                                </Form.Group>

                                {/* RCS du projet */}
                                <Form.Group controlId="AddProjectFormRcs" className="project__form--group mb-3">
                                    <Form.Label>
                                        <span>
                                            <i className="bi bi-file-earmark-check"></i>
                                        </span>{" "}
                                        RCS
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="RCS"
                                        value={rcs}
                                        onChange={(e) => setRcs(e.target.value)}
                                        className="project__form--input"
                                        isInvalid={!!showError("rcs")}
                                    />
                                    <Form.Control.Feedback type="invalid">{showError("rcs")}</Form.Control.Feedback>
                                </Form.Group>

                                {/* Type de projet */}
                                <Form.Group controlId="AddProjectFormType" className="project__form--group mb-3">
                                    <Form.Label className="project__form--label">
                                        <span>
                                            <i className="bi bi-tags"></i>
                                        </span>{" "}
                                        Type de projet
                                        <FormRequired />
                                    </Form.Label>
                                    <Form.Select
                                        className="form-control project__form--input"
                                        value={type}
                                        onChange={(e) => setType(e.target.value)}
                                        isInvalid={!!showError("project_type_id")}
                                    >
                                        <option value="" disabled>
                                            Choisissez le type du projet
                                        </option>
                                        {types.map((item) => (
                                            <option value={item.id} key={item.id}>
                                                {item.name}
                                            </option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {showError("project_type_id")}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </div>

                            {/* Colonne droite */}
                            <div className="col-md-6">
                                {/* Adresse du projet */}
                                <Form.Group controlId="AddProjectFormAdress" className="project__form--group mb-3">
                                    <Form.Label>
                                        <span>
                                            <i className="bi bi-house-check"></i>
                                        </span>{" "}
                                        Adresse
                                        <FormRequired />
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Adresse du projet"
                                        value={adress}
                                        onChange={(e) => setAdress(e.target.value)}
                                        className="project__form--input"
                                        isInvalid={!!showError("adress")}
                                    />
                                    <Form.Control.Feedback type="invalid">{showError("adress")}</Form.Control.Feedback>
                                </Form.Group>

                                {/* Numero de téléphone du projet */}
                                <Form.Group controlId="AddProjectFormPhone" className="project__form--group mb-3">
                                    <Form.Label>
                                        <span>
                                            <i className="bi bi-telephone"></i>
                                        </span>{" "}
                                        Numéro de téléphone
                                        <FormRequired />
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="ex: 033 00 111 22"
                                        value={phone_number}
                                        onChange={(e) => setPhoneNumber(formatPhoneNumberMGA(e.target.value))}
                                        className="project__form--input"
                                        isInvalid={!!showError("phone_number")}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {showError("phone_number")}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                {/* Email du projet */}
                                <Form.Group controlId="AddProjectFormEmail" className="project__form--group mb-3">
                                    <Form.Label>
                                        <span>
                                            <i className="bi bi-envelope-at"></i>
                                        </span>{" "}
                                        Email
                                        <FormRequired />
                                    </Form.Label>
                                    <Form.Control
                                        type="email"
                                        placeholder="Email du projet"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="project__form--input"
                                        isInvalid={!!showError("email")}
                                    />
                                    <Form.Control.Feedback type="invalid">{showError("email")}</Form.Control.Feedback>
                                </Form.Group>

                                {/* Type de rémunération (dynamique) */}
                                <Form.Group
                                    controlId="AddProjectFormRemunerationType"
                                    className="project__form--group mb-3"
                                >
                                    <Form.Label className="project__form--label">
                                        <span>
                                            <i className="bi bi-cash-coin"></i>
                                        </span>{" "}
                                        Type de rémunération
                                        <FormRequired />
                                    </Form.Label>

                                    <Form.Select
                                        className="form-control project__form--input text-capitalize"
                                        value={remunerationTypeId}
                                        onChange={(e) => setRemunerationTypeId(e.target.value)}
                                        isInvalid={!!showError("remuneration_type_id")}
                                    >
                                        <option value="" disabled>
                                            Choisissez le type de rémunération
                                        </option>
                                        {remunerationTypes.map((item) => (
                                            <option key={item.id} value={item.id}>
                                                {item.name}
                                            </option>
                                        ))}
                                    </Form.Select>

                                    <Form.Control.Feedback type="invalid">
                                        {showError("remuneration_type_id")}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </div>
                        </div>

                        {/* Description sur toute la largeur */}
                        <div className="row">
                            <div className="col-12">
                                {/* Description */}
                                <Form.Group
                                    controlId="AddProjectFormDescription"
                                    className="project__form--group description-form mb-3"
                                >
                                    <Form.Label>
                                        <span>
                                            <i className="bi bi-info-circle"></i>
                                        </span>{" "}
                                        Description
                                        <FormRequired />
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
                            </div>
                        </div>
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
};

export default AddProjectModal;
