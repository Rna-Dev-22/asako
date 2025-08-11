import React, { useState, useRef, useEffect } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { formatFrenchDate } from "utils/DateFormatter";

const DEFAULT_LINE_HEIGHT_PX = 20;
const MAX_REMARK_LINES = 3;
const OVERFLOW_TOLERANCE = 2;

const StudentLine = ({ student, onEdit, onRemove }) => {
  const [showFullRemark, setShowFullRemark] = useState(false);
  const [remarkOverflow, setRemarkOverflow] = useState(false);
  const remarkRef = useRef(null);
  const phoneText = (student.phone ?? "").toString().trim();
  const emailText = (student.email ?? "").toString().trim();
  const remarkText = (student.remark ?? "").toString().trim();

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

  return (
    <tr className="text-center">
      <td className="td-break-word">{student.last_name}</td>
      <td className="td-break-word">{student.first_name}</td>
      <td className="td-phone">
        {phoneText || <span className="text-muted">Non renseigné</span>}
      </td>
      <td className="td-email">
        {emailText || <span className="text-muted">Non renseigné</span>}
      </td>
      <td className="td-birthdate">{formatFrenchDate(student.birth_date)}</td>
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
          <span className="text-muted">Non renseigné</span>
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
