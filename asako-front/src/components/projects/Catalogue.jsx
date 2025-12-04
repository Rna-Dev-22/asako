import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import projectService from "services/projectService";
import notifyService from "services/notifyService";
import { Modal, Form, Button, Spinner } from "react-bootstrap";
import "../../assets/styles/components/_catalogueParametre.scss"
import utilService from "services/utilService";

const CatalogueForm = () => {
    const { projectId } = useParams();
    const [isCatalogueActive, setIsCatalogueActive] = useState(false);
    const [catalogueName, setCatalogueName] = useState("");
    const [errorname, setErrorname] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showOutOfStock, setShowOutOfStock] = useState(false);
    const domainOrigin = window.location.origin;

    useEffect(() => {
        if (projectId) {
            projectService.getCatalogueBool(projectId)
                .then(result => {
                    setIsCatalogueActive(result.an_bolean_catalogue);
                    setShowOutOfStock(result.show_oos)
                })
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
        const value = e.target.value;
        if (!utilService.isWithoutSpecialChar(value)) {
            setErrorname("Les valeurs valides sont uniquement des chiffres et des lettres, pas de caractère spécial ni d'espace.");
            return; 
        }
        setCatalogueName(value);
        setErrorname("");
    };

    const handleValidate = async (isEdit) => {
        if (!catalogueName.trim()) {
            setErrorname("Le nom du catalogue est obligatoire");
            notifyService.error("le nom du catalogue est aobligatoire");
            return;
        }
        setErrorname("");
        try {
            setLoading(true);
            const updatedName = await projectService.updateCatalogueName(projectId, catalogueName);
            await projectService.updateCatalogueBool(projectId, true);
            setCatalogueName(updatedName.catalogue_name);
            setShowPopup(false);
            setIsCatalogueActive(true);
            if (isEdit) {
                notifyService.success("Nom de catalogue modifié avec succès");
            } else {
                notifyService.success("Page ajoutée avec succès");
            }
        } catch (error) {
            console.error("Erreur lors de la mise à jour du catalogue:", error);
            setErrorname("Ce nom existe déjà, veuillez en choisir un autre.");
        }
        finally { setLoading(false); }
    };


    const handleCatalogueToggle = () => {
        const newState = !isCatalogueActive;
        if (newState) {
            setErrorname("");
            setShowPopup(true);
        } else {
            setShowConfirm(true);
        }
    };

    const confirmDisable = async () => {
        try {
            setLoading(true);
            await projectService.updateCatalogueBool(projectId, false);
            setIsCatalogueActive(false);
            setShowConfirm(false);
            notifyService.success("Catalogue désactivé avec succès");
        } catch (error) {
            console.error("Erreur lors de la désactivation:", error);
        } finally {
            setLoading(false);
        }
    };

    const cancelDisable = () => {
        setShowConfirm(false);
    };

    const handleClose = () => {
        setShowPopup(false);
    };

    const handleShowOutOfStock = async (e) => {
        const checked = e.target.checked;
        setShowOutOfStock(checked);
        await projectService.updateShowOosBool(projectId,checked);
    };

    return (
        <>
            <div className="bg-white p-4 d-flex justify-content-between align-items-center">
                <div className="catalogue">
                    <h4>Catalogue pour le client</h4>
                    <hr className="my-2" />
                    <div className="d-flex justify-content-between align-items-center">
                        <p className="mb-2 wrap">
                            Activez cette fonctionnalité afin que l’application génère automatiquement une
                            interface dédiée, permettant à vos clients de consulter vos produits et de passer
                            commande
                        </p>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={isCatalogueActive}
                                onChange={handleCatalogueToggle}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>
                    {isCatalogueActive && !showPopup ? (
                        <>
                            <div className="mb-0 mt-2">
                                <p>
                                    Lien de votre catalogue :{" "}
                                    <Link to={`/catalogue/${catalogueName}`} target="_blank">
                                        {domainOrigin}/catalogue/{catalogueName}
                                    </Link>
                                </p>
                                <p className="mb-0"><b>Modification du nom de catalogue</b></p>
                                {errorname && (
                                    <p className="form-error mt-1 mb-1">{errorname}</p>
                                )}
                                <div className="bg-white rounded d-flex flex-wrap gap-2 ">
                                    <input
                                        type="text"
                                        placeholder="Nouveau nom de votre catalogue"
                                        value={catalogueName}
                                        onChange={handleInputChange}
                                        isInvalid={!!errorname}
                                        className="form-control w-100"
                                        required
                                    />
                                    <Button
                                        className="asako-btn asako-btn-primary w-100 w-sm-auto mt-2"
                                        onClick={() => handleValidate(false)}
                                    >
                                        {loading ? (<><Spinner animation="border" size="sm" /> Modification...</>) : "Modifier"}
                                    </Button>
                                </div>
                            </div>
                            <div className="mt-3">
                                <p className="mb-0"><b>Options avancées</b></p>
                                <div className="d-flex justify-content-between align-items-center">
                                    <p className="mb-0 flex-grow-1 me-3">
                                        Afficher dans le catalogue les produits qui ne sont pas en stock (quantité égale à 0)
                                    </p>
                                    <label className="switch">
                                        <input
                                            type="checkbox"
                                            checked={showOutOfStock}
                                            onChange={handleShowOutOfStock}
                                        />
                                        <span className="slider round"></span>
                                    </label>
                                </div>
                            </div>
                        </>
                    ) : (<p></p>)}
                </div>
                <Modal show={showPopup} onHide={() => setShowPopup(false)} centered dialogClassName="asako__modal">
                    <Form onSubmit={(e) => { e.preventDefault(); handleValidate(false); }}>
                        <Modal.Header >
                            <Modal.Title>Créer votre identifiant unique pour le catalogue</Modal.Title>
                            <i className="bi bi-x-lg" onClick={handleClose}></i>
                        </Modal.Header>
                        <Modal.Body>
                            <p>
                                Cet identifiant servira à générer un lien comme :
                                <p className="text-violet-gras">
                                    /catalogue/{catalogueName ? catalogueName : "votre-identifiant"}
                                </p>
                                permettant à vos clients de consulter vos produits et de passer commande
                            </p>
                            <Form.Group>
                                <Form.Control
                                    type="text"
                                    placeholder="Identifiant unique pour votre catalogue"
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
                            <button className="asako-btn asako-btn-primary w-100 py-2" type="submit">
                                {loading ? (<><Spinner animation="border" size="sm" /> Enregistrement...</>) : "Enregistrer"}
                            </button>
                        </Modal.Footer>
                    </Form>
                </Modal>
                <Modal show={showConfirm} onHide={cancelDisable} centered>
                    <Modal.Header className="text-white">
                        <Modal.Title>Désactiver le catalogue</Modal.Title>
                        <i className="bi bi-x-lg ms-auto" onClick={cancelDisable}></i>
                    </Modal.Header>
                    <Modal.Body>
                        Êtes-vous sûr de vouloir <strong>désactiver votre espace de catalogue</strong> ?
                    </Modal.Body>
                    <Modal.Footer>
                        <Button className="asako-btn asako-btn-secondary" onClick={cancelDisable} disabled={loading}>
                            Annuler
                        </Button>
                        <Button variant="danger" className="asako-btn asako-btn-danger" onClick={confirmDisable} disabled={loading}>
                            {loading ? (<><Spinner animation="border" size="sm" /> Désactivation...</>) : "Désactiver"}
                        </Button>
                    </Modal.Footer>
                </Modal>
            </div>
        </>
    );
};

export default CatalogueForm;
