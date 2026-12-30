import React, { useState, useRef, useEffect, useMemo } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import teamService from "services/teamService";
import { useHistory } from "react-router-dom";

const DEFAULT_LINE_HEIGHT_PX = 20;
const MAX_REMARK_LINES = 3;
const OVERFLOW_TOLERANCE = 2;

const initialFormationFromStudent = (student) => {
    if (Array.isArray(student?.trainings) && student.trainings.length > 0) {
        return student.trainings.map((t) => {
            const promos = Array.isArray(student?.promotions)
                ? student.promotions
                      .filter((p) => Number(p?.training_id) === Number(t?.id))
                      .map((p) => ({
                          pId: p?.id,
                          pName: p?.nom,
                      }))
                      .filter((p) => p.pName)
                : [];

            return {
                training: t,
                promotions: promos,
            };
        });
    }

    if (Array.isArray(student?.promotions) && student.promotions.length > 0) {
        return student.promotions
            .map((p) => {
                const training = p?.training;

                if (!training?.nom) return null;

                return {
                    training,
                    promotions: [
                        {
                            pId: p?.id,
                            pName: p?.nom,
                        },
                    ],
                };
            })
            .filter(Boolean);
    }

    return [];
};

const formatText = ({ promotions = [], training }) => {
    const trainingName = training?.nom;

    if (!trainingName) return "";

    const promotionNames = promotions.map((p) => p?.pName).filter(Boolean);

    return promotionNames.length > 0 ? `${trainingName} (${promotionNames.join(", ")})` : trainingName;
};

const StudentLine = ({ student, projectId, onEdit, onRemove, onView }) => {
    const history = useHistory();
    const [showFullRemark, setShowFullRemark] = useState(false);
    const [remarkOverflow, setRemarkOverflow] = useState(false);
    const remarkRef = useRef(null);

    const [showFullFormation, setShowFullFormation] = useState(false);
    const [formationOverflow, setFormationOverflow] = useState(false);
    const formationRef = useRef(null);

    const formationList = useMemo(() => initialFormationFromStudent(student), [student]);

    const [formationText, setFormationText] = useState(() => formationList.map(formatText).filter(Boolean).join("\n"));

    const phoneText = (student.phone ?? "").toString().trim();
    const emailText = (student.email ?? "").toString().trim();
    const remarkText = (student.remark ?? "").toString().trim();
    const fullName = `${student.last_name ?? ""} ${student.first_name ?? ""}`.trim() || "Non renseigné";

    useEffect(() => {
        setFormationText(initialFormationFromStudent(student).map(formatText).filter(Boolean).join("\n"));
    }, [student]);

    const studentId = student?.id;
    const studentTrainings = student?.trainings;
    const studentTrainingsCount = student?.trainings_count;

    useEffect(() => {
        let disposed = false;
        const needFetch =
            !formationText && studentId && (!Array.isArray(studentTrainings) || studentTrainings.length === 0);

        if (needFetch && projectId && studentId) {
            (async () => {
                try {
                    const detail = await teamService.getStudentById(projectId, studentId);
                    const trainings = Array.isArray(detail?.trainings) ? detail.trainings : [];
                    const promotions = Array.isArray(detail?.promotions) ? detail.promotions : [];
                    const text = trainings
                        .map((t) => {
                            const promos = promotions
                                .filter((p) => Number(p?.training_id) === Number(t?.id))
                                .map((p) => p?.nom)
                                .filter(Boolean);
                            return promos.length > 0 ? `${t?.nom} (${promos.join(", ")})` : t?.nom;
                        })
                        .filter(Boolean)
                        .join("\n");
                    if (!disposed) setFormationText(text || "");
                } catch {
                    if (!disposed) setFormationText("");
                }
            })();
        }
        return () => {
            disposed = true;
        };
    }, [formationText, projectId, studentId, studentTrainings, studentTrainingsCount]);

    useEffect(() => {
        if (!remarkText) {
            setRemarkOverflow(false);
            return;
        }
        if (remarkRef.current) {
            const el = remarkRef.current;
            const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || DEFAULT_LINE_HEIGHT_PX;
            setRemarkOverflow(el.scrollHeight > lineHeight * MAX_REMARK_LINES + OVERFLOW_TOLERANCE);
        }
    }, [remarkText, showFullRemark]);

    useEffect(() => {
        if (!formationText) {
            setFormationOverflow(false);
            return;
        }
        if (formationRef.current) {
            const el = formationRef.current;
            const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || DEFAULT_LINE_HEIGHT_PX;
            setFormationOverflow(el.scrollHeight > lineHeight * MAX_REMARK_LINES + OVERFLOW_TOLERANCE);
        }
    }, [formationText, showFullFormation]);

    const handleClickPromotionLink = (trainingId, promotionId) => {
        history.push(`/projects/${projectId}/trainings/${trainingId}/promotion/${promotionId}`);
    };

    return (
        <tr className="text-center">
            <td className="td-break-word">{fullName}</td>
            <td className="td-phone">
                {phoneText || <span className="text-muted">Non renseigné</span>}

                {student.is_phone_whatsapp && (
                    <>
                        {" "}
                        <i className="bi bi-whatsapp text-success" title="Disponible sur WhatsApp"></i>
                    </>
                )}
            </td>
            <td className="td-email">{emailText || <span className="text-muted">Non renseigné</span>}</td>
            <td className="td-birthdate">
                {student.birth_date ? new Date(student.birth_date).getFullYear() : "Non renseigné"}
            </td>
            <td className="td-remark">
                {remarkText ? (
                    <>
                        <div ref={remarkRef} className={!showFullRemark ? "remark-three-lines" : "remark-full-lines"}>
                            {remarkText}
                        </div>
                        {remarkOverflow && !showFullRemark && (
                            <div className="d-flex justify-content-center">
                                <button className="voir-plus-btn" type="button" onClick={() => setShowFullRemark(true)}>
                                    Voir plus
                                </button>
                            </div>
                        )}
                        {showFullRemark && (
                            <div className="d-flex justify-content-center">
                                <button
                                    className="voir-plus-btn"
                                    type="button"
                                    onClick={() => setShowFullRemark(false)}
                                >
                                    Voir moins
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <span className="d-block text-muted text-center align-middle">Non renseigné</span>
                )}
            </td>
            <td className="td-facebook">
                {student.facebook_link && student.facebook_name ? (
                    <a
                        href={student.facebook_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="student-facebook-link"
                    >
                        {student.facebook_name}
                    </a>
                ) : student.facebook_name ? (
                    student.facebook_name
                ) : (
                    <span className="text-muted">Non renseigné</span>
                )}
            </td>
            <td className="td-formation no-break-text">
                {formationList.length > 0 ? (
                    <>
                        <div
                            ref={formationRef}
                            className={!showFullFormation ? "remark-three-lines" : "remark-full-lines"}
                        >
                            {formationList.map((formation, index) => (
                                <div key={formation.training?.id || index}>
                                    - {formation.training?.nom}
                                    {formation.promotions.length > 0 && (
                                        <>
                                            {" ("}

                                            {formation.promotions.map((promotion, pIndex) => (
                                                <React.Fragment key={promotion.pId || pIndex}>
                                                    {pIndex > 0 && ", "}

                                                    <span
                                                        role="button"
                                                        tabIndex={0}
                                                        className="clickable-name"
                                                        title="Voir le détail de la promotion"
                                                        onClick={() =>
                                                            handleClickPromotionLink(
                                                                formation.training?.id,
                                                                promotion.pId,
                                                            )
                                                        }
                                                    >
                                                        {promotion.pName}
                                                    </span>
                                                </React.Fragment>
                                            ))}

                                            {")"}
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                        {formationOverflow && !showFullFormation && (
                            <div className="d-flex justify-content-center">
                                <button
                                    className="voir-plus-btn"
                                    type="button"
                                    onClick={() => setShowFullFormation(true)}
                                >
                                    Voir plus
                                </button>
                            </div>
                        )}
                        {showFullFormation && (
                            <div className="d-flex justify-content-center">
                                <button
                                    className="voir-plus-btn"
                                    type="button"
                                    onClick={() => setShowFullFormation(false)}
                                >
                                    Voir moins
                                </button>
                            </div>
                        )}
                    </>
                ) : typeof student?.trainings_count === "number" && student.trainings_count > 0 ? (
                    <span className="text-muted">Chargement…</span>
                ) : (
                    <span className="text-muted">Non renseigné</span>
                )}
            </td>
            <td className="action text-nowrap">
                <div className="d-flex justify-content-center align-items-center">
                    <OverlayTrigger placement="top" overlay={<Tooltip id={`tooltip-voir-${student.id}`}>Voir</Tooltip>}>
                        <button
                            className="asako-btn-icon asako-btn-primary"
                            onClick={() => onView(student)}
                            type="button"
                        >
                            <i className="bi bi-eye-fill"></i>
                        </button>
                    </OverlayTrigger>
                    <OverlayTrigger placement="left" overlay={<Tooltip id="tooltip-modifier">Modifier</Tooltip>}>
                        <button
                            className="asako-btn-icon asako-btn-primary mx-1"
                            onClick={() => onEdit(student)}
                            type="button"
                        >
                            <i className="bi bi-pencil-fill"></i>
                        </button>
                    </OverlayTrigger>
                    <OverlayTrigger placement="top" overlay={<Tooltip id="tooltip-supprimer">Supprimer</Tooltip>}>
                        <button
                            className="asako-btn-icon asako-btn-danger"
                            onClick={() => onRemove(student)}
                            type="button"
                        >
                            <i className="bi bi-trash-fill"></i>
                        </button>
                    </OverlayTrigger>
                </div>
            </td>
        </tr>
    );
};

export default StudentLine;
