import React from "react";
import { Modal, Button, Form, Row, Col} from "react-bootstrap";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import FormText from "components/FormText.jsx";

const CashMovementModalFilter = ({
  show,
  filters,
  selectedFilters,
  filterOptions,
  handleClose,
  handleChangeFilter,
  handleChangeMultipleFilter,
  handleFilter,
  handleClearFilters
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    handleFilter(e);
    handleClose();
  };

  return (
    <Modal
      show={show}
      onHide={handleClearFilters}
      size="lg"
      centered
      className=".asako__modal"
    >
      <Modal.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
        <Modal.Title className="fw-bold fs-6 d-flex align-items-center">
          <i className="bi bi-funnel-fill mr-1"></i>
          Filtres Avancés
        </Modal.Title>
        <i
          className="bi bi-x-lg close-modal"
          onClick={handleClose}
        ></i>
      </Modal.Header>

      <Modal.Body className="py-3 px-4">
        <Form onSubmit={handleSubmit}>
          <Row className="mb-3">
            <Col md={3}>
              <FormText
                type="date"
                label="Avant le:"
                name="end_date"
                value={filters.end_date}
                handleChange={handleChangeFilter}
              />
            </Col>
            <Col md={3}>
              <FormText
                type="date"
                label="Après le:"
                name="start_date"
                value={filters.start_date}
                handleChange={handleChangeFilter}
              />
            </Col>
            <Col md={3}>
              <FormMultiSelect
                name="cash_registers"
                label="Caisse"
                options={filterOptions.cash_registers}
                handleChange={handleChangeMultipleFilter}
                placeholder="Sélectionner une caisse"
                formClass="multi-select"
                value={selectedFilters.cash_registers}
              />
            </Col>
            <Col md={3}>
              <FormMultiSelect
                name="suppliers"
                label="Fournisseur"
                options={filterOptions.suppliers}
                handleChange={handleChangeMultipleFilter}
                placeholder="Sélectionner un fournisseur"
                formClass="multi-select"
                value={selectedFilters.suppliers}
              />
            </Col>
            <Col md={3}>
              <FormMultiSelect
                name="cash_movements_types"
                label="Type de Mouvement"
                options={filterOptions.cash_movements_types}
                handleChange={handleChangeMultipleFilter}
                placeholder="Sélectionner un type"
                value={selectedFilters.cash_movements_types}
                formClass="multi-select"
              />
            </Col>
          </Row>
        </Form>
      </Modal.Body>

      <Modal.Footer className="py-2 px-3">
        <Button
          variant="asako-btn"
          onClick={handleClearFilters}
          size="sm"
          className=" asako-btn-secondary"
        >
          Effacer les filtres
        </Button>
        <Button
          variant="asako-btn-primary"
          onClick={handleSubmit}
          size="sm"
          className=" asako-btn-primary"
        >
          Appliquer les filtres
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CashMovementModalFilter;