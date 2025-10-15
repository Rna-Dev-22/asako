import React, { useState, useRef, useEffect } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import teamService from "services/teamService";

const DEFAULT_LINE_HEIGHT_PX = 20;
const MAX_REMARK_LINES = 3;
const OVERFLOW_TOLERANCE = 2;

const initialFormationFromStudent = (student) => {
  if (Array.isArray(student?.trainings) && student.trainings.length > 0) {
    const names = student.trainings.map(t => t?.nom).filter(Boolean);
    if (names.length > 0) return names.join("\n");
  }
  return "";
};

const StudentLine = ({ student, projectId, onEdit, onRemove }) => {
  const [showFullRemark, setShowFullRemark] = useState(false);
  const [remarkOverflow, setRemarkOverflow] = useState(false);
  const remarkRef = useRef(null);
  const phoneText = (student.phone ?? "").toString().trim();
  const emailText = (student.email ?? "").toString().trim();
  const remarkText = (student.remark ?? "").toString().trim();

  const fullName = `${student.last_name ?? ""} ${student.first_name ?? ""}`.trim() || "Non renseigné";

  const [formationText, setFormationText] = useState(initialFormationFromStudent(student));
  const [showFullFormation, setShowFullFormation] = useState(false);
  const [formationOverflow, setFormationOverflow] = useState(false);
  const formationRef = useRef(null);

  useEffect(() => {
    let disposed = false;

    const needFetch =
      !formationText &&
      student?.id &&
      (!Array.isArray(student?.trainings) || student.trainings.length === 0);

    if (needFetch && projectId && student?.id) {
      (async () => {
        try {
          const detail = await teamService.getStudentById(projectId, student.id);
          const trainings = Array.isArray(detail?.trainings) ? detail.trainings : [];
          const names = trainings.map(t => t?.nom).filter(Boolean).join("\n");
          if (!disposed) setFormationText(names || "");
        } catch {
          if (!disposed) setFormationText("");
        }
      })();
    }

    return () => { disposed = true; };
  }, [formationText, projectId, student?.id, student?.trainings_count]);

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

  const formationList = formationText
    ? formationText.split("\n").map(f => f.trim()).filter(Boolean)
    : [];
    
  const calculateAge = (birthDate) => {
    if (!birthDate) return null;
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };


  return (
    <tr className="text-center">
      <td className="td-break-word">{fullName}</td>
      <td className="td-phone">
        {phoneText || <span className="text-muted">Non renseigné</span>}
      </td>
      <td className="td-email">
        {emailText || <span className="text-muted">Non renseigné</span>}
      </td>
      <td className="td-birthdate">
        {student.birth_date ? calculateAge(student.birth_date) + " ans" : "Non renseigné"}
      </td>
      <td className="td-remark">
        {remarkText ? (
          <>
            <div
              ref={remarkRef}
              className={
                !showFullRemark 
                ? "remark-three-lines"
                : "remark-full-lines"
              }
            >
              {remarkText}
            </div>
            {remarkOverflow && !showFullRemark && (
              <div className="d-flex justify-content-center">
                <button
                  className="voir-plus-btn"
                  type="button"
                  onClick={() => setShowFullRemark(true)}
                >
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
          <span className="d-flex text-muted">Non renseigné</span>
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
              {formationList.map((f, idx) => (
                <div key={idx}>- {f}</div>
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
        ) : (
          (typeof student?.trainings_count === "number" && student.trainings_count > 0)
            ? <span className="text-muted">Chargement…</span>
            : <span className="text-muted">Non renseigné</span>
        )}
      </td>
      <td className="action">
        <div className="asako-btn-group justify-content-center">
          <OverlayTrigger
            placement="left"
            overlay={<Tooltip id="tooltip-modifier">Modifier</Tooltip>}
          >
            <button
              className="asako-btn-icon asako-btn-primary"
              onClick={() => onEdit(student)}
              type="button"
            >
              <i className="bi bi-pencil-fill"></i>
            </button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip id="tooltip-supprimer">Supprimer</Tooltip>}
          >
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
