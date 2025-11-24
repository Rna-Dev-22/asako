import getAxiosInstance from "config/axiosConfig";

const projectService = {
  getUserProfil: async (userId, projectId) => {
    const response = await getAxiosInstance().get(
      `v1/projects/${projectId}/user-profils/${userId}`
    );
    return response.data;
  },

  /** Récupère tous les types de projets */
  getAllTypeProject: async () => {
    const response = await getAxiosInstance().get(`/v1/projects/types`);
    return response.data;
  },

  getClientConnectedProject: async () => {
    const response = await getAxiosInstance().get(`/v1/projects`);
    return response.data[0];
  },
  createProject: async (data) => {
    const response = await getAxiosInstance().post(`/v1/projects`, data);
    return response.data;
  },

  /** Mise à jour projet */
  updateProject: async (data, id) => {
    const response = await getAxiosInstance().put(`/v1/projects/${id}`, data);
    return response.data;
  },

  /** Suppression projet */
  deleteProject: async (id) => {
    const response = await getAxiosInstance().delete(`/v1/projects/${id}`);
    return response.data[0];
  },

  /** Type du projet (id) */
  getProjectType: async (id) => {
    const response = await getAxiosInstance().get(`/v1/projects/${id}`);
    return response.data.project_type_id;
  },

  /** Projet par id (retourne au moins { id, name, project_type_id, remuneration_type_id }) */
  getProjectById: async (projectId) => {
    const response = await getAxiosInstance().get(`/v1/projects/${projectId}`);
    return response.data;
  },


  getRemunerationType: async (projectId) => {
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/remuneration-type`
    );
    return response.data;
  },
  updateRemunerationType: async (projectId, typeId) => {
    const response = await getAxiosInstance().put(
      `/v1/projects/${projectId}/remuneration-type`,
      { remuneration_type_id: typeId }
    );
    return response.data;
  },

  getRemunerationFixe: async (projectId, userId) => {
    try {
      const response = await getAxiosInstance().get(
        `/v1/projects/${projectId}/members/${userId}/remuneration-fixe`
      );
      return response.data;
    } catch (error) {
      if (error?.response?.status === 404) {
        return { salaire: null };
      }
      throw error;
    }
  },

  updateRemunerationFixe: async (projectId, userId, salaire) => {
    const response = await getAxiosInstance().put(
      `/v1/projects/${projectId}/members/${userId}/remuneration-fixe`,
      { salaire }
    );
    return response.data;
  },

  getUserRoles: async (userId, projectId) => {
    const res = await getAxiosInstance().get(
      `/v1/projects/${projectId}/user-roles/${userId}`
    );
    return res.data;
  },

  getRemFixes: async (projectId, { year, month, userIds = [] } = {}) => {
    const params = new URLSearchParams();
    if (year) params.set("year", year);
    if (month) params.set("month", month);
    userIds.forEach((id) => params.append("user_ids[]", id));

    const res = await getAxiosInstance().get(
      `/v1/projects/${projectId}/remunerations-fixes?${params.toString()}`
    );
    return res.data;
  },

  upsertRemFix: async (projectId, payload) => {
    const res = await getAxiosInstance().post(
      `/v1/projects/${projectId}/remunerations-fixes`,
      payload
    );
    return res.data;
  },

  /**
   * Met à jour uniquement les montants (prime, pénalité, total) d’une ligne
   */
  updateRemFixAmounts: async (remFixId, { prime, penalite, salaire_total }) => {
    const res = await getAxiosInstance().put(
      `/v1/remuneration-fixe/${remFixId}/amounts`,
      { prime, penalite, salaire_total }
    );
    return res.data;
  },

  /**
   * Met à jour le statut payé/non payé d’une ligne
   */
  updateRemFixStatus: async (remFixId, status) => {
    const res = await getAxiosInstance().put(
      `/v1/remuneration-fixe/${remFixId}/status`,
      { status: !!status }
    );
    return res.data;
  },
  updateRemFixCashMovement: async (remFixId, cashMovementId) => {
    const res = await getAxiosInstance().put(
      `/v1/remuneration-fixe/${remFixId}/cash-movement`,
      { cash_movement_id: cashMovementId }
    );
    return res.data;
  },
  getAllRemunerationTypes: async () => {
    const response = await getAxiosInstance().get(`/v1/remuneration-types`);
    return response.data;
  },

  getCatalogueBool: async (projectId) => {
    const response = await getAxiosInstance().get(`/v1/projects/${projectId}/cataloguebool`);
    return response.data;
  },

  updateCatalogueBool: async (projectId, value) => {
    const response = await getAxiosInstance().patch(`/v1/projects/${projectId}/cataloguebool`, { an_bolean_catalogue: value });
    return response.data.project;
  },

  updateShowOosBool: async (projectId, value) => {
    const response = await getAxiosInstance().patch(`/v1/projects/${projectId}/show-oos`, { show_oos: value });
    return response.data.project;
  },

  getCatalogueName: async (projectId) => {
    const response = await getAxiosInstance().get(`/v1/projects/${projectId}/cataloguename`);
    return response.data.catalogue_name;
  },

  updateCatalogueName: async (projectId, value) => {
    const response = await getAxiosInstance().patch(`/v1/projects/${projectId}/cataloguename`, { catalogue_name: value });
    return response.data.project;
  },

  rearchCatalogueName: async(catalogue_name) => {
    const response = await getAxiosInstance().get(`/v1/projects/catalogue/check/${catalogue_name}`);
    return response.data;
  }
};

export default projectService;