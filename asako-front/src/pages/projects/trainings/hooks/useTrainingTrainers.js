import { useEffect, useState } from "react";
import trainerService from "services/trainerService";
import { toast } from "react-toastify";

export const useTrainingTrainers = (trainingId, projectId) => {
    const [trainers, setTrainers] = useState([]);
    const [loadingTrainers, setLoadingTrainers] = useState(true);

    useEffect(() => {
        loadTrainers();
    }, [trainingId, projectId]);

    const loadTrainers = async () => {
        try {
            setLoadingTrainers(true);
            const res = await trainerService.getTrainingTrainers(trainingId, projectId);
            setTrainers(Array.isArray(res) ? res : []);
        } catch {
            toast.error("Erreur chargement formateurs");
        } finally {
            setLoadingTrainers(false);
        }
    };

    return { trainers, loadingTrainers };
};
