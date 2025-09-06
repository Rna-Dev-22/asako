
import getAxiosInstance from "config/axiosConfig";
const axios = getAxiosInstance();

const create = (projectId, payload) =>
  axios.post(`/v1/projects/${projectId}/cash-movements`, payload);

const remove = (projectId, cashMovementId) =>
  axios.delete(`/v1/projects/${projectId}/cash-movements/${cashMovementId}`);

export default { create, delete: remove };
