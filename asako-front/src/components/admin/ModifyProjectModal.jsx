import React, { useEffect, useState } from "react";
import { Form, Modal } from "react-bootstrap";
import projectService from "services/projectService";
import ReactQuill from "react-quill";
import quillConfig from "config/quillConfig";
import FormRequired from "components/FormRequired";
import '../../assets/css/admin/project.scss';
import 'react-quill/dist/quill.snow.css';
import notifyService from "services/notifyService";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";

const ModifyProjectModal = ({data, loadData, update}) => {
    const initialData = data;
    const [name, setName] = useState(data.name);
    const [description, setDescription] = useState(data.description);
    const [type, setType] = useState(data.project_type_id);
    const [nif, setNif] = useState(data.nif);
    const [stat, setStat] = useState(data.stat);
    const [rcs, setRcs] = useState(data.rcs);
    const [adress, setAdress] = useState(data.adress);
    const [phone_number, setPhoneNumber] = useState(data.phone_number);
    const [email, setEmail] = useState(data.email);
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
    });
    const quillModule = quillConfig.getQuillModuleForProject();
    const quillFormat = quillConfig.getQuillFormatForProject();
      
    const [types, setTypes] = useState([]);
    useEffect(() => {
        projectService.getAllTypeProject()
        .then(result => {
            setTypes(result);
            if (data && Object.keys(data).length > 0) {
                let typeId = data.project_type_id?.toString() || "";
                if (!typeId && data.project_type) {
                    const foundType = result.find(t => t.name === data.project_type);
                    typeId = foundType ? foundType.id.toString() : "";
                }
                setType(typeId);
            }
        })
        .catch(error => console.error("Error fetching project types:", error));

        if (data && Object.keys(data).length > 0) {
        setName(data.name || "");
        setDescription(data.description || "");
        setType(data.project_type_id?.toString() || "");
        setNif(data.nif || "");
        setStat(data.stat || "");
        setRcs(data.rcs || "");
        setAdress(data.adress || "");
        setPhoneNumber(data.phone_number || "");
        setEmail(data.email || "");

    }
}, [data]);
   
    const [show, setShow] = useState(false);


    const handleClose = () => {
        setShow(false);
        initValue();
    };
    const handleShow = () => setShow(true);

    const showError = (field) => {
        if (errors[field] && errors[field].length > 0) {
          return errors[field][0]; 
        }
        return null;
    };

    const initValue = () => {
        setName(data.name);
        setDescription(data.description);
        let typeId = data.project_type_id?.toString() || "";
        if (!typeId && data.project_type) {
            const foundType = types.find(t => t.name === data.project_type);
            typeId = foundType ? foundType.id.toString() : "";
        }
        setType(typeId);
        setNif(data.nif);
        setStat(data.stat);
        setRcs(data.rcs);
        setAdress(data.adress);
        setPhoneNumber(data.phone_number);
        setEmail(data.email);
        setErrors({
            name: [],
            description: [],
            type: [],
            nif: [],
            stat: [],
            rcs: [],
            adress: [],
            phone_number: [],
            email: [],
        });
    }

    useEffect(() => {
}, [data, types]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = {
            name: name,
            description: description,
            project_type_id: parseInt(type),
            nif: nif,
            stat: stat,
            rcs: rcs,
            adress: adress,
            phone_number: phone_number,
            email: email,
        };
        projectService.updateProject(data, initialData.id)
        .then((updatedProject) => {
            notifyService.success(
            <div>
                {`Le projet "${data.name}" a été mis à jour avec succès`}
                <br />
                Veuillez patienter... la page va se recharger
            </div>,
            { duration: 1000 }
            );

            update(updatedProject);
            setShow(false);
            setTimeout(() => {
                window.location.reload();
            }, 3000);
        })
        .catch(error => setErrors(error.response.data.errors));
    }


    return (
        <>
    <button className="asako-btn-icon asako-btn-primary-reverse" title="Modifier le projet" onClick={handleShow}>
        <i className="bi bi-pencil-fill"></i>
    </button>

    <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal" size="xl">
        <Form onSubmit={handleSubmit} className="project-form">
        <Modal.Header className="header">
            <Modal.Title>{initialData.name}</Modal.Title>
            <i className="bi bi-x-lg" onClick={handleClose}></i>
        </Modal.Header>
        <Modal.Body>
            <div className="row">
                {/* Colonne gauche */}
                <div className="col-md-6">
                    <Form.Group controlId="UpdateProjectFormName" className="project__form--group mb-3">
                        <Form.Label>
                            <span> <i className="bi bi-house"></i> </span>
                            Nom du projet<FormRequired />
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

                    <Form.Group controlId="UpdateProjectFormNif" className="project__form--group mb-3">
                        <Form.Label>
                            <span> <i className="bi bi-file-earmark-check"></i> </span>
                            NIF du projet
                        </Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="NIF du projet"
                            name="text"
                            value={nif}
                            onChange={e => setNif(e.target.value)}
                            className="project__form--input"
                            isInvalid={!!showError('nif')}
                        />
                        <Form.Control.Feedback type="invalid">
                            {showError('nif')}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group controlId="UpdateProjectFormStat" className="project__form--group mb-3">
                        <Form.Label>
                            <span> <i className="bi bi-file-earmark-check"></i> </span>
                            STAT du projet
                        </Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="STAT du projet"
                            name="text"
                            value={stat}
                            onChange={e => setStat(e.target.value)}
                            className="project__form--input"
                            isInvalid={!!showError('stat')}
                        />
                        <Form.Control.Feedback type="invalid">
                            {showError('stat')}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group controlId="UpdateProjectFormRcs" className="project__form--group mb-3">
                        <Form.Label>
                            <span> <i className="bi bi-file-earmark-check"></i> </span>
                            RCS du projet
                        </Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="RCS du projet"
                            name="text"
                            value={rcs}
                            onChange={e => setRcs(e.target.value)}
                            className="project__form--input"
                            isInvalid={!!showError('rcs')}
                        />
                        <Form.Control.Feedback type="invalid">
                            {showError('rcs')}
                        </Form.Control.Feedback>
                    </Form.Group>
                </div>

                {/* Colonne droite */}
                <div className="col-md-6">
                    <Form.Group controlId="UpdateProjectFormAdress" className="project__form--group mb-3">
                        <Form.Label>
                            <span> <i className="bi bi-geo-alt"></i></span>
                            Adresse du projet<FormRequired />
                        </Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Adresse du projet"
                            name="text"
                            value={adress}
                            onChange={e => setAdress(e.target.value)}
                            className="project__form--input"
                            isInvalid={!!showError('adress')}
                        />
                        <Form.Control.Feedback type="invalid">
                            {showError('adress')}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group controlId="UpdateProjectFormPhoneNumber" className="project__form--group mb-3">
                        <Form.Label>
                            <span> <i className="bi bi-telephone"></i> </span>
                            Numéro de téléphone du projet<FormRequired />
                        </Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Numéro de téléphone du projet"
                            name="text"
                            value={phone_number}
                            onChange={e => setPhoneNumber(formatPhoneNumberMGA(e.target.value))}
                            className="project__form--input"
                            isInvalid={!!showError('phone_number')}
                        />
                        <Form.Control.Feedback type="invalid">
                            {showError('phone_number')}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group controlId="UpdateProjectFormEmail" className="project__form--group mb-3">
                        <Form.Label>
                            <span> <i className="bi bi-envelope-at"></i> </span>
                            Email du projet<FormRequired />
                        </Form.Label>
                        <Form.Control
                            type="email"
                            placeholder="Email du projet"
                            name="text"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="project__form--input"
                            isInvalid={!!showError('email')}
                        />
                        <Form.Control.Feedback type="invalid">
                            {showError('email')}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group controlId="UpdateProjectFormType" className="project__form--group mb-3">
                        <Form.Label className="project__form--label">
                            <span> <i className="bi bi-tags"></i> </span>
                            Type de projet<FormRequired />
                        </Form.Label>
                        <Form.Select 
                            className="form-control project__form--input"
                            value={type}
                            onChange={e => setType(e.target.value)}
                        >
                            {types.map((item) => 
                                <option value={item.id} key={item.id}>{item.name}</option>
                            )}                            
                        </Form.Select>
                    </Form.Group>
                </div>
            </div>

            {/* Description sur toute la largeur */}
            <div className="row">
                <div className="col-12">
                    <Form.Group controlId="UpdateProjectFormDescription" className="project__form--group description-form mb-3">
                        <Form.Label>
                            <span> <i className="bi bi-info-circle"></i> </span>
                            Description du projet:<FormRequired />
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
                </div>
            </div>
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

export default ModifyProjectModal;