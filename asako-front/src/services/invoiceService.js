import getAxiosInstance from "config/axiosConfig";

const invoiceService = {
  /**
   * Récupérer la liste paginée des factures d'un projet
   */
  getInvoicesByProject: async (projectId, params = {}) => {
    const response = await getAxiosInstance().get(`/v1/projects/${projectId}/invoices`, {
      params,
    });
    return response.data;
  },

  /**
   * Récupérer une facture par son ID
   */
  getInvoiceById: async (projectId, invoiceId) => {
    console.log("Appel API :", `/v1/projects/${projectId}/invoices/${invoiceId}`);
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/invoices/${invoiceId}`
    );
    console.log("Réponse API :", response.data);
    return response.data;
  },

  /**
   * Créer une nouvelle facture
   */
  createInvoice: async (projectId, data) => {
    console.log("URL appelée :", `/v1/projects/${projectId}/invoices`);
    const response = await getAxiosInstance().post(`/v1/projects/${projectId}/invoices`, data);
    return response.data;
  },

  /**
   * Mettre à jour une facture existante
   */
  updateInvoice: async (projectId, invoiceId, data) => {
    console.log("URL appelée pour update :", `/v1/projects/${projectId}/invoices/${invoiceId}`);
    const response = await getAxiosInstance().put(
      `/v1/projects/${projectId}/invoices/${invoiceId}`,
      data
    );
    return response.data;
  },

  /**
   * Supprimer une facture
   */
  deleteInvoice: async (projectId, invoiceId) => {
    console.log("URL appelée pour delete :", `/v1/projects/${projectId}/invoices/${invoiceId}`);
    const response = await getAxiosInstance().delete(
      `/v1/projects/${projectId}/invoices/${invoiceId}`
    );
    return response.data;
  },

    /**
   * Télécharger une facture en PDF
   */
  downloadInvoicePDF: async (projectId, invoiceId) => {
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/invoices/${invoiceId}/pdf`,
      { responseType: 'blob' }
    );
    
    // Récupérer le nom du fichier depuis le header Content-Disposition
    const contentDisposition = response.headers['content-disposition'];
    let filename = `facture-${invoiceId}.pdf`; // Valeur par défaut
    
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="?(.+?)"?$/);
      if (filenameMatch && filenameMatch[1]) {
        filename = filenameMatch[1];
      }
    }
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    // Nettoyer l'URL créée
    window.URL.revokeObjectURL(url);
  },
};

export default invoiceService;