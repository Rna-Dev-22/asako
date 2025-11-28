import React from "react";
import MemberCard from "../../../components/teams/MemberCard.jsx";

const TrainersList = ({ trainers, loadData, trainerLoading }) => {
  if (trainerLoading) {
    return (
      <div className="text-center py-4">
        <span className="spinner-border spinner-border-sm me-2"></span>
        Chargement des formateurs...
      </div>
    );
  }

  if (!trainers.length) return <div className="empty-message">Aucun formateur lié.</div>;

  return (
    <div className="members-list-container">
      <div className="d-flex flex-column gap-3">
        {trainers.map((u) => (
          <div key={u.id} className="w-100">
            <MemberCard
              member={u}
              isTrainersRoute={true}
              canModify={false}
              loadData={loadData}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrainersList;
