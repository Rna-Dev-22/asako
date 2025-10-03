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

  searchClients: async (projectId, search = "") => {
    const params = search ? { q: search } : {};
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/shop-clients`,
      { ...withProjectHeader(projectId), params }
    );
    return response.data;
  },
};

export const getClientFullName = (client) => client.nom ?? "";

export default clientsService;
