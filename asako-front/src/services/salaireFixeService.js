
import getAxiosInstance from "config/axiosConfig";
const axios = getAxiosInstance();

const show = async (projectId, userId) => {
  const res = await axios.get(`/v1/projects/${projectId}/members/${userId}/salaire-fixe`);
  return res.data; 
};

const update = async (projectId, userId, payload) => {
  const res = await axios.put(`/v1/projects/${projectId}/members/${userId}/salaire-fixe`, payload);
  return res.data;
};
const history = async (projectId, userId, year) => {
  const res = await axios.get(
    `/v1/projects/${projectId}/members/${userId}/salaire-fixe/history`,
    { params: { year } }
  );
  return res.data;
};

export default { show, update, history };