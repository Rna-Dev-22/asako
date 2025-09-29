import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import projectService from "services/projectService";
import notifyService from "services/notifyService";
import { Modal, Form } from "react-bootstrap";

const CatalogueForm = () => {
    const { projectId } = useParams();
    const [isCatalogueActive, setIsCatalogueActive] = useState(false);
    const [catalogueName, setCatalogueName] = useState("");
    const [errorname, setErrorname] = useState("");
    const [showPopup, setShowPopup] = useState(false);

    useEffect(() => {
        if (projectId) {
            projectService.getCatalogueBool(projectId)
                .then(result => setIsCatalogueActive(result))
                .catch(err => console.error(err));
            projectService.getCatalogueName(projectId)
                .then(result => {
                    if (result && result) {
                        setCatalogueName(result);
                    }
                })
                .catch(err => console.error(err));
        }
    }, [projectId]);

    const handleInputChange = (e) => {
        setCatalogueName(e.target.value);
    };

    const handleValidate = async () => {
        if (!catalogueName.trim()) {
            setErrorname("Le nom du catalogue est obligatoire");
            return;
        }
        setErrorname("");
        try {
            const updatedName = await projectService.updateCatalogueName(projectId, catalogueName);
            setCatalogueName(updatedName.catalogue_name);
            setShowPopup(false);
            notifyService.success("page ajoutée avec succès");
        } catch (error) {
            console.error("Erreur lors de la mise à jour du catalogue:", error);
            setErrorname("Ce nom existe déjà, veuillez en choisir un autre.");
        }
    };

    const handleCatalogueToggle = async () => {
        const newState = !isCatalogueActive;
        try {
            const updatedValue = await projectService.updateCatalogueBool(projectId, newState);
            setIsCatalogueActive(updatedValue);
            if (updatedValue) {
                setShowPopup(true);
            } else {
                setShowPopup(false);
                setCatalogueName("");
            }
        } catch (error) {
            console.error("Erreur lors de la mise à jour du catalogue:", error);
        }
    };


    const handleClose = () => {
        setErrorname({});
        setShowPopup(false);
        setIsCatalogueActive(!isCatalogueActive);
    };

    return (
        <>
            <div className="bg-white rounded shadow-sm p-4 mt-3 d-flex justify-content-between align-items-center">
                <div>
                    <div className="h4 mb-1">Catalogue pour le client</div>
                    <p className="mb-0">
                        Activez cette fonctionnalité afin que l’application génère automatiquement une
                        interface dédiée, permettant à vos clients de consulter vos produits et de passer
                        commande
                    </p>
                    {isCatalogueActive && !showPopup ? (
                        <p className="mb-0 mt-3">
                            Lien de votre catalogue :{" "}
                            <Link to={`/catalogue/${catalogueName}`} target="_blank">
                                {catalogueName}
                            </Link>
                        </p>
                    ):(<p></p>)}
                </div>
                <label className="switch">
                    <input
                        type="checkbox"
                        checked={isCatalogueActive}
                        onChange={handleCatalogueToggle}
                    />
                    <span className="slider round"></span>
                </label>
                <Modal show={showPopup} onHide={() => setShowPopup(false)} centered dialogClassName="asako__modal">
                    <Form onSubmit={(e) => { e.preventDefault(); handleValidate(); }}>
                        <Modal.Header >
                            <Modal.Title>Créer votre identifiant unique pour le catalogue</Modal.Title>
                            <i className="bi bi-x-lg" onClick={handleClose}></i>
                        </Modal.Header>
                        <Modal.Body>
                            <p>
                                Cet identifiant servira à générer un lien comme :
                                <br />
                                /catalogue/votre-identifiant
                                <br />
                                permettant à vos clients de consulter vos produits et de passer commande
                            </p>
                            <Form.Group>
                                <Form.Control
                                    type="text"
                                    placeholder="Nom unique du catalogue"
                                    value={catalogueName}
                                    onChange={handleInputChange}
                                    isInvalid={!!errorname}
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errorname}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Modal.Body>
                        <Modal.Footer>
                            <button className="asako-btn asako-btn-primary w-100" type="submit">
                                Enregistrer
                            </button>
                        </Modal.Footer>
                    </Form>
                </Modal>

            </div>
        </>
    );
};

export default CatalogueForm;
