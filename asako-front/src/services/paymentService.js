import axios from "axios";

const BASE_URL = "/api/payments";

const paymentService = {
  async getHistory(studentId, trainingId) {
    const response = await axios.get(`${BASE_URL}/history/${studentId}/${trainingId}`);
    return response.data.data;
  },
};

export default paymentService;
