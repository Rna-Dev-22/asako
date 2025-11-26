import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Card, Table, Spinner } from "react-bootstrap";
import promotionService from "services/promotionService";
import BulkAttachStudentsModal from "./modals/BulkAttachStudentsModal";
import TrainingPaymentModal from "./modals/TrainingPaymentModal";
import AsakoPagination from "components/AsakoPagination";
import { INITIAL_PAGE, PAGE_SIZE_LIST} from './helpers/constants';

const renderFacebookCell = (student) => {
  const name = (student.facebook_name || '').trim();
  const link = (student.facebook_link || '').trim();
  if (name && link) return <a href={link} target="_blank" rel="noreferrer">{name}</a>;
  if (name) return <span>{name}</span>;
  if (link) return <a href={link} target="_blank" rel="noreferrer">{link}</a>;
  return <span className="text-muted">Non renseigné</span>;
};

const PromotionDetailsPage = () => {
  const { projectId,promotionId, trainingId } = useParams();

  const [promotion, setPromotion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ nom_prenom: '', email: '', facebook: '' });
  const [page, setPage] = useState(INITIAL_PAGE);
  const [showBulk, setShowBulk] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentStudent, setSelectedPaymentStudent] = useState(null);

  const loadPromotion = useCallback(async () => {
    setLoading(true);
    try {
      const data = await promotionService.getPromotion(promotionId, projectId);
      setPromotion(data);
    } catch {
        setPromotion(null);
    } finally {
        setLoading(false);
    }
  }, [promotionId, projectId]);

  useEffect(() => { loadPromotion(); }, [loadPromotion]);

  const filteredStudents = useMemo(() => {
    if (!promotion?.students) return [];
    const qName = filters.nom_prenom.toLowerCase();
    const qEmail = filters.email.toLowerCase();
    const qFb = filters.facebook.toLowerCase();

    return promotion.students.filter(s => {
      const fullName = `${s.last_name} ${s.first_name}`.toLowerCase();
      const email = (s.email || '').toLowerCase();
      const fbName = (s.facebook_name || '').toLowerCase();
      const fbLink = (s.facebook_link || '').toLowerCase();

      return (!qName || fullName.includes(qName)) &&
             (!qEmail || email.includes(qEmail)) &&
             (!qFb || fbName.includes(qFb) || fbLink.includes(qFb));
    });
  }, [promotion, filters]);

  const total = filteredStudents.length;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE_LIST));
  const currentPage = Math.min(page, lastPage);
  const pageData = filteredStudents.slice((currentPage - 1) * PAGE_SIZE_LIST, currentPage * PAGE_SIZE_LIST);

  const handleSetPage = (p) => setPage(p);


  if (loading) return <div className="container">Chargement...</div>;
  if (!promotion) return <div className="container">Promotion introuvable.</div>;

  return (
    <div className="row">
      <h3 className="mb-4">{promotion.nom}</h3>

      <Card className="mb-4 training-list-card">
          <Card.Header>
            <div className="training-header-title">
              <strong>Liste des apprenants liés</strong>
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
        <Card.Body>
          <form onSubmit={e => e.preventDefault()} className="mb-3">
            <div className="row g-3">
              <div className="col-md-4">
                <input
                type="text"
                className="form-control"
                placeholder="Nom & Prénom"
                value={filters.nom_prenom}
                onChange={e => setFilters(prev => ({ ...prev, nom_prenom: e.target.value }))}
                />

              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control"
                  placeholder="E-mail"
                  value={filters.email}
                  onChange={e => setFilters(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Facebook"
                  value={filters.facebook}
                  onChange={e => setFilters(prev => ({ ...prev, facebook: e.target.value }))}
                />
              </div>
            </div>
          </form>

          <Table bordered striped>
            <thead>
              <tr>
                <th>Nom & Prénom</th>
                <th>Email</th>
                <th>Facebook</th>
              </tr>
            </thead>
            <tbody>
              {pageData.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center text-muted">Aucun apprenant trouvé.</td>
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

          {lastPage > 1 && (
            <div className="d-flex justify-content-end">
              <AsakoPagination
                page={currentPage}
                setPage={handleSetPage}
                pagination={{ total, perPage: PAGE_SIZE_LIST, current_page: currentPage, last_page: lastPage, totalPages: lastPage }}
              />
            </div>
          )}
        </Card.Body>
      </Card>

      {showBulk && (
        <BulkAttachStudentsModal
          show={showBulk}
          onClose={() => setShowBulk(false)}
          trainingId={trainingId}
          projectId={projectId}
          promotionId={promotionId}
          onDone={loadPromotion}
        />
      )}

      {showPaymentModal && (
        <TrainingPaymentModal
          show={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          trainingId={trainingId}
          projectId={projectId}
          promotionId={promotionId}
          onDone={loadPromotion} 
          selectedStudent={selectedPaymentStudent}
        />
      )}

    </div>
  );
};

export default PromotionDetailsPage;
