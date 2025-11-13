import getAxiosInstance from "config/axiosConfig";

const withProjectHeader = (projectId) =>
  projectId != null
    ? { headers: { "X-Project-Id": String(projectId) } }
    : {};

const clientsService = {
  getClientsByProjectId: async (projectId) => {
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/shop-clients`,
      withProjectHeader(projectId)
    );
    return response.data;
  },

  getClientById: async (projectId, clientId) => {
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/shop-clients/${clientId}`,
      withProjectHeader(projectId)
    );
    return response.data;
  },

  addNewClient: async (data, projectId) => {
    const payload = {
      ...data,
      project_id: projectId,
    };
    const response = await getAxiosInstance().post(
      `/v1/projects/${projectId}/shop-clients`,
      payload,
      withProjectHeader(projectId)
    );
    return response.data;
  },

  updateClient: async (data, clientId, projectId) => {
    const payload = {
      ...data,
      project_id: projectId,
    };
    const response = await getAxiosInstance().put(
      `/v1/projects/${projectId}/shop-clients/${clientId}`,
      payload,
      withProjectHeader(projectId)
    );
    return response.data;
  },

  deleteClient: async (clientId, projectId) => {
    const response = await getAxiosInstance().delete(
      `/v1/projects/${projectId}/shop-clients/${clientId}`,
      withProjectHeader(projectId)
    );
    return response.data;
  },

  getOrdersByClient: async (projectId, clientId) => {
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/shop-clients/${clientId}/task-card-orders`,
      withProjectHeader(projectId)
    );
    return response.data; 
  },

  checkMailUserExist: async (mail) => {
    try {
      const response = await getAxiosInstance().post(`/customer/check-mailUser`, {
        "mail": mail,
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  checkMail: async (data) => {
    const response = await getAxiosInstance().post(
      `/customer/shop-clients/check-email`, data
    );
    return response;
  },

  updateUserCustomerById: async (IdCustomer,data) => {
    const response = await getAxiosInstance().post(
      `/customer/update-info-admin/${IdCustomer}`, data
    );
    return response;
  },

};

export const getClientFullName = (client) => client.nom ?? "";

export default clientsService;
