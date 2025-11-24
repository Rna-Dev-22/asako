import { useEffect, useState, useMemo } from "react";
import trainingService from "services/trainingService";
import { getPaymentStatusKey } from "../helpers/paymentStatus";
import { toast } from "react-toastify";

export const useTrainingStudents = (trainingId, projectId) => {
    const [students, setStudents] = useState([]);
    const [loadingStudents, setLoadingStudents] = useState(true);

    const [filters, setFilters] = useState({});
    const [paymentStatusFilter, setPaymentStatusFilter] = useState("all");

    useEffect(() => {
        loadStudents();
    }, [trainingId, projectId]);

    const loadStudents = async () => {
        try {
            setLoadingStudents(true);
            const res = await trainingService.getTrainingStudents(trainingId, projectId);
            setStudents(Array.isArray(res) ? res : []);
        } catch {
            toast.error("Erreur chargement étudiants");
        } finally {
            setLoadingStudents(false);
        }
    };

    const filteredStudents = useMemo(() => {
        return students.filter((s) => {
            const key = getPaymentStatusKey(s);
            if (paymentStatusFilter !== "all" && key !== paymentStatusFilter) {
                return false;
            }
            return true;
        });
    }, [students, paymentStatusFilter]);

    return {
        students,
        loadingStudents,
        filters,
        setFilters,
        paymentStatusFilter,
        setPaymentStatusFilter,
        filteredStudents,
    };
};
