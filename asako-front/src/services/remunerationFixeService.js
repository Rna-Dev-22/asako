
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
  axios.put(`/v1/remuneration-fixe/${id}/cash-movement`, {
    cash_movement_id: cashMovementId,
  });

const create = (projectId, payload) =>
  axios.post(`/v1/projects/${projectId}/remunerations-fixes`, payload);

const monthNameFr = (m) =>
  [
    "janvier",
    "février",
    "mars",
    "avril",
    "mai",
    "juin",
    "juillet",
    "août",
    "septembre",
    "octobre",
    "novembre",
    "décembre",
  ][Number(m) - 1] || String(m);

const todayYMD = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

const payAndRegisterCashMovement = async (
  member,
  projectId,
  caisseId,
  cashMovementTypeId,
  userId
) => {

  const user_id = Number(member?.user_id ?? member?.id ?? 0);
  if (!user_id) throw new Error("user_id manquant pour la rémunération.");
  const year = Number(member?.year);
  const month = Number(member?.month);
  if (!year || !month) throw new Error("Période (year/month) manquante.");

  // total: priorité au salaire_total
  const salaire = Number(member?.salaire || 0);
  const prime = Number(member?.prime || 0);
  const penalite = Number(member?.penalite || 0);
  const total = Number(
    member?.salaire_total != null ? member.salaire_total : salaire + prime - penalite
  );

  // --- 1) Upsert rémunération (status=1)
  const upsertRes = await create(projectId, {
    user_id,
    year,
    month,
    salaire,
    prime,
    penalite,
    status: 1,
  });

  const remunerationId =
    upsertRes?.data?.data?.id ??
    upsertRes?.data?.id ??
    upsertRes?.data?.remuneration?.id;

  if (!remunerationId) {
    throw new Error("Impossible de récupérer l'ID de la rémunération fixe (POST).");
  }

  // --- 2) Mouvement de caisse auto
  if (!caisseId) throw new Error("Caisse manquante pour le mouvement de caisse.");
  if (!cashMovementTypeId) throw new Error("Type de mouvement manquant.");
  if (!userId) throw new Error("Utilisateur (member_id) manquant pour le mouvement de caisse.");

  // Désignation
  const firstName = member?.user?.first_name ?? member?.first_name ?? "";
  const lastName = member?.user?.last_name ?? member?.last_name ?? "";
  const fullName = `${firstName} ${lastName}`.trim();
  const designation = `Paiement salaire ${fullName} - ${monthNameFr(month)} ${year}`;

  const cashMovementData = {
    member_id: Number(userId),
    cash_register_id: Number(caisseId),
    cash_movement_type_id: Number(cashMovementTypeId),

    product: designation,
    supplier_id: null,
    quantity: 1,
    unit_price: Number(total),
    total_outflow: Number(total),
    total_inflow: 0,

    movement_date: todayYMD(),
  };

  const cmRes = await cashMovementService.create(projectId, cashMovementData);
  const movementId =
    cmRes?.data?.id ??
    cmRes?.data?.data?.id ??
    cmRes?.data?.cashMovement?.id;

  if (!movementId) {
    throw new Error("Impossible de récupérer l'ID du mouvement de caisse créé.");
  }

  await linkCashMovement(remunerationId, movementId);
  return { remunerationId, movementId };
};

const cancelPayment = async (remuneration, projectId) => {
  if (remuneration.cash_movement_id) {
    if (typeof cashMovementService.remove === "function") {
      await cashMovementService.remove(projectId, remuneration.cash_movement_id);
    } else if (typeof cashMovementService.delete === "function") {
      await cashMovementService.delete(projectId, remuneration.cash_movement_id);
    }
  }
  await linkCashMovement(remuneration.id, null);
  await updateStatus(remuneration.id, 0);
};

const getProjectDetails = (projectId) => axios.get(`/v1/projects/${projectId}`);

export default {
  getByProject,
  updateStatus,
  updateAmounts,
  getByProjectPaginated,
  payAndRegisterCashMovement,
  cancelPayment,
  linkCashMovement,
  getProjectDetails,
  create,
};
