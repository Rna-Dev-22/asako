import getAxiosInstance from "config/axiosConfig";

const withProjectHeader = (projectId) => (projectId != null ? { headers: { "X-Project-Id": String(projectId) } } : {});

const paymentService = {
    getPaymentHistory: async (studentId, trainingId, promotionId, projectId) => {
        const cfg = {
            ...withProjectHeader(projectId),
        };
        const response = await getAxiosInstance().get(
            `/v1/trainings/payments/history/${studentId}/${trainingId}/${promotionId}`,
            cfg,
        );
        return response.data.data;
    },

    recordTrainingPayment: async (
        trainingId,
        amount,
        studentIds,
        projectId,
        paymentMethod,
        paymentNote,
        promotionId,
    ) => {
        if (!studentIds || studentIds.length === 0) {
            return;
        }

        const today = new Date().toISOString().split("T")[0];

        const paymentPromises = studentIds.map((studentId) => {
            const payload = {
                student_id: parseInt(studentId, 10),
                training_id: parseInt(trainingId, 10),
                amount: amount,
                project_id: parseInt(projectId, 10),
                payment_date: today,
                payment_method: paymentMethod || null,
                payment_note: paymentNote || null,
                promotion_id: parseInt(promotionId, 10),
            };

            return getAxiosInstance().post(`/payments`, payload);
        });

        const responses = await Promise.all(paymentPromises);
        return responses.map((res) => res.data);
    },

    // Modifier un paiement existant
    updatePayment: async (paymentId, data, projectId) => {
        const response = await getAxiosInstance().put(`/payments/${paymentId}`, data, withProjectHeader(projectId));

        return response.data;
    },
};

export default paymentService;
