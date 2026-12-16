import React from "react";
import { useHistory, useParams } from "react-router-dom";

const PromotionTable = ({
    promotions,
    onEdit,
    onDelete,
    isEditingSaving,
    isDeleting,
    isLoading = false,
    editingPromotionId = null,
    deletingPromotionId = null,
}) => {
    const isTableEmpty = promotions.length === 0;
    const isAnyActionInProgress = isEditingSaving || isDeleting;

    const { trainingId } = useParams();
    const history = useHistory();
    const { projectId } = useParams();

    if (isLoading) {
        return (
            <div className="text-center p-4">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Chargement...</span>
                </div>
                <p className="mt-2">Chargement des promotions...</p>
            </div>
        );
    }

    return (
        <table className="table table-striped table-bordered table-hover training-list__table promotion-table">
            <thead>
                <tr>
                    <th className="nom">Nom</th>
                    <th className="rentree">Rentrée</th>
                    <th className="prix text-center">Prix (Ar)</th>
                    <th className="apprenants text-center">Apprenants</th>
                    <th className="action text-center">Actions</th>
                </tr>
            </thead>
            <tbody>
                {isTableEmpty ? (
                    <tr>
                        <td colSpan="4" className="text-center text-muted p-4">
                            Aucune promotion trouvée.
                        </td>
                    </tr>
                ) : (
                    promotions.map((p) => {
                        const isSavingThis = editingPromotionId === p.id && isEditingSaving;
                        const isDeletingThis = deletingPromotionId === p.id && isDeleting;
                        const isDisabled = isAnyActionInProgress && !isSavingThis && !isDeletingThis;
                        const handleCardClick = (e) => {
                            history.push(`/projects/${projectId}/trainings/${trainingId}/promotion/${p.id}`);
                        };

                        return (
                            <tr key={p.id}>
                                <td className="nom td-break-word text-break">
                                    <div
                                        role="button"
                                        className="clickable-name"
                                        onClick={handleCardClick}
                                        title="Voir la detail promotion"
                                    >
                                        {p.nom}
                                    </div>
                                </td>
                                <td>{p.rentree ? new Date(p.rentree).toLocaleDateString() : "Non renseignée"}</td>
                                <td className="text-right">
                                    {p.prix ? (
                                        p.prix.toLocaleString("fr-FR")
                                    ) : (
                                        <span className="text-muted">Non renseigné</span>
                                    )}
                                </td>
                                <td className="text-right">{p.students ? p.students.length : 0}</td>
                                <td>
                                    <div className="d-flex gap-2 justify-content-center">
                                        <button
                                            className="asako-btn-icon asako-btn-primary"
                                            title="Modifier le nom de la promotion"
                                            onClick={() => onEdit(p)}
                                            disabled={isDisabled || isDeletingThis}
                                        >
                                            {isSavingThis ? (
                                                <>
                                                    <span
                                                        className="spinner-border spinner-border-sm"
                                                        role="status"
                                                        aria-hidden="true"
                                                    ></span>
                                                    <span className="visually-hidden">Sauvegarde en cours...</span>
                                                </>
                                            ) : (
                                                <i className="bi bi-pencil-fill" aria-hidden="true"></i>
                                            )}
                                        </button>
                                        <button
                                            className="asako-btn-icon asako-btn-danger"
                                            title="Supprimer la promotion"
                                            onClick={() => onDelete(p)}
                                            disabled={isDisabled || isSavingThis}
                                        >
                                            {isDeletingThis ? (
                                                <>
                                                    <span
                                                        className="spinner-border spinner-border-sm"
                                                        role="status"
                                                        aria-hidden="true"
                                                    ></span>
                                                    <span className="visually-hidden">Suppression en cours...</span>
                                                </>
                                            ) : (
                                                <i className="bi bi-trash-fill" aria-hidden="true"></i>
                                            )}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })
                )}
            </tbody>
        </table>
    );
};

export default PromotionTable;
