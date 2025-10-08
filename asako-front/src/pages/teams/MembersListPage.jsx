import React, { useCallback, useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import MemberCard from "components/teams/MemberCard.jsx";
import { Col, Row } from "react-bootstrap";
import NewMemberModal from "components/teams/NewMemberModal.jsx";
import NewFormateurModal from "components/teams/NewFormateurModal.jsx";
import teamService from "services/teamService";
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
    return () => {
      mounted = false;
    };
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
    return () => {
      on = false;
    };
  }, [projectId]);

  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // <-- nouveau état
  const [onAddLoad, setOnAddLoad] = useState(false);
  const [onLoad, setOnLoad] = useState(true);
  const [search, setSearch] = useState("");

  const [optionData, setOptionData] = useState({
    roles: [],
    profils: [],
  });

    const loadData = useCallback(() => {
      setOnLoad(true);
      teamService
        .getMemberByProjectId(projectId)
        .then((result) => {
          let filteredMembers = isTrainersRoute
            ? result.filter((member) =>
                member.roles?.some(
                  (role) => role.name?.toLowerCase() === "formateur"
                )
              )
            : result;
          // Filtrage par recherche
          if (search.trim()) {
            const s = search.trim().toLowerCase();
            filteredMembers = filteredMembers.filter((m) => {
              const nom = (m.last_name || "").toLowerCase();
              const prenom = (m.first_name || "").toLowerCase();
              const numero = (m.contact?.phone || "").toLowerCase();
              return nom.includes(s) || prenom.includes(s) || numero.includes(s);
            });
          }
          setMembers(filteredMembers);
        })
        .catch((error) => console.error(error))
        .finally(() => setOnLoad(false));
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
                {/* Champ de recherche */}
                <div style={{ maxWidth: 350, margin: "18px 0 0 0" }}>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Rechercher nom, prénom ou numéro..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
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
  const loadData = useCallback(() => {
    setOnLoad(true);
    teamService
      .getMembersByProjectId(projectId)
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

  const filteredMembers = members
    .filter((member) => {
      if (search.trim().length === 0) return true;
      const s = search.toLowerCase();
      return (
        (member.first_name && member.first_name.toLowerCase().includes(s)) ||
        (member.last_name && member.last_name.toLowerCase().includes(s)) ||
        (member.contact?.phone &&
          member.contact.phone.toLowerCase().includes(s)) ||
        (member.id && String(member.id).includes(s))
      );
    })
    .filter((member) => {
      if (statusFilter === "all") return true;
      if (statusFilter === "active") return member.status === 1;
      if (statusFilter === "inactive") return member.status === 0;
      return true;
    });

  return (
    <div className="members-list-container">
      <div className="row page-title-header">
        <div className="col-12">
          <div className="page-header">
            <h1>
              Listes des{" "}
              <span>{isTrainersRoute ? "formateurs" : "responsables"}</span>
            </h1>

            {/* Barre de recherche */}
            <div className="search-container">
              <input
                type="text"
                className="form-control"
                placeholder="Recherche nom, prénom, numéro..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Filtre status */}
            <div className="status-filter-container">
              <select
                className="form-control"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Tous</option>
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
              </select>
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
            {filteredMembers.map((member, index) => (
              <Col md={3} key={`${member.id ?? "no-id"}-${index}`}>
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
  );
};

export default MembersListPage;
