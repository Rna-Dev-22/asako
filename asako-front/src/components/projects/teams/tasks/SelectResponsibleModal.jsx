import React, { useEffect, useState } from "react";
import { Modal, Spinner, OverlayTrigger, Tooltip } from "react-bootstrap";
import teamService from "services/teamService";
import FormSelectMultiple from "components/FormSelectMultiple";
import FormText from "components/FormText.jsx";

const SelectResponsibleModal = ({ show, onClose, projectId, onConfirm, admin }) => {
    const isAdmin = admin;
    const [members, setMembers] = useState([]);
    const [selected, setSelected] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        created_at: new Date().toISOString().split("T")[0],
        point: "1"
    });

    useEffect(() => {
        if (show) {
            setLoading(true);
            teamService
                .getMembersByProjectId(projectId)
                .then(result => setMembers(result))
                .catch(err => console.error(err))
                .finally(() => setLoading(false));
        }
    }, [show, projectId]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === "point"
                ? Math.max(1, parseInt(value) || 1).toString()
                : value
        }));
    };

    const handleConfirm = () => {
        const payload = {
            responsables: selected,
            ...formData
        };
        onConfirm(payload);
        onClose();
    };

    return (
        <Modal show={show} onHide={onClose} centered>
            <Modal.Header className="modal_header fs-6 fw-bold">
                <Modal.Title>
                    <i className="bi bi-person-check me-2"></i>
                    Sélectionner des responsables
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                {loading ? (
                    <Spinner animation="border" size="sm" />
                ) : (
                    <>
                        <div className="mb-4">
                            <FormSelectMultiple
                                name="responsables"
                                label="Responsables"
                                placeholder="Sélectionner un ou plusieurs membres"
                                options={members.map(m => ({
                                    label: `${m.first_name} ${m.last_name}`,
                                    value: m.id
                                }))}
                                value={selected}
                                handleChange={e => setSelected(e.target.value)}
                            />
                        </div>

                        <div className="mb-4">
                            <label htmlFor="created_at" className="form-label fw-semibold mb-1">
                                Date d'exécution
                            </label>
                            <input
                                type="date"
                                name="created_at"
                                className="form-control"
                                value={formData.created_at}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="mb-4">
                            <label htmlFor="point" className="form-label fw-semibold mb-1">
                                Point
                            </label>
                            <OverlayTrigger
                                placement="top"
                                overlay={
                                    !isAdmin ? (
                                        <Tooltip id="point-tooltip">
                                            Ce champ est réservé aux administrateurs.
                                        </Tooltip>
                                    ) : <></>
                                }
                            >
                                <span style={{ display: "block" }}>
                                    <FormText
                                        formClass={`input form-control${!isAdmin ? " bg-light text-muted" : ""}`}
                                        type="number"
                                        name="point"
                                        value={formData.point}
                                        placeholder="Points attribués"
                                        min="1"
                                        disabled={!isAdmin}
                                        readOnly={!isAdmin}
                                        {...(isAdmin ? { handleChange } : {})}
                                    />
                                </span>
                            </OverlayTrigger>
                        </div>
                    </>
                )}
            </Modal.Body>

            <Modal.Footer>
                <button className="btn btn-secondary" onClick={onClose}>Annuler</button>
                <button className="btn btn-primary" onClick={handleConfirm}>Confirmer</button>
            </Modal.Footer>
        </Modal>
    );
};

export default SelectResponsibleModal;
