import React, { useState, useEffect, useRef } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import RemoveTrainingModal from "./RemoveTrainingModal";
import { formatFrenchDate } from "utils/DateFormatter";
import { formatMGA } from "utils/NumberFormatter";

const MAX_LINES = 3;
const OVERFLOW_MARGIN_PX = 2;
const DEFAULT_LINE_HEIGHT = 20;

const formatNumber = (num) =>
  typeof num === "number" ? num.toLocaleString("fr-FR") : num;

function isReallyEmpty(html) {
  if (!html) return true;
  const text = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim();
  return text.length === 0;
}

const TrainingLine = ({
  training,
  onEdit,
  onDelete,
  onOpenDetails,
}) => {
  const [show, setShow] = useState({
    nom: false,
    description: false,
    duree_seance: false,
    duree_formation: false,
    rentre: false,
    prix: false,
    type: false,
    avantages: false,
  });
  const [overflow, setOverflow] = useState({
    nom: false,
    description: false,
    duree_seance: false,
    duree_formation: false,
    rentre: false,
    prix: false,
    type: false,
    avantages: false,
  });
  const refs = {
    nom: useRef(null),
    description: useRef(null),
    duree_seance: useRef(null),
    duree_formation: useRef(null),
    rentre: useRef(null),
    prix: useRef(null),
    type: useRef(null),
    avantages: useRef(null),
  };

  const checkOverflow = (key) => {
    const ref = refs[key].current;
    if (!ref) return false;
    const lineHeight = parseFloat(getComputedStyle(ref).lineHeight) || DEFAULT_LINE_HEIGHT;
    return ref.scrollHeight > (lineHeight * MAX_LINES + OVERFLOW_MARGIN_PX);
  };

  useEffect(() => {
    setOverflow({
      nom: checkOverflow("nom"),
      description: checkOverflow("description"),
      duree_seance: checkOverflow("duree_seance"),
      duree_formation: checkOverflow("duree_formation"),
      rentre: checkOverflow("rentre"),
      prix: checkOverflow("prix"),
      type: checkOverflow("type"),
      avantages: checkOverflow("avantages"),
    });
  }, [
    training, show.nom, show.description, show.duree_seance, show.duree_formation,
    show.rentre, show.prix, show.type, show.avantages
  ]);

  function CellText({ value, cellKey, isHtml }) {
    if (cellKey === "avantages" && isReallyEmpty(value)) {
      return <span className="text-muted">Non renseigné</span>;
    }
    const className = [
      "td-three-lines",
      show[cellKey] ? "show-all" : ""
    ].join(" ");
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
              onClick={() => setShow(s => ({ ...s, [cellKey]: true }))}
            >
              Voir plus
            </button>
          )}
          {show[cellKey] && (
            <button
              className="voir-plus-btn"
              type="button"
              onClick={() => setShow(s => ({ ...s, [cellKey]: false }))}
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
      <td className="text-end">
        <CellText value={formatNumber(training.duree_seance)} cellKey="duree_seance" />
      </td>
      <td className="text-end">
        <CellText value={formatNumber(training.duree_formation)} cellKey="duree_formation" />
      </td>
      <td className="rentre">
        <CellText value={formatFrenchDate(training.rentre)} cellKey="rentre" />
      </td>
      <td className="text-end text-right">
        <CellText value={formatMGA(training.prix)} cellKey="prix" />
      </td>
      <td className="type">
        <CellText value={training.training_type ? training.training_type.nom_type : ""} cellKey="type" />
      </td>
      <td className="avantages">
        <CellText value={training.avantages} cellKey="avantages" isHtml />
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
  );
};

export default TrainingLine;
