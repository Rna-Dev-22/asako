import React from "react";
import { Card, Table, Spinner } from "react-bootstrap";
import AsakoPagination from "components/AsakoPagination";
import "../../../assets/css/projects/trainings/training-list-page.scss";
import TrainingLine from "components/trainings/TrainingLine";
import { useHistory, useRouteMatch } from "react-router-dom";

const COL_COUNT = 9;

const TrainingsListPage = ({
  trainings,
  onNewTraining,
  page,
  setPage,
  pagination,
  onEdit,
  onDelete,
  isLoading,
}) => {
  const history = useHistory();
  const { url } = useRouteMatch();

  const openDetails = (training) => {
    if (!training?.id) return;
    history.push(`${url}/${training.id}`);
  };

  return (
    <>
      <Card className="mb-4 training-list-card">
        <Card.Header>
          <div className="training-header-title">
            <strong>Liste(s) des formations</strong>
            {pagination && (
              <span className="formations-total ms-3">
                <small><strong>{pagination.total}</strong> formation(s) au total</small>
              </span>
            )}
          </div>
          <button
            onClick={onNewTraining}
            className="btn-formation"
          >
            Nouvelle formation
          </button>
        </Card.Header>
        <Card.Body>
          <ul>
            <li><strong>Nom=</strong> Nom de la formation</li>
            <li><strong>Description=</strong> A propos de la formation</li>
            <li><strong>Dur. Séa.=</strong> Durée d’une séance</li>
            <li><strong>Dur. Form.=</strong> Durée totale de la formation</li>
            <li><strong>Rentrée=</strong> Date de rentrée</li>
            <li><strong>Prix=</strong> Prix de la formation en ariary</li>
            <li><strong>Type=</strong> Lieu de la formation</li>
            <li><strong>Avantages=</strong> Bénéfices attendus</li>
          </ul>
          <Table bordered striped className="training-list__table">
            <thead>
              <tr>
                <th className="nom">Nom</th>
                <th className="description">Description</th>
                <th className="duree_seance">Dur. Séa.</th>
                <th className="duree_formation">Dur. Form.</th>
                <th className="rentre">Rentrée</th>
                <th className="prix">Prix</th>
                <th className="type">Type</th>
                <th className="avantages">Avantages</th>
                <th className="action">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={COL_COUNT} className="text-center py-4">
                    <Spinner animation="border" size="sm" className="me-2" />
                    Chargement des formations en cours...
                  </td>
                </tr>
              ) : trainings.length === 0 ? (
                <tr>
                  <td colSpan={COL_COUNT} className="text-center">
                    Aucune formation enregistrée.
                  </td>
                </tr>
              ) : (
                trainings.map((t, index) => (
                  <TrainingLine
                    key={t.id || index}
                    training={t}
                    onEdit={() => onEdit && onEdit(t)}
                    onDelete={onDelete}
                    onOpenDetails={openDetails}
                  />
                ))
              )}
            </tbody>
          </Table>
          <AsakoPagination page={page} setPage={setPage} pagination={pagination} />
        </Card.Body>
      </Card>
    </>
  );
};

export default TrainingsListPage;
