import getAxiosInstance from "config/axiosConfig";

const profilService = {
  /**
   * Récupère tous les profils utilisés dans l'application (admin, simple-user)
   * @returns {Promise<Array>} Liste des profils [{ id, name }, ...]
   */
  getAllProfil: async () => {
    try {
      const res = await getAxiosInstance().get("/v1/profils");     
      return Array.isArray(res?.data) ? res.data : [];
    } catch (e) {     
      throw e;
    }
  },

  /**
   * Met à jour le profil utilisateur avec son identifiant
   * @param {Object} data
   * @param {number} profilId
   * @returns {Promise<any>}
   */
  updateProfil: async (data, profilId) => {
    try {
      const res = await getAxiosInstance().put(`/v1/profils/${profilId}`, data);
      return res.data;
    } catch (e) {
      throw e;
    }
  },
};

export default profilService;
