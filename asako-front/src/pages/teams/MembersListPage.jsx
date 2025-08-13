import React, { useCallback, useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import MemberCard from "components/teams/MemberCard.jsx";
import { Col, Row } from "react-bootstrap";
import NewMemberModal from "components/teams/NewMemberModal.jsx";
import NewFormateurModal from "components/teams/NewFormateurModal.jsx";
import teamService from "services/teamService";
import utilService from "services/utilService";
import profilService from "services/profilService";
import { useProfil } from "contexts/ProfilContext.jsx";
import MemberLoader from "components/teams/MemberLoader.jsx";
import "../../assets/css/teams/members-list.scss";

const MembersListPage = () => {
  const { projectId } = useParams();
  const location = useLocation();
  const isTrainersRoute = location.pathname.includes("/teams/trainers");

  const { isAdmin, isManager, isCaissier } = useProfil();
  const [canAdd, setCanAdd] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [a, m, c] = await Promise.all([
          isAdmin(projectId),
          isManager(projectId),
          isCaissier(projectId),
        ]);
        if (mounted) setCanAdd(Boolean(a || m || c));
      } catch (e) {
        console.error(e);
        if (mounted) setCanAdd(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [projectId, isAdmin, isManager, isCaissier]);

  const [members, setMembers] = useState([]);
  const [onAddLoad, setOnAddLoad] = useState(false);
  const [onLoad, setOnLoad] = useState(true);

    // Les différents options pour les selects
    const [optionData, setOptionData] = useState({
      roles: [],
      profils: [],
    });

    const loadData = useCallback(() => {
      setOnLoad(true);
      teamService
        .getMemberByProjectId(projectId)
        .then((result) => {
          const filteredMembers = isTrainersRoute
            ? result.filter((member) =>
                member.roles?.some(
                  (role) => role.name?.toLowerCase() === "formateur"
                )
              )
            : result;
          setMembers(filteredMembers);
        })
        .catch((error) => console.error(error))
        .finally(() => setOnLoad(false));
    }, [projectId, isTrainersRoute]);

    useEffect(() => {
      loadData();
    }, [loadData]);

    useEffect(() => {
      Promise.all([teamService.getAllRole(), profilService.getAllProfil()])
        .then(([roles, profils]) => {
          setOptionData({
            roles: utilService.configureRoleOption(roles),
            profils: utilService.configureRoleOption(profils),
          });
        })
        .catch((error) => console.error(error));
    }, [projectId]);

    return (
      <>
        <div className="members-list-container">
          <div className="row page-title-header">
            <div className="col-12">
              <div className="page-header">
              <h1>
                Listes des{" "}
                <span style={{ color: "var(--primary-color)" }}>
                  {isTrainersRoute ? "formateurs" : "responsables"}
                </span>
              </h1>

              {/* Bouton visible si Admin OU Manager OU Caissier */}
              {canAdd &&
                (isTrainersRoute ? (
                  <NewFormateurModal
                    projectId={projectId}
                    loadData={loadData}
                    optionData={optionData}
                    onLoad={setOnAddLoad}
                  />
                ) : (
                  <NewMemberModal
                    projectId={projectId}
                    loadData={loadData}
                    optionData={optionData}
                    onLoad={setOnAddLoad}
                    isTrainersRoute={isTrainersRoute}
                  />
                ))}
            </div>
          </div>
        </div>

        <Row>
          {onLoad ? (
            Array(8)
              .fill(null)
              .map((_, index) => (
                <Col md={3} key={index}>
                  <MemberLoader />
                </Col>
              ))
          ) : members.length === 0 ? (
            <div className="empty-message">
              {isTrainersRoute
                ? "Aucun formateur disponible"
                : "Aucun membre disponible"}
            </div>
          ) : (
            <>
              {members.map((member) => (
                <Col md={3} key={member.id}>
                  <MemberCard
                    member={member}
                    loadData={loadData}
                    optionData={optionData}
                    isTrainersRoute={isTrainersRoute}
                  />
                </Col>
              ))}
              {onAddLoad && (
                <Col md={3}>
                  <MemberLoader />
                </Col>
              )}
            </>
          )}
        </Row>
      </div>
    </>
  );
};
export default MembersListPage;