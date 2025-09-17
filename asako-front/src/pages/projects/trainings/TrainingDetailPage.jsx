// TrainingDetailPage.jsx
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Table, Modal, Spinner } from 'react-bootstrap';
import teamService from 'services/teamService';
import AsakoPagination from 'components/AsakoPagination';
import { formatFrenchDate } from 'utils/DateFormatter';
import { toast } from 'react-toastify';

// Cards formateur
import MemberCard from 'components/teams/MemberCard';

import '../../../assets/css/projects/trainings/training-list-page.scss';
import '../../../assets/css/projects/students/students-list-page.scss';

const TABLE_COLS = 3;               // pour les apprenants
const PAGE_SIZE_LIST = 20;
const PAGE_SIZE_MODAL = 10;
const LINKED_FETCH_LIMIT = 100000;
const FILTERING_DEBOUNCE_MS = 250;
const INITIAL_PAGE = 1;
const PAGING_DELAY_MS = 120;
const MODAL_PAGING_DELAY_MS = 120;
const UI_GAP_PX = 8;

/* ---------- Helpers rendu ---------- */
const renderFacebookCell = (s) => {
  const name = (s.facebook_name || '').trim();
  const link = (s.facebook_link || '').trim();
  const prettyLink = (() => {
    if (!link) return '';
    try {
      const u = new URL(link);
      const host = u.hostname.replace(/^www\./, '');
      const path = u.pathname.replace(/\/$/, '');
      return `${host}${path}`;
    } catch {
      return link;
    }
  })();
  if (name && link) return <a href={link} target="_blank" rel="noreferrer">{name}</a>;
  if (name) return <span>{name}</span>;
  if (link) return <a href={link} target="_blank" rel="noreferrer">{prettyLink}</a>;
  return <span className="text-muted">Non renseigné</span>;
};

/* =========================================================
   MODAL : Ajout de FORMATEURS (multi-sélection)
========================================================= */
const BulkAttachTrainersModal = ({ show, onClose, trainingId, projectId, onDone }) => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalPaging, setModalPaging] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [page, setPage] = useState(INITIAL_PAGE);

  const [serverAllMembers, setServerAllMembers] = useState([]); // membres du projet
  const [linkedTrainerIds, setLinkedTrainerIds] = useState([]); // déjà liés
  const [linkedTrainers, setLinkedTrainers] = useState([]);     // pour stats header
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    let mounted = true;
    const loadLinked = async () => {
      if (!show) return;
      try {
        const resLinked = await teamService.getTrainingWithTrainers(trainingId, INITIAL_PAGE, LINKED_FETCH_LIMIT, projectId);
        const linked = Array.isArray(resLinked?.trainers?.data) ? resLinked.trainers.data : [];
        const ids = linked.map(u => u.id);
        if (mounted) {
          setLinkedTrainerIds(ids);
          setLinkedTrainers(linked);
        }
      } catch {
        if (mounted) {
          setLinkedTrainerIds([]);
          setLinkedTrainers([]);
          toast.error('Échec du chargement des formateurs liés.');
        }
      }
    };
    loadLinked();
    return () => { mounted = false; };
  }, [show, trainingId, projectId]);

  const loadOptions = useCallback(async () => {
    if (!show || !projectId) return;
    setLoading(true);
    try {
      const res = await teamService.getMembersPaginated(projectId, 1, LINKED_FETCH_LIMIT, {}, {});
      const list = Array.isArray(res?.data) ? res.data : [];
      setServerAllMembers(list);
    } catch {
      setServerAllMembers([]);
      toast.error('Échec du chargement des membres du projet.');
    } finally {
      setLoading(false);
    }
  }, [show, projectId]);

  useEffect(() => { loadOptions(); }, [loadOptions]);

  useEffect(() => {
    if (!show) return;
    setSelectedIds([]);
    setPage(INITIAL_PAGE);
    setSearchName('');
    setSearchEmail('');
  }, [show]);

  // ✅ Détection robuste d’un "formateur"
  const isTrainer = (m) => {
    const r = m.roles;
    const role = m.role;
    const profil = m.profil;

    if (Array.isArray(r)) {
      const names = r.map(x => (typeof x === 'string' ? x : (x?.name ?? ''))).join(',').toLowerCase();
      if (names.includes('formateur')) return true;
    } else if (r) {
      if (String(r).toLowerCase().includes('formateur')) return true;
    }
    if (role && String(role).toLowerCase().includes('formateur')) return true;
    if (profil && String(profil).toLowerCase().includes('formateur')) return true;

    // Fallback : inclure quand même si le rôle n’est pas renseigné (évite liste vide)
    return true;
  };

  const nonLinkedSorted = useMemo(() => {
    const linkedSet = new Set(linkedTrainerIds);
    return serverAllMembers
      .filter(m => !linkedSet.has(m.id))
      .filter(m => isTrainer(m))
      .filter(m => {
        const fullName = `${m.first_name || ''} ${m.last_name || ''}`.toLowerCase();
        const email = `${m.mail || ''}`.toLowerCase();
        const okName = searchName ? fullName.includes(searchName.trim().toLowerCase()) : true;
        const okEmail = searchEmail ? email.includes(searchEmail.trim().toLowerCase()) : true;
        return okName && okEmail;
      })
      .sort((a, b) => {
        const lnA = (a.last_name || '').toLowerCase();
        const lnB = (b.last_name || '').toLowerCase();
        if (lnA < lnB) return -1;
        if (lnA > lnB) return 1;
        const fnA = (a.first_name || '').toLowerCase();
        const fnB = (b.first_name || '').toLowerCase();
        if (fnA < fnB) return -1;
        if (fnA > fnB) return 1;
        return 0;
      });
  }, [serverAllMembers, linkedTrainerIds, searchName, searchEmail]);

  const nonLinkedTotal = nonLinkedSorted.length;
  const lastPageClient = Math.max(1, Math.ceil(nonLinkedTotal / PAGE_SIZE_MODAL));
  const pageSafe = Math.min(page, lastPageClient);
  const pageSlice = nonLinkedSorted.slice((pageSafe - 1) * PAGE_SIZE_MODAL, pageSafe * PAGE_SIZE_MODAL);

  const toggle = (id, checked) => {
    setSelectedIds(prev => (checked ? [...new Set([...prev, id])] : prev.filter(x => x !== id)));
  };

  const submit = async () => {
    const linkedSet = new Set(linkedTrainerIds);
    const toSend = selectedIds.filter(id => !linkedSet.has(id));
    if (!trainingId || toSend.length === 0) {
      onClose();
      return;
    }
    try {
      setSubmitting(true);
      await teamService.bulkAttachTrainersToTraining(Number(trainingId), toSend, Number(projectId));
      toast.success('Formateur(s) ajouté(s) à la formation.');
      if (typeof onDone === 'function') onDone();
      onClose();
    } catch {
      toast.error('Échec de l’ajout des formateurs.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleModalSetPage = (p) => {
    if (loading) return;
    setModalPaging(true);
    setPage(p);
    setTimeout(() => setModalPaging(false), MODAL_PAGING_DELAY_MS);
  };

  const renderRows = () => {
    if (loading || modalPaging) {
      return (
        <tr>
          <td colSpan={2} className="text-center py-3">
            <Spinner animation="border" size="sm" className="me-2" />
            {loading ? 'Chargement des formateurs...' : 'Changement de page...'}
          </td>
        </tr>
      );
    }
    if (nonLinkedTotal === 0) {
      return (
        <tr>
          <td colSpan={2} className="text-center text-muted py-3">
            Aucun formateur à afficher avec ces filtres.
          </td>
        </tr>
      );
    }
    return pageSlice.map(u => (
      <tr key={u.id}>
        <td>
          <label className="d-flex align-items-center" style={{ gap: UI_GAP_PX, margin: 0 }}>
            <input
              type="checkbox"
              checked={selectedIds.includes(u.id)}
              onChange={(e) => toggle(u.id, e.currentTarget.checked)}
            />
            <span>{u.last_name} {u.first_name}</span>
          </label>
        </td>
        <td>{u.mail || <span className="text-muted">Non renseigné</span>}</td>
      </tr>
    ));
  };

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      dialogClassName="asako__modal new-member__modal"
      size="lg"
    >
      <Modal.Header className="header">
        <div className="training-header-title">
          <strong>Ajouter des formateurs</strong>
          <span className="formations-total ">
            <small className="text-white">
              <strong>{nonLinkedTotal}</strong> formateur(s) non lié(s)
            </small>
          </span>
        </div>
        <i className="bi bi-x-lg" onClick={onClose} style={{ cursor: 'pointer' }} />
      </Modal.Header>

      <Modal.Body className="form">
        <form
          onSubmit={(e) => { e.preventDefault(); handleModalSetPage(INITIAL_PAGE); }}
          className="mb-3"
        >
          <div className="row g-3 align-items-end">
            <div className="col-md-6">
              <label htmlFor="trainerSearchName" className="form-label">Nom & Prénom</label>
              <input
                id="trainerSearchName"
                type="text"
                className="form-control"
                placeholder="Rechercher nom ou prénom"
                value={searchName}
                onChange={(e) => { setSearchName(e.currentTarget.value); handleModalSetPage(INITIAL_PAGE); }}
              />
            </div>
            <div className="col-md-6">
              <label htmlFor="trainerSearchEmail" className="form-label">E-mail</label>
              <input
                id="trainerSearchEmail"
                type="text"
                className="form-control"
                placeholder="Rechercher par e-mail"
                value={searchEmail}
                onChange={(e) => { setSearchEmail(e.currentTarget.value); handleModalSetPage(INITIAL_PAGE); }}
              />
            </div>
            {/* "Déjà liés" retiré */}
            <div className="col-md-12 d-flex justify-content-end">
              <button
                type="button"
                className="btn btn-secondary d-flex align-items-center justify-content-center gap-2"
                onClick={() => { setSearchName(''); setSearchEmail(''); handleModalSetPage(INITIAL_PAGE); }}
              >
                Effacer les filtres
              </button>
            </div>
          </div>
        </form>

        <Table bordered striped className="training-list__table mb-2">
          <thead>
            <tr>
              <th>Nom & Prénom</th>
              <th>E-mail</th>
            </tr>
          </thead>
          <tbody>{renderRows()}</tbody>
        </Table>

        <div className="d-flex justify-content-end">
          <AsakoPagination
            key={`modal-trainers-${lastPageClient}-${nonLinkedTotal}-${searchName}-${searchEmail}`}
            page={pageSafe}
            setPage={handleModalSetPage}
            pagination={{
              total: nonLinkedTotal,
              perPage: PAGE_SIZE_MODAL,
              current_page: pageSafe,
              last_page: lastPageClient,
              totalPages: lastPageClient,
            }}
          />
        </div>
      </Modal.Body>

      <Modal.Footer className="bg-white border-0 d-flex justify-content-center">
        <button
          className="asako-btn asako-btn-primary w-50"
          onClick={submit}
          disabled={loading || submitting || selectedIds.length === 0 || nonLinkedTotal === 0}
        >
          {submitting ? (
            <>
              Ajout en cours <Spinner size="sm" className="ms-2" />
            </>
          ) : (
            'Ajouter'
          )}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

/* =========================================================
   MODAL : Ajout d’APPRENANTS (inchangé)
========================================================= */
const BulkAttachStudentsModal = ({ show, onClose, trainingId, projectId, onDone }) => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalPaging, setModalPaging] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [searchFacebook, setSearchFacebook] = useState('');
  const [page, setPage] = useState(INITIAL_PAGE);
  const [serverAllOptions, setServerAllOptions] = useState([]);
  const [linkedIds, setLinkedIds] = useState([]);
  const [linkedStudents, setLinkedStudents] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    let mounted = true;
    const loadLinked = async () => {
      if (!show) return;
      try {
        const resLinked = await teamService.getTrainingWithStudents(trainingId, INITIAL_PAGE, LINKED_FETCH_LIMIT);
        const linked = Array.isArray(resLinked?.students?.data) ? resLinked.students.data : [];
        const ids = linked.map(s => s.id);
        if (mounted) {
          setLinkedIds(ids);
          setLinkedStudents(linked);
        }
      } catch {
        if (mounted) {
          setLinkedIds([]);
          setLinkedStudents([]);
          toast.error('Échec du chargement des apprenants liés.');
        }
      }
    };
    loadLinked();
    return () => { mounted = false; };
  }, [show, trainingId]);

  const loadOptions = useCallback(async () => {
    if (!show) return;
    setLoading(true);
    try {
      const res = await teamService.getStudentsPaginated(
        projectId,
        1,
        LINKED_FETCH_LIMIT,
        { nom_prenom: searchName, email: searchEmail, facebook: searchFacebook }
      );
      const list = Array.isArray(res?.data) ? res.data : [];
      setServerAllOptions(list);
    } catch {
      setServerAllOptions([]);
      toast.error('Échec du chargement des apprenants.');
    } finally {
      setLoading(false);
    }
  }, [show, projectId, searchName, searchEmail, searchFacebook]);

  useEffect(() => { loadOptions(); }, [loadOptions]);

  useEffect(() => {
    if (!show) return;
    setSelectedIds([]);
    setPage(INITIAL_PAGE);
    setSearchName('');
    setSearchEmail('');
    setSearchFacebook('');
  }, [show]);

  const nonLinkedSorted = useMemo(() => {
    const linkedSet = new Set(linkedIds);
    return serverAllOptions
      .filter(s => !linkedSet.has(s.id))
      .sort((a, b) => {
        const lnA = (a.last_name || '').toLowerCase();
        const lnB = (b.last_name || '').toLowerCase();
        if (lnA < lnB) return -1;
        if (lnA > lnB) return 1;
        const fnA = (a.first_name || '').toLowerCase();
        const fnB = (b.first_name || '').toLowerCase();
        if (fnA < fnB) return -1;
        if (fnA > fnB) return 1;
        return 0;
      });
  }, [serverAllOptions, linkedIds]);

  const nonLinkedTotal = nonLinkedSorted.length;
  const lastPageClient = Math.max(1, Math.ceil(nonLinkedTotal / PAGE_SIZE_MODAL));
  const pageSafe = Math.min(page, lastPageClient);
  const pageSlice = nonLinkedSorted.slice((pageSafe - 1) * PAGE_SIZE_MODAL, pageSafe * PAGE_SIZE_MODAL);

  const toggle = (id, checked) => {
    setSelectedIds(prev => (checked ? [...new Set([...prev, id])] : prev.filter(x => x !== id)));
  };

  const submit = async () => {
    const linkedSet = new Set(linkedIds);
    const toSend = selectedIds.filter(id => !linkedSet.has(id));
    if (!trainingId || toSend.length === 0) {
      onClose();
      return;
    }
    try {
      setSubmitting(true);
      await teamService.bulkAttachStudentsToTraining(Number(trainingId), toSend);
      toast.success('Apprenant(s) ajouté(s) à la formation.');
      if (typeof onDone === 'function') onDone();
      onClose();
    } catch {
      toast.error('Échec de l’ajout des apprenants.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleModalSetPage = (p) => {
    if (loading) return;
    setModalPaging(true);
    setPage(p);
    setTimeout(() => setModalPaging(false), MODAL_PAGING_DELAY_MS);
  };

  const renderRows = () => {
    if (loading || modalPaging) {
      return (
        <tr>
          <td colSpan={TABLE_COLS} className="text-center py-3">
            <Spinner animation="border" size="sm" className="me-2" />
            {loading ? 'Chargement des apprenants...' : 'Changement de page...'}
          </td>
        </tr>
      );
    }
    if (nonLinkedTotal === 0) {
      return (
        <tr>
          <td colSpan={TABLE_COLS} className="text-center text-muted py-3">
            Aucun apprenant à afficher avec ces filtres.
          </td>
        </tr>
      );
    }
    return pageSlice.map(s => (
      <tr key={s.id}>
        <td>
          <label className="d-flex align-items-center" style={{ gap: UI_GAP_PX, margin: 0 }}>
            <input
              type="checkbox"
              checked={selectedIds.includes(s.id)}
              onChange={(e) => toggle(s.id, e.currentTarget.checked)}
            />
            <span>{s.last_name} {s.first_name}</span>
          </label>
        </td>
        <td>{s.email || <span className="text-muted">Non renseigné</span>}</td>
        <td>{renderFacebookCell(s)}</td>
      </tr>
    ));
  };

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      dialogClassName="asako__modal new-member__modal"
      size="xl"
    >
      <Modal.Header className="header">
        <div className="training-header-title">
          <strong>Ajouter des apprenants</strong>
          <span className="formations-total ">
            <small>
              <strong>{nonLinkedTotal}</strong> apprenant(s) non lié(s)
            </small>
          </span>
        </div>
        <i className="bi bi-x-lg" onClick={onClose} style={{ cursor: 'pointer' }} />
      </Modal.Header>

      <Modal.Body className="form">
        <form
          onSubmit={(e) => { e.preventDefault(); handleModalSetPage(INITIAL_PAGE); }}
          className="mb-3"
        >
          <div className="row g-3 align-items-end">
            <div className="col-md-6">
              <label htmlFor="searchName" className="form-label">Nom & Prénom</label>
              <input
                id="searchName"
                type="text"
                className="form-control"
                placeholder="Rechercher nom ou prénom"
                value={searchName}
                onChange={(e) => { setSearchName(e.currentTarget.value); handleModalSetPage(INITIAL_PAGE); }}
              />
            </div>
            <div className="col-md-6">
              <label htmlFor="searchEmail" className="form-label">E-mail</label>
              <input
                id="searchEmail"
                type="text"
                className="form-control"
                placeholder="Rechercher par e-mail"
                value={searchEmail}
                onChange={(e) => { setSearchEmail(e.currentTarget.value); handleModalSetPage(INITIAL_PAGE); }}
              />
            </div>
            <div className="col-md-8">
              <label htmlFor="searchFacebook" className="form-label">Facebook</label>
              <input
                id="searchFacebook"
                type="text"
                className="form-control"
                placeholder="Nom ou lien Facebook"
                value={searchFacebook}
                onChange={(e) => { setSearchFacebook(e.currentTarget.value); handleModalSetPage(INITIAL_PAGE); }}
              />
            </div>
              <div className="col-md-4 d-flex align-items-end">
                <button
                  type="button"
                  className="btn btn-secondary w-100 d-flex align-items-center justify-content-center gap-2"
                  onClick={() => { setSearchName(''); setSearchEmail(''); setSearchFacebook(''); handleModalSetPage(INITIAL_PAGE); }}
                  disabled={!searchName && !searchFacebook}
                >
                  Effacer les filtres
                </button>
              </div>
          </div>
        </form>

        <Table bordered striped className="training-list__table mb-2">
          <thead>
            <tr>
              <th>Nom & Prénom</th>
              <th>E-mail</th>
              <th>Facebook (nom + lien)</th>
            </tr>
          </thead>
          <tbody>{renderRows()}</tbody>
        </Table>

        <div className="d-flex justify-content-end">
          <AsakoPagination
            key={`modal-client-${lastPageClient}-${nonLinkedTotal}-${searchName}-${searchEmail}-${searchFacebook}`}
            page={pageSafe}
            setPage={handleModalSetPage}
            pagination={{
              total: nonLinkedTotal,
              perPage: PAGE_SIZE_MODAL,
              current_page: pageSafe,
              last_page: lastPageClient,
              totalPages: lastPageClient,
            }}
          />
        </div>
      </Modal.Body>

      <Modal.Footer className="bg-white border-0 d-flex justify-content-center">
        <button
          className="asako-btn asako-btn-primary w-50"
          onClick={submit}
          disabled={loading || submitting || selectedIds.length === 0 || nonLinkedTotal === 0}
        >
          {submitting ? (
            <>
              Ajout en cours <Spinner size="sm" className="ms-2" />
            </>
          ) : (
            'Ajouter'
          )}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

/* =========================================================
   PAGE : Détail formation + apprenants (gauche) + détails (droite)
          + formateurs en MemberCard (sans filtre ni pagination)
========================================================= */
const TrainingDetailPage = () => {
  const { projectId: projectIdParam, trainingId: trainingIdParam } = useParams();
  const projectId = projectIdParam ? Number(projectIdParam) : undefined;
  const trainingId = trainingIdParam ? Number(trainingIdParam) : undefined;

  const [training, setTraining] = useState(null);

  // ---- Apprenants
  const [page, setPage] = useState(INITIAL_PAGE);
  const [rawStudents, setRawStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const [paging, setPaging] = useState(false);
  const [filters, setFilters] = useState({ nom_prenom: '', email: '', facebook: '' });
  const [showBulk, setShowBulk] = useState(false);

  // ---- Formateurs (simple, sans filtre/pagination)
  const [rawTrainers, setRawTrainers] = useState([]);
  const [trainerLoading, setTrainerLoading] = useState(true);
  const [showBulkTrainers, setShowBulkTrainers] = useState(false);

  /* ----- Chargement formation + apprenants liés ----- */
  const loadAllStudentsLinked = useCallback(async () => {
    setLoading(true);
    try {
      const res = await teamService.getTrainingWithStudents(Number(trainingId), INITIAL_PAGE, LINKED_FETCH_LIMIT, projectId);
      setTraining(res.training);
      const list = Array.isArray(res?.students?.data) ? res.students.data : [];
      setRawStudents(list);
    } catch {
      setTraining(null);
      setRawStudents([]);
      toast.error('Échec du chargement des données de la formation (apprenants).');
    } finally {
      setLoading(false);
    }
  }, [trainingId, projectId]);

  /* ----- Chargement formateurs liés (SANS filtre/pagination) ----- */
  const loadAllTrainersLinked = useCallback(async () => {
    setTrainerLoading(true);
    try {
      const res = await teamService.getTrainingWithTrainers(Number(trainingId), INITIAL_PAGE, LINKED_FETCH_LIMIT, projectId);
      if (!training) setTraining(res.training);
      const list = Array.isArray(res?.trainers?.data) ? res.trainers.data : [];
      setRawTrainers(list);
    } catch {
      setRawTrainers([]);
      toast.error('Échec du chargement des formateurs liés.');
    } finally {
      setTrainerLoading(false);
    }
  }, [trainingId, projectId, training]);

  useEffect(() => { loadAllStudentsLinked(); }, [loadAllStudentsLinked]);
  useEffect(() => { loadAllTrainersLinked(); }, [loadAllTrainersLinked]);

  /* ----- Filtres + pagination (apprenants) ----- */
  const filteredStudents = useMemo(() => {
    const qName = (filters.nom_prenom || '').trim().toLowerCase();
    const qMail = (filters.email || '').trim().toLowerCase();
    const qFb = (filters.facebook || '').trim().toLowerCase();
    return rawStudents.filter(s => {
      const fullName = `${s.last_name || ''} ${s.first_name || ''}`.toLowerCase();
      const mail = `${s.email || ''}`.toLowerCase();
      const fbName = `${s.facebook_name || ''}`.toLowerCase();
      const fbLink = `${s.facebook_link || ''}`.toLowerCase();
      const okName = qName ? fullName.includes(qName) : true;
      const okMail = qMail ? mail.includes(qMail) : true;
      const okFb = qFb ? (fbName.includes(qFb) || fbLink.includes(qFb)) : true;
      return okName && okMail && okFb;
    });
  }, [rawStudents, filters]);

  const total = filteredStudents.length;
  const last_page = Math.max(1, Math.ceil(total / PAGE_SIZE_LIST));
  const current_page = Math.min(page, last_page);
  const pageData = useMemo(() => {
    const start = (current_page - 1) * PAGE_SIZE_LIST;
    return filteredStudents.slice(start, start + PAGE_SIZE_LIST);
  }, [filteredStudents, current_page]);

  useEffect(() => {
    setPage(INITIAL_PAGE);
    setFiltering(true);
    const t = setTimeout(() => setFiltering(false), FILTERING_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [filters.nom_prenom, filters.email, filters.facebook]);

  const handleSetPage = (p) => {
    setPaging(true);
    setPage(p);
    setTimeout(() => setPaging(false), PAGING_DELAY_MS);
  };

  // 🔧 mapping trainer -> MemberCard (facebook + téléphone robustes)
  const toMemberCardModel = (u) => {
    const rolesCsv = (u.roles ?? u.role ?? "").toString();
    let roles = rolesCsv
      ? rolesCsv.split(",").map(r => ({ name: r.trim() })).filter(r => r.name)
      : [];

    if (!roles.some(r => r.name?.toLowerCase() === "formateur")) {
      roles = [{ name: "Formateur" }, ...roles];
    }

    const contact = u.contact ?? {};
    const facebook_username =
      u.facebook_name ?? contact.facebook_username ?? u.facebook_username ?? "";
    const facebook_link =
      u.facebook_link ?? contact.facebook_link ?? "";
    const phone =
      u.phone ?? u.telephone ?? contact.phone ?? contact.telephone ?? "";

    return {
      id: u.id,
      first_name: u.first_name,
      last_name: u.last_name,
      mail: u.mail,
      profil: u.profil || "Personnel Administratif",
      roles,
      contact: { facebook_username, facebook_link, phone },
      salaire: null,
    };
  };

  return (
    <div className="row">
      <div className="col-md-7">
        <Card className="mb-4 training-list-card">
          <Card.Header>
            <div className="training-header-title">
              <strong>Liste des apprenants liés</strong>
              <span className="formations-total ">
                <small>
                  <strong>{total}</strong> apprenant(s) lié(s)
                </small>
              </span>
            </div>
            <button
              onClick={() => setShowBulk(true)}
              className="btn-formation"
              type="button"
            >
              Ajouter des apprenants
            </button>
          </Card.Header>

          <Card.Body className="pb-0">
            <form onSubmit={(e) => e.preventDefault()} className="mb-3">
              <div className="row g-3 align-items-end">
                <div className="col-md-6">
                  <label htmlFor="nom_prenom" className="form-label">Nom & Prénom</label>
                  <input
                    id="nom_prenom"
                    type="text"
                    className="form-control"
                    placeholder="Rechercher nom ou prénom"
                    value={filters.nom_prenom || ''}
                    onChange={(e) => { const val = e.currentTarget.value; setFilters(prev => ({ ...prev, nom_prenom: val })); }}
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="email" className="form-label">E-mail</label>
                  <input
                    id="email"
                    type="text"
                    className="form-control"
                    placeholder="Adresse email"
                    value={filters.email || ''}
                    onChange={(e) => { const val = e.currentTarget.value; setFilters(prev => ({ ...prev, email: val })); }}
                  />
                </div>
                <div className="col-md-9">
                  <label htmlFor="facebook" className="form-label">Facebook</label>
                  <input
                    id="facebook"
                    type="text"
                    className="form-control"
                    placeholder="Nom ou lien Facebook"
                    value={filters.facebook || ''}
                    onChange={(e) => { const val = e.currentTarget.value; setFilters(prev => ({ ...prev, facebook: val })); }}
                  />
                </div>
                <div className="col-md-3 d-grid">
                  <button
                    type="button"
                    className="btn btn-secondary w-100 d-flex align-items-center justify-content-center gap-2"
                    onClick={() => setFilters({ nom_prenom: '', email: '', facebook: '' })}
                    disabled={!filters.nom_prenom && !filters.email && !filters.facebook}
                  >
                    Effacer les filtres
                  </button>
                </div>
              </div>
            </form>

            <Table bordered striped className="training-list__table">
              <thead>
                <tr>
                  <th className="col-nom">Nom & Prénom</th>
                  <th className="col-email">E-mail</th>
                  <th className="col-facebook">Facebook (nom + lien)</th>
                </tr>
              </thead>
              <tbody>
                {(loading || filtering || paging) ? (
                  <tr>
                    <td colSpan={TABLE_COLS} className="text-center py-4">
                      <Spinner animation="border" size="sm" className="me-2" />
                      {loading ? 'Chargement des apprenants...' : 'Mise à jour de la liste...'}
                    </td>
                  </tr>
                ) : pageData.length === 0 ? (
                  <tr>
                    <td colSpan={TABLE_COLS} className="text-center text-muted">
                      Aucun apprenant lié.
                    </td>
                  </tr>
                ) : (
                  pageData.map(s => (
                    <tr key={s.id}>
                      <td>{s.last_name} {s.first_name}</td>
                      <td>{s.email || <span className="text-muted">Non renseigné</span>}</td>
                      <td>{renderFacebookCell(s)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>

            {!(loading || filtering || paging) && (
              <AsakoPagination
                key={`list-${last_page}-${total}-${PAGE_SIZE_LIST}-${filters.facebook}`}
                page={current_page}
                setPage={handleSetPage}
                pagination={{
                  total,
                  perPage: PAGE_SIZE_LIST,
                  current_page: current_page,
                  last_page,
                  totalPages: last_page,
                }}
              />
            )}
          </Card.Body>
        </Card>
      </div>

      {/* Colonne droite : Détails + Formateurs (cards, 1 par ligne) */}
      <div className="col-md-5">
        {/* Détails formation — même style que la liste de gauche */}
        <Card className="mb-4 training-list-card">
          <Card.Header>
            <div className="training-header-title">
              <strong>Détails de la formation</strong>
            </div>
          </Card.Header>
          <Card.Body>
            {loading && !training ? (
              <div className="text-center py-3">
                <Spinner animation="border" size="sm" className="me-2" />
                Chargement...
              </div>
            ) : training ? (
              <>
                <div>
                  <strong>Nom :</strong>
                  <div>{training.nom || <span className="text-muted">Non renseigné</span>}</div>
                </div>
                <div className="mt-2">
                  <strong>Type :</strong>
                  <div>{training.training_type?.nom_type || <span className="text-muted">Non renseigné</span>}</div>
                </div>
                <div className="mt-2">
                  <strong>Durée séance :</strong>
                  <div>{training.duree_seance ? training.duree_seance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : <span className="text-muted">Non renseigné</span>}</div>
                </div>
                <div className="mt-2">
                  <strong>Durée formation :</strong>
                  <div>{training.duree_formation ? training.duree_formation.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : <span className="text-muted">Non renseigné</span>}</div>
                </div>
                <div className="mt-2">
                  <strong>Rentrée :</strong>
                  <div>{training.rentre ? formatFrenchDate(training.rentre) : <span className="text-muted">Non renseigné</span>}</div>
                </div>
                <div className="mt-2">
                  <strong>Prix :</strong>
                  <div>{training.prix ? training.prix.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : <span className="text-muted">Non renseigné</span>}</div>
                </div>
                <div className="mt-2">
                  <strong>Description :</strong>
                  {training.description ? (
                    <div
                      className="richtext richtext--compact"
                      dangerouslySetInnerHTML={{ __html: training.description }}
                    />
                  ) : (
                    <div><span className="text-muted">Non renseigné</span></div>
                  )}
                </div>
                <div className="mt-2">
                  <strong>Avantages :</strong>
                  {training.avantages ? (
                    <div
                      className="richtext richtext--compact"
                      dangerouslySetInnerHTML={{ __html: training.avantages }}
                    />
                  ) : (
                    <div><span className="text-muted">Non renseigné</span></div>
                  )}
                </div>
              </>
            ) : (
              <div className="text-muted">Formation introuvable.</div>
            )}
          </Card.Body>
        </Card>

        {/* Formateurs liés → MemberCard, 1 card par ligne + compteur & titre violets */}
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <div className="training-header-title m-0">
              <strong>Formateurs liés</strong>
              <span className="formations-total">
                <small style={{ color: 'var(--primary-color, #6f42c1)' }}>
                  <strong className="count">{rawTrainers.length}</strong> formateur(s) lié(s)
                </small>
              </span>
            </div>

            {/* bouton à droite du titre */}
            <button
              onClick={() => setShowBulkTrainers(true)}
              className="btn-formation"
              type="button"
            >
              Ajouter des formateurs
            </button>
          </Card.Header>

          <Card.Body className="pb-0">
            {trainerLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" size="sm" className="me-2" />
                Chargement des formateurs...
              </div>
            ) : rawTrainers.length === 0 ? (
              <div className="empty-message">Aucun formateur lié.</div>
            ) : (
              <div className="members-list-container">
                {/* colonne => 1 card par ligne */}
                <div className="d-flex flex-column gap-3">
                  {rawTrainers.map((u) => (
                    <div key={u.id} className="w-100">
                      <MemberCard
                        member={toMemberCardModel(u)}
                        isTrainersRoute={true}
                        canModify={false}
                        remunerationTypeId={training?.remuneration_type_id ?? null}
                        canSeeAllSalaries={false}
                        optionData={{}}
                        loadData={loadAllTrainersLinked}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card.Body>
        </Card>
      </div>

      {/* Modals */}
      <BulkAttachStudentsModal
        show={showBulk}
        onClose={() => setShowBulk(false)}
        trainingId={Number(trainingId)}
        projectId={Number(projectId)}
        onDone={() => loadAllStudentsLinked()}
      />

      <BulkAttachTrainersModal
        show={showBulkTrainers}
        onClose={() => setShowBulkTrainers(false)}
        trainingId={Number(trainingId)}
        projectId={Number(projectId)}
        onDone={() => loadAllTrainersLinked()}
      />
    </div>
  );
};

export default TrainingDetailPage;
