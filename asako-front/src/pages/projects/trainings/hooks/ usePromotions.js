import { useCallback, useEffect, useState } from "react";
import promotionService from "services/promotionService";
import { toast } from "react-toastify";

export const usePromotions = (trainingId, projectId) => {
    const [promotions, setPromotions] = useState([]);
    const [loading, setLoading] = useState(true);

    const [modalAdd, setModalAdd] = useState(false);
    const [modalEdit, setModalEdit] = useState(null);
    const [modalDelete, setModalDelete] = useState(null);


    const loadPromotions = useCallback(async () => {
        try {
            setLoading(true);
            const res = await promotionService.getPromotionsByTraining(trainingId, projectId);
            setPromotions(Array.isArray(res) ? res : []);
        } catch {
            toast.error("Erreur chargement promotions");
        } finally {
            setLoading(false);
        }
    }, [projectId, trainingId]);

    useEffect(() => {
        loadPromotions();
    }, [trainingId, projectId, loadPromotions]);

    const addPromotion = async (name) => {
        try {
            const res = await promotionService.createPromotion(name, trainingId, projectId);
            setPromotions((prev) => [res.promotion, ...prev]);
            toast.success("Promotion ajoutée");
            setModalAdd(false);
        } catch {
            toast.error("Erreur ajout promotion");
        }
    };

    const saveEdit = async (id, name) => {
        try {
            const res = await promotionService.updatePromotion(id, name, projectId);
            setPromotions((prev) =>
                prev.map((p) => (p.id === id ? res.promotion : p))
            );
            toast.success("Promotion modifiée");
            setModalEdit(null);
        } catch {
            toast.error("Erreur modification");
        }
    };

    const confirmDelete = async (id) => {
        try {
            await promotionService.deletePromotion(id, projectId);
            setPromotions((prev) => prev.filter((p) => p.id !== id));
            toast.success("Promotion supprimée");
            setModalDelete(null);
        } catch {
            toast.error("Erreur suppression");
        }
    };

    return {
        promotions,
        loading,
        modalAdd,
        modalEdit,
        modalDelete,
        openAddModal: () => setModalAdd(true),
        openEditModal: (p) => setModalEdit(p),
        openDeleteModal: (p) => setModalDelete(p),
        addPromotion,
        saveEdit,
        confirmDelete,
        setModalAdd,
        setModalEdit,
        setModalDelete,
    };
};
