import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Spinner, Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';

import teamService from 'services/teamService';
import promotionService from 'services/promotionService';

import TrainingInfosCard from './TrainingInfosCard';
import TrainersList from './TrainersList';
import PromotionTable from './PromotionTable';

import BulkAttachTrainersModal from './modals/BulkAttachTrainersModal';
import DeletePromotionModal from './modals/DeletePromotionModal';
import EditPromotionModal from './modals/EditPromotionModal';
import AddPromotionModal from './modals/AddPromotionModal';


import { 
  LINKED_FETCH_LIMIT, INITIAL_PAGE, PAGE_SIZE_LIST, FILTERING_DEBOUNCE_MS 
} from './helpers/constants';

const getPaymentStatusKey = (student) => {
  const price = student.training_price || 0;
  const paid = student.total_paid_amount || 0;
  if (price <= 0) return 'undefined';
  if (paid >= price) return 'paid';
  if (paid > 0 && paid < price) return 'partial';
  return 'unpaid';
};

const TrainingDetailPage = () => {
  const { projectId: projectIdParam, trainingId: trainingIdParam } = useParams();
  const projectId = Number(projectIdParam);
  const trainingId = Number(trainingIdParam);

  const [training, setTraining] = useState(null);
  const [rawStudents, setRawStudents] = useState([]);
  const [rawTrainers, setRawTrainers] = useState([]);
  const [promotions, setPromotions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [trainerLoading, setTrainerLoading] = useState(true);
  const [loadingPromotions, setLoadingPromotions] = useState(false);

  const [filters, setFilters] = useState({ nom_prenom: '', email: '', facebook: '' });
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');

  const [showBulkTrainers, setShowBulkTrainers] = useState(false);

  const [showAddPromotionModal, setShowAddPromotionModal] = useState(false);
  const [savingPromotion, setSavingPromotion] = useState(false);
  const [promotionToDelete, setPromotionToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [promotionToEdit, setPromotionToEdit] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isEditingSaving, setIsEditingSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);


  const loadAllTrainersLinked = useCallback(async () => {
    setTrainerLoading(true);
    try {
      if (!trainingId || !projectId) {
        setRawTrainers([]);
        return;
      }

      const res = await teamService.getTrainingWithTrainers(
        Number(trainingId),
        INITIAL_PAGE,
        LINKED_FETCH_LIMIT,
        projectId
      );
      const linked = Array.isArray(res?.trainers?.data) ? res.trainers.data : [];
      const linkedTrainerIds = new Set(linked.map(t => t.id));

      const allMembers = await teamService.getMembersByProjectId(projectId);
      const trainers = Array.isArray(allMembers) ? allMembers : [];

      const completeTrainers = trainers.filter(member =>
        linkedTrainerIds.has(member.id) &&
        member.roles?.some(role => role.name?.toLowerCase() === 'formateur')
      );

      setRawTrainers(completeTrainers);
      if (!training) setTraining(res.training || null);
    } catch (err) {
      console.error(err);
      setRawTrainers([]);
      toast.error('Échec du chargement des formateurs liés.');
    } finally {
      setTrainerLoading(false);
    }
  }, [trainingId, projectId, training]);

  useEffect(() => {
    const loadPromotions = async () => {
      setLoadingPromotions(true);
      try {
        const res = await promotionService.getPromotionsByTraining(trainingId, projectId);
        setPromotions(Array.isArray(res) ? res : []);
      } catch {
        toast.error("Erreur lors du chargement des promotions.");
      } finally {
        setLoadingPromotions(false);
      }
    };
    loadPromotions();
  }, [trainingId, projectId]);

  useEffect(() => { loadAllTrainersLinked(); }, [loadAllTrainersLinked]);

  const handleOpenEditModal = (promotion) => { setPromotionToEdit(promotion); setShowEditModal(true); };
  const handleCloseEditModal = () => { setShowEditModal(false); setPromotionToEdit(null); };

  const savePromotion = async (name) => {
    if (!name.trim()) return toast.error("Nom requis !");
    setSavingPromotion(true);

    try {
      const apiResponse = await promotionService.createPromotion(name, trainingId, projectId);
      const newPromotion = apiResponse?.promotion || apiResponse;

      if (newPromotion && newPromotion.id) {
        setPromotions(prev => [newPromotion, ...prev]);
      }

      toast.success("Promotion ajoutée !");
      setShowAddPromotionModal(false);

    } catch {
      toast.error("Erreur lors de l'ajout.");
    } finally {
      setSavingPromotion(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!promotionToDelete) return;
    setIsDeleting(true);
    try {
      await promotionService.deletePromotion(promotionToDelete.id, projectId);
      setPromotions(prev => prev.filter(p => p.id !== promotionToDelete.id));
      toast.success(`Promotion "${promotionToDelete.nom}" supprimée.`);
    } catch {
      toast.error("Erreur lors de la suppression.");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setPromotionToDelete(null);
    }
  };

  const handleSavePromotion = async (promotionId, newName) => {
    setIsEditingSaving(true);
    try {
      await promotionService.updatePromotion(promotionId, newName, projectId);
      setPromotions(prev =>
        prev.map(p => p.id === promotionId ? { ...p, nom: newName } : p)
      );
      toast.success("Nom de la promotion mis à jour !");
      setShowEditModal(false);
      setPromotionToEdit(null);
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la mise à jour de la promotion.");
    } finally {
      setIsEditingSaving(false);
    }
  };

  return (
    <div className="row">
      <div className="col-md-7">
        <Card className="mb-4">
          <Card.Header>
            <button className="asako-btn asako-btn-primary" onClick={() => setShowAddPromotionModal(true)}>
              <i className="bi bi-plus-lg me-2"></i> Ajouter une promotion
            </button>
          </Card.Header>
          <Card.Body>
            {loadingPromotions ? <Spinner animation="border" /> : (
              <PromotionTable 
                promotions={promotions} 
                onEdit={handleOpenEditModal} 
                onDelete={(p) => { setPromotionToDelete(p); setShowDeleteModal(true); }}
                isEditingSaving={isEditingSaving}
                isDeleting={isDeleting}
              />
            )}
          </Card.Body>
        </Card>
      </div>
      <div className="col-md-5">
        <TrainingInfosCard training={training} loading={loading} />

        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <strong>Formateurs liés ({rawTrainers.length})</strong>
            <button className="btn-formation" onClick={() => setShowBulkTrainers(true)}>Ajouter des formateurs</button>
          </Card.Header>
          <Card.Body>
            <TrainersList trainers={rawTrainers} loadData={loadAllTrainersLinked} trainerLoading={trainerLoading} />
          </Card.Body>
        </Card>
      </div>

      <BulkAttachTrainersModal 
        show={showBulkTrainers} 
        onClose={() => setShowBulkTrainers(false)} 
        trainingId={trainingId} 
        projectId={projectId} 
        onDone={loadAllTrainersLinked} 
      />

      <DeletePromotionModal 
        show={showDeleteModal} 
        onClose={() => setShowDeleteModal(false)} 
        promotion={promotionToDelete} 
        onDeleteConfirm={handleConfirmDelete} 
        isDeleting={isDeleting} 
      />

      <EditPromotionModal 
        show={showEditModal} 
        onClose={handleCloseEditModal} 
        promotion={promotionToEdit} 
        onSave={handleSavePromotion}  
        isSaving={isEditingSaving} 
      />

      <AddPromotionModal
        show={showAddPromotionModal}
        onClose={() => setShowAddPromotionModal(false)}
        onSave={savePromotion}
      />
    </div>
  );
};

export default TrainingDetailPage;
