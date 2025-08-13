
import getAxiosInstance from "config/axiosConfig";
import cashMovementService from "./cashMovementService";
const axios = getAxiosInstance();

const getByProjectPaginated = (projectId, page = 1, perPage = 10, filters = {}) =>
  axios.get(`/v1/projects/${projectId}/remunerations-fixes-paginated`, {
    params: { page, per_page: perPage, ...filters },
  });

const getByProject = (projectId) =>
  axios.get(`/v1/projects/${projectId}/remunerations-fixes`);

const updateStatus = (id, status) =>
  axios.put(`/v1/remuneration-fixe/${id}/status`, { status });

const updateAmounts = (id, data) =>
  axios.put(`/v1/remuneration-fixe/${id}/amounts`, data);

const linkCashMovement = (id, cashMovementId = null) =>
  axios.put(`/v1/remuneration-fixe/${id}/cash-movement`, { cash_movement_id: cashMovementId });

const payAndRegisterCashMovement = async (
  remuneration,
  projectId,
  caisseId,
  cashMovementTypeId,
  userId
) => {
  // 1) statut PAYÉ
  await updateStatus(remuneration.id, 1);

  // 2) construire mouvement
  const cashMovementData = {
    member_id: userId,
    cash_register_id: caisseId,
    cash_movement_type_id: cashMovementTypeId,
    product: `Paiement salaire fixe - ${remuneration.user?.first_name || ""} ${remuneration.user?.last_name || ""} - ${remuneration.month ?? ""}/${remuneration.year ?? ""}`,
    supplier_id: null,
    quantity: 1,
    unit_price: remuneration.salaire_total,
    total_outflow: remuneration.salaire_total,
    total_inflow: 0,
    movement_date: new Date().toISOString().slice(0, 10),
  };

  const res = await cashMovementService.create(projectId, cashMovementData);
  const movementId =
      res?.data?.id ??
      res?.data?.data?.id ??
      res?.data?.cashMovement?.id;

  if (!movementId) {
    throw new Error("Impossible de récupérer l'ID du mouvement de caisse créé.");
  }

  // 4) lier sur la rémunération (remplir cash_movement_id)
  await linkCashMovement(remuneration.id, movementId);
};

/**
 * Annulation: supprimer mouvement si présent, délier, status=0
 */
const cancelPayment = async (remuneration, projectId) => {  
  if (remuneration.cash_movement_id) {
    await cashMovementService.delete(projectId, remuneration.cash_movement_id);
  }
  
  await linkCashMovement(remuneration.id, null);

  await updateStatus(remuneration.id, 0);
};
const getProjectDetails = (projectId) =>
  axios.get(`/v1/projects/${projectId}`);




export default {
  getByProject,
  updateStatus,
  updateAmounts,
  getByProjectPaginated,
  payAndRegisterCashMovement,
  cancelPayment,
  linkCashMovement,
  getProjectDetails,
};
