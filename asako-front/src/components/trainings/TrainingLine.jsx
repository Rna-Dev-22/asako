import React, { useState, useEffect, useRef } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import RemoveTrainingModal from "./RemoveTrainingModal";
import { formatShortDate, formatFrenchDate } from "utils/DateFormatter";

const MAX_LINES = 1;

const TrainingLine = ({
  training,
  onEdit,
  onDelete,
}) => {
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [showFullAdv, setShowFullAdv] = useState(false);
  const descRef = useRef(null);
  const advRef = useRef(null);
  const [descOverflow, setDescOverflow] = useState(false);
  const [advOverflow, setAdvOverflow] = useState(false);

  const [showRemoveModal, setShowRemoveModal] = useState(false);

  useEffect(() => {
    if (descRef.current) {
      setDescOverflow(descRef.current.scrollHeight > descRef.current.clientHeight + 2);
    }
    if (advRef.current) {
      setAdvOverflow(advRef.current.scrollHeight > advRef.current.clientHeight + 2);
    }
  }, [training, showFullDesc, showFullAdv]);

  const contentBoxStyle = (showAll) => ({
    display: "-webkit-box",
    WebkitLineClamp: showAll ? "unset" : MAX_LINES,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    textAlign: "left",
    whiteSpace: "pre-line",
    wordBreak: "break-word",
    minWidth: 180,
    maxWidth: 320,
    fontSize: 14,
    lineHeight: "1.4em"
  });

  return (
    <>
      <tr>
        <td style={{ verticalAlign: "top" }}>{training.nom}</td>
        <td className="description" style={{ verticalAlign: "top" }}>
          <div
            ref={descRef}
            style={contentBoxStyle(showFullDesc)}
            dangerouslySetInnerHTML={{ __html: training.description }}
          />
          {descOverflow && !showFullDesc && (
            <button className="voir-plus-btn" type="button" onClick={() => setShowFullDesc(true)}>
              Voir plus
            </button>
          )}
          {showFullDesc && (
            <button className="voir-plus-btn" type="button" onClick={() => setShowFullDesc(false)}>
              Voir moins
            </button>
          )}
        </td>
        <td style={{ verticalAlign: "top" }}>{training.duree_seance}</td>
        <td style={{ verticalAlign: "top" }}>{training.duree_formation}</td>
        <td style={{ verticalAlign: "top" }}>{formatFrenchDate(training.rentre)}</td>
        <td style={{ verticalAlign: "top" }}>{training.prix}</td>
        <td style={{ verticalAlign: "top" }}>{training.training_type ? training.training_type.nom_type : ""}</td>
        <td className="avantages" style={{ verticalAlign: "top" }}>
          <div
            ref={advRef}
            style={contentBoxStyle(showFullAdv)}
            dangerouslySetInnerHTML={{ __html: training.avantages }}
          />
          {advOverflow && !showFullAdv && (
            <button className="voir-plus-btn" type="button" onClick={() => setShowFullAdv(true)}>
              Voir plus
            </button>
          )}
          {showFullAdv && (
            <button className="voir-plus-btn" type="button" onClick={() => setShowFullAdv(false)}>
              Voir moins
            </button>
          )}
        </td>
        <td style={{ verticalAlign: "top" }}>{formatShortDate(training.created_at)}</td>
        <td className="action" style={{ verticalAlign: "top" }}>
          <div className="asako-btn-group">
            <OverlayTrigger placement="left" overlay={<Tooltip id="tooltip-modifier">Modifier</Tooltip>}>
              <button className="asako-btn-icon asako-btn-primary" onClick={() => onEdit(training)}>
                <i className="bi bi-pencil-fill"></i>
              </button>
            </OverlayTrigger>
            <OverlayTrigger placement="top" overlay={<Tooltip id="tooltip-effacer">Effacer</Tooltip>}>
              <button className="asako-btn-icon asako-btn-danger" onClick={() => setShowRemoveModal(true)}>
                <i className="bi bi-trash-fill"></i>
              </button>
            </OverlayTrigger>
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
    </>
  );
};

export default TrainingLine;
