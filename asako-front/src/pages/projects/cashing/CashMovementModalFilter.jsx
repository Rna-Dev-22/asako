import React from "react";
import { Modal, Button, Form, Row, Col, Spinner } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faSearch } from "@fortawesome/free-solid-svg-icons";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import FormText from "components/FormText.jsx";

const CashMovementModalFilter = ({
  show,
  handleClose,
  filters,
  selectedFilters,
  filterOptions,
  products,
  loadingspinner,
  handleChangeFilter,
  handleChangeMultipleFilter,
  handleDesignationChange,
  handleResetdesign,
  handleFilter
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    handleFilter(e);
    handleClose();
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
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

          <Row>
            <Col md={12}>
              <label htmlFor="designation">
                <strong>Désignation</strong>
              </label>
              <div className="input-group">
                <input
                  list="designationList"
                  id="designation"
                  name="product"
                  placeholder="Chercher une désignation..."
                  value={filters.product || ""}
                  onChange={handleDesignationChange}
                  className="form-control"
                />

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={filters.product ? handleResetdesign : undefined}
                >
                  {loadingspinner ? (
                    <Spinner animation="border" size="sm" />
                  ) : filters.product ? (
                    <FontAwesomeIcon icon={faTimes} />
                  ) : (
                    <FontAwesomeIcon icon={faSearch} />
                  )}
                </button>

                <datalist id="designationList">
                  {products.map((p, idx) => (
                    <option key={idx} value={p} />
                  ))}
                </datalist>
              </div>
            </Col>
          </Row>
        </Form>
      </Modal.Body>

      <Modal.Footer className="py-2 px-3">
        <Button
          variant="asako-btn"
          onClick={handleClose}
          size="sm"
          className=" asako-btn-secondary"
        >
          Annuler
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