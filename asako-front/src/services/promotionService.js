import getAxiosInstance from "config/axiosConfig";

const withProjectHeader = (projectId) =>
  projectId != null
    ? { headers: { "X-Project-Id": String(projectId) } }
    : {};

const promotionService = {

  /**
   * 🔹 Récupérer les promotions d'une formation
   */
  getPromotionsByTraining: async (trainingId, projectId) => {
    const cfg = withProjectHeader(projectId);

    const res = await getAxiosInstance().get(
      `/trainings/${trainingId}/promotions`,
      cfg
    );

    return res.data;
  },

  /**
   * 🔹 Créer une nouvelle promotion dans une formation
   */
  createPromotion: async (nom, trainingId, projectId, rentree, prix = null) => {
    const cfg = withProjectHeader(projectId);

    const payload = { nom, rentree, prix };

    const res = await getAxiosInstance().post(
      `/trainings/${trainingId}/promotions`,
      payload,
      cfg
    );

    return res.data;
  },
  /**
   * 🔹 Récupérer une promotion avec la liste des étudiants
   */
  getPromotion: async (promotionId, projectId) => {
    const cfg = withProjectHeader(projectId);

    const res = await getAxiosInstance().get(
      `/promotions/${promotionId}`,
      cfg
    );

    return res.data;
  },

  /**
   * 🔹 Ajouter un étudiant à une promotion
   */
  addStudentToPromotion: async (promotionId, studentId, projectId) => {
    const cfg = withProjectHeader(projectId);

    const payload = { student_id: studentId };

    const res = await getAxiosInstance().post(
      `/promotions/${promotionId}/students`,
      payload,
      cfg
    );

    return res.data;
  },

  /**
   * 🔹 Retirer un étudiant d'une promotion
   */
  removeStudentFromPromotion: async (promotionId, studentId, projectId) => {
    const cfg = withProjectHeader(projectId);

    const payload = { student_id: studentId };

    const res = await getAxiosInstance().delete(
      `/promotions/${promotionId}/students`,
      {
        ...cfg,
        data: payload,
      }
    );

    return res.data;
  },

  /**
   * 🔹 Modifier une promotion existante
   */
  updatePromotion: async (promotionId, nom, projectId, rentree, prix = null) => {
    const cfg = withProjectHeader(projectId);
    const payload = { nom, rentree, prix };

    const res = await getAxiosInstance().put(
      `/promotions/${promotionId}`, 
      payload,
      cfg
    );

    return res.data; 
  },

  /**
   * 🔹 Supprimer une promotion (logique)
   */
  deletePromotion: async (promotionId, projectId) => {
    const cfg = withProjectHeader(projectId);

    const res = await getAxiosInstance().delete(
      `/promotions/${promotionId}`, 
      cfg
    );

    return res.data; 
  },

};

export default promotionService;
