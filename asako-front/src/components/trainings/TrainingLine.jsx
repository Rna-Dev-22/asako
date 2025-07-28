import React, { useState, useEffect, useRef } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import RemoveTrainingModal from "./RemoveTrainingModal";
import { formatFrenchDate } from "utils/DateFormatter";

const formatNumber = (num) =>
  typeof num === "number" ? num.toLocaleString("fr-FR") : num;

const TrainingLine = ({
  training,
  onEdit,
  onDelete,
}) => {
  const [showFullName, setShowFullName] = useState(false);
  const [nameOverflow, setNameOverflow] = useState(false);
  const nameRef = useRef(null);

  const [showFullDesc, setShowFullDesc] = useState(false);
  const [showFullAdv, setShowFullAdv] = useState(false);
  const descRef = useRef(null);
  const advRef = useRef(null);
  const [descOverflow, setDescOverflow] = useState(false);
  const [advOverflow, setAdvOverflow] = useState(false);

  const [showRemoveModal, setShowRemoveModal] = useState(false);

  useEffect(() => {
    if (nameRef.current) {
      const el = nameRef.current;
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 20;
      setNameOverflow(el.scrollHeight > lineHeight * 3 + 2);
    }
  }, [training.nom, showFullName]);

  useEffect(() => {
    if (descRef.current) {
      setDescOverflow(descRef.current.scrollHeight > descRef.current.clientHeight + 2);
    }
    if (advRef.current) {
      setAdvOverflow(advRef.current.scrollHeight > advRef.current.clientHeight + 2);
    }
  }, [training, showFullDesc, showFullAdv]);

  return (
    <>
      <tr>
        <td className="td-break-word text-break">
          <div
            ref={nameRef}
            className={!showFullName ? "training-nom-three-lines" : ""}
          >
            {training.nom}
          </div>
          {(nameOverflow || showFullName) && (
            <div className="voir-plus-container">
              <button
                className="voir-plus-btn"
                type="button"
                onClick={() => setShowFullName(!showFullName)}
              >
                {showFullName ? "Voir moins" : "Voir plus"}
              </button>
            </div>
          )}
        </td>
        <td className="description">
          <div
            ref={descRef}
            className={showFullDesc ? "show-all" : ""}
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
        <td className="text-end">
          {formatNumber(training.duree_seance)}
        </td>
        <td className="text-end">
          {formatNumber(training.duree_formation)}
        </td>
        <td>{formatFrenchDate(training.rentre)}</td>
        <td className="text-end text-right">
          {formatNumber(training.prix)}
        </td>
        <td>{training.training_type ? training.training_type.nom_type : ""}</td>
        <td className="avantages">
          <div
            ref={advRef}
            className={showFullAdv ? "show-all" : ""}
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
        <td className="action">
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
