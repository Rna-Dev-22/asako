import React from "react";
import MemberCard from "../../../components/teams/MemberCard.jsx";

const StudentsList = ({ students, loadData }) => {
  if (!students.length) return <div className="empty-message">Aucun étudiant lié.</div>;

  return (
    <div className="members-list-container">
      <div className="d-flex flex-column gap-3">
        {students.map((u) => (
          <div key={u.id} className="w-100">
            <MemberCard
              member={u}
              isTrainersRoute={false}
              canModify={true}
              loadData={loadData}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentsList;
