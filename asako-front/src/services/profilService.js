import getAxiosInstance from "config/axiosConfig";

const profilService = {
  /**
   * Récupère tous les profils utilisés dans l'application (admin, simple-user)
   * @returns Listes des profils dans l'application
   */
  getAllProfil: async () => {
    const response = await getAxiosInstance().get('/v1/profils');
    return response.data;
  },

  /**
   * Met à jour le profil utilisateur avec son identifiant
   * @param {array} data - Les données du formulaire de profil
   * @param {Int16Array} profilId - L'ID du profil à mettre à jour
   * @returns
   */
  updateProfil: async (data, profilId) => {
    const response = await getAxiosInstance().put(
      `/v1/profils/${profilId}`,
      data
    );
    return response.data;
  },

};

export default profilService;