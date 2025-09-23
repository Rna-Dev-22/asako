import React, { useCallback, useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import MemberCard from "components/teams/MemberCard.jsx";
import { Col, Row } from "react-bootstrap";
import NewMemberModal from "components/teams/NewMemberModal.jsx";
import NewFormateurModal from "components/teams/NewFormateurModal.jsx";
import teamService from "services/teamService";
import { searchUsers } from "services/userSearchService";
import utilService from "services/utilService";
import profilService from "services/profilService";
import projectService from "services/projectService";
import { useProfil } from "contexts/ProfilContext.jsx";
import MemberLoader from "components/teams/MemberLoader.jsx";
import "../../assets/css/teams/members-list.scss";

const MembersListPage = () => {
  const { projectId } = useParams();
  const location = useLocation();
  const isTrainersRoute = location.pathname.includes("/teams/trainers");

  const { isAdmin, isManager, isCaissier } = useProfil();

  const [canAdd, setCanAdd] = useState(false);
  const [canSeeAllSalaries, setCanSeeAllSalaries] = useState(false); 
  const [remType, setRemType] = useState(null);                      

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [a, m, c] = await Promise.all([
          isAdmin(projectId),
          isManager(projectId),
          isCaissier(projectId),
        ]);
        if (!mounted) return;
        const allowed = Boolean(a || m || c);
        setCanAdd(allowed);
        setCanSeeAllSalaries(allowed);
      } catch (e) {
        console.error(e);
        if (!mounted) return;
        setCanAdd(false);
        setCanSeeAllSalaries(false);
      }
    })();
    return () => { mounted = false; };
  }, [projectId, isAdmin, isManager, isCaissier]);

  useEffect(() => {
    let on = true;
    setRemType(null);
    if (!projectId) return;
    projectService
      .getProjectById(projectId)
      .then((res) => {
        if (!on) return;
        const p = res?.data ?? res;
        const typeId =
          p?.remuneration_type_id ??
          p?.project?.remuneration_type_id ??
          p?.data?.remuneration_type_id ??
          p?.data?.project?.remuneration_type_id ??
          null;
        setRemType(typeId !== null ? Number(typeId) : null);
      })
      .catch(() => on && setRemType(null));
    return () => { on = false; };
  }, [projectId]);

  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [onAddLoad, setOnAddLoad] = useState(false);
  const [onLoad, setOnLoad] = useState(true);

    const [optionData, setOptionData] = useState({
      roles: [],
      profils: [],
    });

    const loadData = useCallback(() => {
      setOnLoad(true);
      if (isTrainersRoute && search.trim().length > 0) {
        // Recherche formateurs via API backend
        searchUsers(search)
          .then((result) => {
            // On ne garde que les utilisateurs ayant le rôle formateur
            const filtered = result.filter((member) =>
              member.roles?.some(
                (role) => role.name?.toLowerCase() === "formateur"
              )
            );
            setMembers(filtered);
          })
          .catch((error) => {
            setMembers([]);
            console.error(error);
          })
          .finally(() => setOnLoad(false));
      } else {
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
      }
    }, [projectId, isTrainersRoute, search]);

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

    // Pour les formateurs, la recherche est déjà faite côté backend
    const filteredMembers = members;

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
                <div className="search-bar-container">
                  <input
                    type="text"
                    className="form-control search-input"
                    placeholder="Recherche nom, prénom, numéro..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
      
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
            ) : filteredMembers.length === 0 ? (
              <div className="empty-message">
                {isTrainersRoute
                  ? "Aucun formateur disponible"
                  : "Aucun membre disponible"}
              </div>
            ) : (
              <>
                {filteredMembers.map((member) => (
                  <Col md={3} key={member.id}>
                    <MemberCard
                      member={member}
                      optionData={optionData}
                      isTrainersRoute={isTrainersRoute}
                      remunerationTypeId={remType}
                      canSeeAllSalaries={canSeeAllSalaries}
                      canModify={canSeeAllSalaries}
                      loadData={loadData}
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