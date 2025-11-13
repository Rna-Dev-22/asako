import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Table, Modal, Spinner } from 'react-bootstrap';
import teamService from 'services/teamService';
import AsakoPagination from 'components/AsakoPagination';
import { formatFrenchDate } from 'utils/DateFormatter';
import { toast } from 'react-toastify';
import MemberCard from 'components/teams/MemberCard';
import '../../../assets/css/projects/trainings/training-list-page.scss';
import '../../../assets/css/projects/students/students-list-page.scss';
import TrainingPaymentModal from './TrainingPaymentModal';
import PaymentHistoryModal from './PayementHistoryModal';

const TABLE_COLS = 3;
const PAGE_SIZE_LIST = 20;
const PAGE_SIZE_MODAL = 10;
const LINKED_FETCH_LIMIT = 100000;
const FILTERING_DEBOUNCE_MS = 250;
const INITIAL_PAGE = 1;
const PAGING_DELAY_MS = 120;
const MODAL_PAGING_DELAY_MS = 120;
const UI_GAP_PX = 8;
const TRAINER_ROLE_ID = 5;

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

const BulkAttachTrainersModal = ({ show, onClose, trainingId, projectId, onDone }) => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalPaging, setModalPaging] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [page, setPage] = useState(INITIAL_PAGE);

  const [serverAllMembers, setServerAllMembers] = useState([]);
  const [linkedTrainerIds, setLinkedTrainerIds] = useState([]);
  const [linkedTrainers, setLinkedTrainers] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  // Formateurs déjà LIÉS
  useEffect(() => {
    let mounted = true;
    const loadLinked = async () => {
      if (!show) return;
      try {
        const resLinked = await teamService.getTrainingWithTrainers(
          trainingId,
          INITIAL_PAGE,
          LINKED_FETCH_LIMIT,
          projectId
        );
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
    let mounted = true;
    try {
      const res = await teamService.getMembersPaginated(
        projectId,
        1,
        LINKED_FETCH_LIMIT,
        { roles: [TRAINER_ROLE_ID] }
      );
      const list = Array.isArray(res?.data) ? res.data : [];
      if (mounted) setServerAllMembers(list);
    } catch {
      if (mounted) {
        setServerAllMembers([]);
        toast.error('Échec du chargement des formateurs.');
      }
    } finally {
      if (mounted) setLoading(false);
    }
    return () => { mounted = false; };
  }, [show, projectId]);

  useEffect(() => { loadOptions(); }, [loadOptions]);

  useEffect(() => {
    if (!show) return;
    setSelectedIds([]);
    setPage(INITIAL_PAGE);
    setSearchName('');
    setSearchEmail('');
  }, [show]);
  const nonLinkedSorted = useMemo(() => {
    const linkedSet = new Set(linkedTrainerIds);
  
  // ✅ Dédupliquer par ID d'abord
  const uniqueMembers = Array.from(
    new Map(serverAllMembers.map(m => [m.id, m])).values()
  );
  
  return uniqueMembers
    .filter(m => !linkedSet.has(m.id))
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
      onDone && onDone();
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
            <div className="col-md-5">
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
            <div className="col-md-4">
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
            <div className="col-md-3 d-grid">
              <button
                type="button"
                className="btn btn-secondary w-75 d-flex align-items-center justify-content-center gap-2"
                onClick={() => { setSearchName(''); setSearchEmail(''); handleModalSetPage(INITIAL_PAGE); }}
                disabled={!searchName && !searchEmail}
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
        const resLinked = await teamService.getTrainingWithStudents(
          trainingId,
          INITIAL_PAGE,
          LINKED_FETCH_LIMIT,
          projectId
        );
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
  }, [show, trainingId, projectId]);

  const loadOptions = useCallback(async () => {
    if (!show) return;
    setLoading(true);
    let mounted = true;
    try {
      const res = await teamService.getStudentsPaginated(
        projectId,
        1,
        LINKED_FETCH_LIMIT,
        { nom_prenom: searchName, email: searchEmail, facebook: searchFacebook }
      );
      const list = Array.isArray(res?.data) ? res.data : [];
      if (mounted) setServerAllOptions(list);
    } catch {
      if (mounted) {
        setServerAllOptions([]);
        toast.error('Échec du chargement des apprenants.');
      }
    } finally {
      if (mounted) setLoading(false);
    }
    return () => { mounted = false; };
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
      await teamService.bulkAttachStudentsToTraining(Number(trainingId), toSend, Number(projectId));
      toast.success('Apprenant(s) ajouté(s) à la formation.');
      onDone && onDone();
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
                disabled={!searchName && !searchEmail && !searchFacebook}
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
        </Table>

        <Table bordered striped className="training-list__table mb-2">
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

const getPaymentStatus = (student) => {
  const price = student.training_price || 0;
  const paid = student.total_paid_amount || 0;

  if (price <= 0) {
    return { label: "Non défini", color: "text-secondary", icon: "bi-question-circle " };
  }

  if (paid >= price) {
    return { label: "Payé", color: "text-success", icon: "bi-check-circle-fill " };
  }

  if (paid > 0 && paid < price) {
    const percentage = ((paid / price) * 100).toFixed(0);
    return { label: `Partiel (${percentage}%)`, color: "text-warning"};
  }
  
  return { label: "Non payé", color: "text-danger", icon: "bi-x-circle-fill" };
};

const getPaymentStatusKey = (student) => {
  const price = student.training_price || 0;
  const paid = student.total_paid_amount || 0;

  if (price <= 0 || price === null) {
    return 'undefined'; 
  }
  if (paid >= price) {
    return 'paid'; 
  }
  if (paid > 0 && paid < price) {
    return 'partial';
  }
  return 'unpaid';
};

const formatCurrency = (amount) => {
  if (amount == null) return 'N/A';
  return new Intl.NumberFormat('fr-MG', {
    style: 'currency',
    currency: 'MGA',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const TrainingDetailPage = () => {
  const { projectId: projectIdParam, trainingId: trainingIdParam } = useParams();
  const projectId = projectIdParam ? Number(projectIdParam) : undefined;
  const trainingId = trainingIdParam ? Number(trainingIdParam) : undefined;

  const [training, setTraining] = useState(null);

  const [page, setPage] = useState(INITIAL_PAGE);
  const [rawStudents, setRawStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const [paging, setPaging] = useState(false);
  const [filters, setFilters] = useState({ nom_prenom: '', email: '', facebook: '' });
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [showBulk, setShowBulk] = useState(false);

  const [rawTrainers, setRawTrainers] = useState([]);
  const [trainerLoading, setTrainerLoading] = useState(true);
  const [showBulkTrainers, setShowBulkTrainers] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const loadAllStudentsLinked = useCallback(async () => {
    setLoading(true);
    try {
      const res = await teamService.getTrainingWithStudents(
        Number(trainingId),
        INITIAL_PAGE,
        LINKED_FETCH_LIMIT,
        projectId
      );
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

  const loadAllTrainersLinked = useCallback(async () => {
  setTrainerLoading(true);
  try {
    // Charger les formateurs liés à la formation (pour avoir les IDs)
    const res = await teamService.getTrainingWithTrainers(
      Number(trainingId),
      INITIAL_PAGE,
      LINKED_FETCH_LIMIT,
      projectId
    );
    if (!training) setTraining(res.training);
    const list = Array.isArray(res?.trainers?.data) ? res.trainers.data : [];
    
    // Charger TOUS les membres du projet (avec status complet) - comme dans MembersListPage
    const allMembers = await teamService.getMembersByProjectId(projectId);
    
    // Filtrer pour ne garder que les formateurs liés à cette formation
    const linkedTrainerIds = new Set(list.map(t => t.id));
    const completeTrainers = allMembers.filter(member => 
      linkedTrainerIds.has(member.id) && member.roles?.some(role => role.name?.toLowerCase() === 'formateur')
    );
    
    setRawTrainers(completeTrainers);
  } catch{
    setRawTrainers([]);
    toast.error('Échec du chargement des formateurs liés.');
  } finally {
    setTrainerLoading(false);
  }
}, [trainingId, projectId, training]);

  useEffect(() => { loadAllStudentsLinked(); }, [loadAllStudentsLinked]);
  useEffect(() => { loadAllTrainersLinked(); }, [loadAllTrainersLinked]);

  const filteredStudents = useMemo(() => {
    const qName = (filters.nom_prenom || '').trim().toLowerCase();
    const qMail = (filters.email || '').trim().toLowerCase();
    const qFb = (filters.facebook || '').trim().toLowerCase();
    const qStatus = paymentStatusFilter.trim().toLowerCase();

    return rawStudents.filter(s => {
      const fullName = `${s.last_name || ''} ${s.first_name || ''}`.toLowerCase();
      const mail = `${s.email || ''}`.toLowerCase();
      const fbName = `${s.facebook_name || ''}`.toLowerCase();
      const fbLink = `${s.facebook_link || ''}`.toLowerCase();
      const okName = qName ? fullName.includes(qName) : true;
      const okMail = qMail ? mail.includes(qMail) : true;
      const okFb = qFb ? (fbName.includes(qFb) || fbLink.includes(qFb)) : true;
      const okStatus = qStatus ? getPaymentStatusKey(s) === qStatus : true;
      return okName && okMail && okFb && okStatus;
    });
  }, [rawStudents, filters, paymentStatusFilter]);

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
  }, [filters.nom_prenom, filters.email, filters.facebook, paymentStatusFilter]);

  const handleSetPage = (p) => {
    setPaging(true);
    setPage(p);
    setTimeout(() => setPaging(false), PAGING_DELAY_MS);
  };

  const toMemberCardModel = (u) => {
    const roles = [{ name: 'Formateur' }];
    const contact = u.contact ?? {};
    const facebook_username =
      u.facebook_name ?? contact.facebook_username ?? u.facebook_username ?? '';
    const facebook_link = u.facebook_link ?? contact.facebook_link;
    const phone = u.phone ?? u.telephone ?? contact.phone ?? contact.telephone ?? '';

    return {
      id: u.id,
      first_name: u.first_name,
      last_name: u.last_name,
      mail: u.mail,
      profil: u.profil || 'Personnel Administratif',
      roles,
      contact: { facebook_username, facebook_link, phone },
      salaire: null,
      status: u.status,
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

            <div className="d-flex gap-2"> 
              <button
                onClick={() => setShowPaymentModal(true)} 
                className="btn-formation mr-2"
                type="button"
              >
                Enregistrer Paiement
              </button>

              <button
                onClick={() => setShowBulk(true)}
                className="btn-formation"
                type="button"
              >
                Ajouter des apprenants
              </button>
            </div>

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
                    onChange={(e) => setFilters(prev => ({ ...prev, nom_prenom: e.currentTarget.value }))}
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
                    onChange={(e) => setFilters(prev => ({ ...prev, email: e.currentTarget.value }))}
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
                    onChange={(e) => setFilters(prev => ({ ...prev, facebook: e.currentTarget.value }))}
                  />
                </div>
                <div className="col-md-3">
                  <label htmlFor="paymentStatus" className="form-label">Statut de paiement</label>
                  <select
                    id="paymentStatus"
                    className="form-select"
                    value={paymentStatusFilter}
                    onChange={(e) => {
                      setPaymentStatusFilter(e.currentTarget.value);
                    }}
                  >
                    <option value="">Tous</option>
                    <option value="paid">Payé</option>
                    <option value="partial">Partiel</option>
                    <option value="unpaid">Non payé</option>
                  </select>
                </div>
                <div className="col-md-3 d-grid">
                  <button
                    type="button"
                    className="btn btn-secondary w-100 d-flex align-items-center justify-content-center gap-2"
                    onClick={() =>{
                      setFilters({ nom_prenom: '', email: '', facebook: '' });
                      setPaymentStatusFilter('');
                    }}
                    disabled={!filters.nom_prenom && !filters.email && !filters.facebook && !paymentStatusFilter}
                  >
                    Effacer les filtres
                  </button>
                </div>
              </div>
            </form>

            <Table bordered striped className="training-list__table table-responsive">
              <thead>
                <tr>
                  <th className="col-nom">Nom & Prénom</th>
                  <th className="col-email">E-mail</th>
                  <th className="col-facebook">Facebook (nom + lien)</th>
                  <th className="col-montant-paye">Montant payé</th>
                  <th className="col-paiment">Paiment</th>
                  <th className="col-dernier-paiement">Dernier paiement</th>
                  <th className="col-action">Action</th>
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
                  pageData.map(s => {
                    const paymentStatus = getPaymentStatus(s);
                    return(
                      <tr key={s.id}>
                        <td className='td-break-word'>{s.last_name} {s.first_name}</td>
                        <td>{s.email || <span className="text-muted">Non renseigné</span>}</td>
                        <td className='td-break-word'>{renderFacebookCell(s)}</td>                       
                        <td><strong>{formatCurrency(s.total_paid_amount)}</strong></td>
                        <td className={`font-weight-bold ${paymentStatus.color}`}>
                            {paymentStatus.icon && <i className={`bi ${paymentStatus.icon} me-2`}></i>}
                            {paymentStatus.label}
                        </td>
                        <td>
                          {s.last_payment_date 
                            ? formatDate(s.last_payment_date) 
                            : <span className="text-muted">Aucun paiement</span>
                          }
                        </td>
                        <td>
                          <PaymentHistoryModal
                            student={s}
                            training={training}
                            projectId={projectId}
                          />
                        </td>
                      </tr>
                    );
                  })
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

      <div className="col-md-5">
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

            <button
              onClick={() => setShowBulkTrainers(true)}
              className="btn-formation"
              type="button"
            >
              Ajouter des formateurs
            </button>
          </Card.Header>

          <Card.Body>
            {trainerLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" size="sm" className="me-2" />
                Chargement des formateurs...
              </div>
            ) : rawTrainers.length === 0 ? (
              <div className="empty-message">Aucun formateur lié.</div>
            ) : (
              <div className="members-list-container">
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

      <TrainingPaymentModal
      show={showPaymentModal}
      onClose={() => setShowPaymentModal(false)}
      trainingId={trainingId}
      projectId={projectId}
      onDone={loadAllStudentsLinked}
    />
    </div>
  );
};

export default TrainingDetailPage;
