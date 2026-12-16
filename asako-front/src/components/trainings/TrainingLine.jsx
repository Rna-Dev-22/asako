import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import RemoveTrainingModal from "./RemoveTrainingModal";

const MAX_LINES = 3;
const OVERFLOW_MARGIN_PX = 2;
const DEFAULT_LINE_HEIGHT = 20;

const formatNumber = (num) => (typeof num === "number" ? num.toLocaleString("fr-FR") : num);

const TrainingLine = ({ training, onEdit, onDelete, onOpenDetails }) => {
    const [show, setShow] = useState({
        nom: false,
        description: false,
        duree_seance: false,
        duree_formation: false,
        type: false,
    });
    const [overflow, setOverflow] = useState({
        nom: false,
        description: false,
        duree_seance: false,
        duree_formation: false,
        type: false,
    });
    const nomRef = useRef(null);
    const descriptionRef = useRef(null);
    const dureeSeanceRef = useRef(null);
    const dureeFormationRef = useRef(null);
    const typeRef = useRef(null);
    // Objet stable : sinon checkOverflow (et l'effet) changeraient à chaque rendu
    const refs = useMemo(
        () => ({
            nom: nomRef,
            description: descriptionRef,
            duree_seance: dureeSeanceRef,
            duree_formation: dureeFormationRef,
            type: typeRef,
        }),
        [],
    );

    const checkOverflow = useCallback(
        (key) => {
            const ref = refs[key].current;
            if (!ref) return false;
            const lineHeight = parseFloat(getComputedStyle(ref).lineHeight) || DEFAULT_LINE_HEIGHT;
            return ref.scrollHeight > lineHeight * MAX_LINES + OVERFLOW_MARGIN_PX;
        },
        [refs],
    );

    useEffect(() => {
        setOverflow({
            nom: checkOverflow("nom"),
            description: checkOverflow("description"),
            duree_seance: checkOverflow("duree_seance"),
            duree_formation: checkOverflow("duree_formation"),
            type: checkOverflow("type"),
        });
    }, [training, show.nom, show.description, show.duree_seance, show.duree_formation, show.type, checkOverflow]);

    function CellText({ value, cellKey, isHtml }) {
        const className = ["td-three-lines", show[cellKey] ? "show-all" : ""].join(" ");
        return (
            <>
                <div
                    ref={refs[cellKey]}
                    className={className}
                    style={{ whiteSpace: "pre-line" }}
                    {...(isHtml ? { dangerouslySetInnerHTML: { __html: value } } : {})}
                >
                    {!isHtml ? value : null}
                </div>
                <div className="voir-plus-container">
                    {overflow[cellKey] && !show[cellKey] && (
                        <button
                            className="voir-plus-btn"
                            type="button"
                            onClick={() => setShow((s) => ({ ...s, [cellKey]: true }))}
                        >
                            Voir plus
                        </button>
                    )}
                    {show[cellKey] && (
                        <button
                            className="voir-plus-btn"
                            type="button"
                            onClick={() => setShow((s) => ({ ...s, [cellKey]: false }))}
                        >
                            Voir moins
                        </button>
                    )}
                </div>
            </>
        );
    }

    const [showRemoveModal, setShowRemoveModal] = useState(false);

    return (
        <tr>
            <td className="td-break-word text-break">
                <div
                    role="button"
                    className="clickable-name"
                    onClick={() => onOpenDetails && onOpenDetails(training)}
                    title="Voir la fiche formation"
                >
                    <CellText value={training.nom} cellKey="nom" />
                </div>
            </td>
            <td className="description">
                <CellText value={training.description} cellKey="description" isHtml />
            </td>
            <td className="text-right">
                <CellText value={formatNumber(training.duree_seance)} cellKey="duree_seance" />
            </td>
            <td className="text-right">
                <CellText value={formatNumber(training.duree_formation)} cellKey="duree_formation" />
            </td>
            <td className="type">
                <CellText value={training.training_type ? training.training_type.nom_type : ""} cellKey="type" />
            </td>
            <td className="action">
                <div className="d-flex justify-content-center">
                    <div className="asako-btn-group">
                        <OverlayTrigger placement="left" overlay={<Tooltip id="tooltip-modifier">Modifier</Tooltip>}>
                            <button className="asako-btn-icon asako-btn-primary" onClick={() => onEdit(training)}>
                                <i className="bi bi-pencil-fill"></i>
                            </button>
                        </OverlayTrigger>
                        <OverlayTrigger placement="top" overlay={<Tooltip id="tooltip-effacer">Effacer</Tooltip>}>
                            <button
                                className="asako-btn-icon asako-btn-danger"
                                onClick={() => setShowRemoveModal(true)}
                            >
                                <i className="bi bi-trash-fill"></i>
                            </button>
                        </OverlayTrigger>
                    </div>
                </div>

                <RemoveTrainingModal
                    training={training}
                    onDelete={() => {
                        onDelete(training);
                        setShowRemoveModal(false);
                    }}
                    show={showRemoveModal}
                    setShow={setShowRemoveModal}
                />
            </td>
        </tr>
    );
};

export default TrainingLine;
