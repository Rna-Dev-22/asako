import React, { useState, useEffect } from "react";
import { Modal, Form, Row, Col, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import FormRequired from "components/FormRequired";

const defaultForm = {
  last_name: '',
  first_name: '',
  phone: '',
  email: '',
  birth_date: '',
  remark: '',
  facebook_name: '',
  facebook_link: '',
};

const ModifyStudentModal = ({
  show,
  setShow,
  student,
  loadData,
  onSuccess,
  onError,
  projectId
}) => {
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (show && student) {
      setForm({
        last_name: student.last_name || "",
        first_name: student.first_name || "",
        phone: student.phone || "",
        email: student.email || "",
        birth_date: student.birth_date || "",
        remark: student.remark || "",
        facebook_name: student.facebook_name || "",
        facebook_link: student.facebook_link || "",
      });
      setErrors({});
    }
  }, [show, student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    let validationErrors = {};
    if (!form.last_name.trim()) validationErrors.last_name = "Veuillez remplir ce champ";
    if (!form.first_name.trim()) validationErrors.first_name = "Veuillez remplir ce champ";
    if (!form.phone.trim()) validationErrors.phone = "Veuillez remplir ce champ";
    if (!form.email.trim()) validationErrors.email = "Veuillez remplir ce champ";
    if (!form.birth_date) validationErrors.birth_date = "Veuillez remplir ce champ";
    if (!form.remark.trim()) validationErrors.remark = "Veuillez remplir ce champ";

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setLoading(false);
      return;
    }

    try {
      await teamService.updateStudent(projectId, student.id, form);
      setShow(false);
      if (typeof onSuccess === "function") onSuccess();
      if (typeof loadData === "function") loadData();
    } catch {
      setErrors({ general: "Erreur lors de la modification." });
      if (typeof onError === "function") onError();
    } finally {
      setLoading(false);
    }
  };

  const showError = (field) => errors[field];

  return (
    <Modal show={show} onHide={() => setShow(false)} centered dialogClassName="asako__modal new-member__modal" size="xl">
      <Modal.Header className="header">
        <Modal.Title>
          <h4>Modifier l’apprenant</h4>
        </Modal.Title>
        <i className="bi bi-x-lg asako-btn-close" onClick={() => setShow(false)}></i>
      </Modal.Header>
      <Modal.Body className="form">
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6} className="mb-3">
              <Form.Label>Nom <FormRequired /></Form.Label>
              <Form.Control
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
                isInvalid={!!showError("last_name")}
                placeholder="Nom"
              />
              {showError("last_name") && (
                <div className="invalid-feedback d-block">{showError("last_name")}</div>
              )}
            </Col>
            <Col md={6} className="mb-3">
              <Form.Label>Prénom <FormRequired /></Form.Label>
              <Form.Control
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
                isInvalid={!!showError("first_name")}
                placeholder="Prénom"
              />
              {showError("first_name") && (
                <div className="invalid-feedback d-block">{showError("first_name")}</div>
              )}
            </Col>
            <Col md={6} className="mb-3">
              <Form.Label>Téléphone <FormRequired /></Form.Label>
              <Form.Control
                name="phone"
                value={form.phone}
                onChange={handleChange}
                isInvalid={!!showError("phone")}
                placeholder="Numéro de téléphone"
              />
              {showError("phone") && (
                <div className="invalid-feedback d-block">{showError("phone")}</div>
              )}
            </Col>
            <Col md={6} className="mb-3">
              <Form.Label>Email <FormRequired /></Form.Label>
              <Form.Control
                name="email"
                value={form.email}
                onChange={handleChange}
                isInvalid={!!showError("email")}
                placeholder="Adresse e-mail"
                type="email"
              />
              {showError("email") && (
                <div className="invalid-feedback d-block">{showError("email")}</div>
              )}
            </Col>
            <Col md={6} className="mb-3">
              <Form.Label>Date de naissance <FormRequired /></Form.Label>
              <Form.Control
                name="birth_date"
                value={form.birth_date}
                onChange={handleChange}
                isInvalid={!!showError("birth_date")}
                placeholder="AAAA-MM-JJ"
                type="date"
              />
              {showError("birth_date") && (
                <div className="invalid-feedback d-block">{showError("birth_date")}</div>
              )}
            </Col>
            <Col md={6} className="mb-3">
              <Form.Label>Remarque <FormRequired /></Form.Label>
              <Form.Control
                name="remark"
                value={form.remark}
                onChange={handleChange}
                isInvalid={!!showError("remark")}
                placeholder="Remarque éventuelle"
              />
              {showError("remark") && (
                <div className="invalid-feedback d-block">{showError("remark")}</div>
              )}
            </Col>
            <Col md={6} className="mb-3">
              <Form.Label>Nom Facebook</Form.Label>
              <Form.Control
                name="facebook_name"
                value={form.facebook_name}
                onChange={handleChange}
                placeholder="Nom Facebook"
              />
            </Col>
            <Col md={6} className="mb-3">
              <Form.Label>Lien Facebook</Form.Label>
              <Form.Control
                name="facebook_link"
                value={form.facebook_link}
                onChange={handleChange}
                placeholder="Lien Facebook"
              />
            </Col>
          </Row>
          {errors.general && (
            <p className="danger-color">{errors.general}</p>
          )}
          <div className="d-flex justify-content-center">
            <button
              className="asako-btn asako-btn-primary btn-wide"
              disabled={loading}
            >
              Enregistrer {loading && <Spinner size="sm" />}
            </button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default ModifyStudentModal;
