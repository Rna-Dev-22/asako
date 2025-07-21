import React from "react";
import { Card, Table, Spinner } from "react-bootstrap";
import AsakoPagination from "components/AsakoPagination";
import "../../../assets/css/projects/trainings/training-list-page.scss";
import TrainingLine from "components/trainings/TrainingLine";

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

  return (
    <>
      <Card className="mb-4 training-list-card">
        <Card.Header>
          <h4>Liste des formations</h4>
          <button
            onClick={onNewTraining}
            className="btn-formation"
            style={{ minWidth: 160 }}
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
            <li><strong>(AR) Prix=</strong> Prix de la formation en ariary</li>
            <li><strong>Type=</strong> Lieu de la formation</li>
            <li><strong>Avantages=</strong> Bénéfices attendus</li>
          </ul>
          {pagination && (
            <div className="mb-2">
              <small>
                Page {pagination.current_page} / {pagination.last_page} — {pagination.total} formations au total
              </small>
            </div>
          )}
          <Table bordered striped className="training-list__table">
            <thead>
              <tr>
                <th className="nom">Nom</th>
                <th className="description">Description</th>
                <th className="duree_seance">Dur. Séa.</th>
                <th className="duree_formation">Dur. Form.</th>
                <th className="rentre">Rentrée</th>
                <th className="prix">(Ar) Prix</th>
                <th className="type">Type</th>
                <th className="avantages">Avantages</th>
                <th className="created_at">Créée le</th>
                <th className="action">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="text-center py-4">
                    <Spinner animation="border" size="sm" className="me-2" />
                    Chargement des formations en cours...
                  </td>
                </tr>
              ) : trainings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center">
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
