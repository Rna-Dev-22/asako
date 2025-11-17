import getAxiosInstance from "config/axiosConfig";

const withProjectHeader = (projectId) =>
  projectId != null
    ? { headers: { "X-Project-Id": String(projectId) } }
    : {};

const paymentService = {

    getPaymentHistory: async (studentId, trainingId, projectId) => {
      const cfg = {
        ...withProjectHeader(projectId),
      };
      const response = await getAxiosInstance().get(
        `/v1/trainings/payments/history/${studentId}/${trainingId}`,
        cfg
      );
      return response.data.data;
    },
  

    recordTrainingPayment: async (trainingId, amount, studentIds, projectId, paymentMethod, paymentNote) => {

      if (!studentIds || studentIds.length === 0) {
        return; 
      }

      const today = new Date().toISOString().split('T')[0];
      
      const paymentPromises = studentIds.map(studentId => {

        const payload = {
          student_id: studentId, 
          training_id: trainingId, 
          amount: amount,
          project_id: projectId, 
          payment_date: today, 
          payment_method: paymentMethod || null,
          payment_note: paymentNote || null,
        };
        console.log("URL appelée :", `/payments`);
        console.log("Payload :", payload);

        return getAxiosInstance().post(`/payments`,payload);
      });

      const responses = await Promise.all(paymentPromises);
      return responses.map(res => res.data);
    },
};

export default paymentService;
