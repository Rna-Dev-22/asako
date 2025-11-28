import React from "react";

const EmptyState = ({ message }) => {
  return <div className="empty-message">{message || "Aucune donnée disponible."}</div>;
};

export default EmptyState;
