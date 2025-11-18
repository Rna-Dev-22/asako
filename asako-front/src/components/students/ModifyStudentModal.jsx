import React, { useState, useEffect } from "react";
import { Modal, Form, Row, Col, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";

const defaultForm = {
  last_name: '',
  first_name: '',
  phone: '',
  email: '',
  birth_date: '',
  remark: '',
  facebook_name: '',
  facebook_link: '',
  training_ids: [],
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

  const [trainingOptions, setTrainingOptions] = useState([]);
  const [selectedTrainings, setSelectedTrainings] = useState([]);

  useEffect(() => {
    const bootstrap = async () => {
      if (!show || !student) return;

      setErrors({});
      try {
        const res = await teamService.getTrainingOptions(1000, projectId);
        const items = Array.isArray(res?.data) ? res.data : [];
        setTrainingOptions(items.map(t => ({ value: t.id, label: t.nom })));
      } catch {
        setTrainingOptions([]);
      }

      try {
        const detail = await teamService.getStudentById(projectId, student.id);
        const s = detail || student;
        const trainings = Array.isArray(s?.trainings) ? s.trainings : [];

        setForm({
          last_name: s.last_name || "",
          first_name: s.first_name || "",
          phone: s.phone || "",
          email: s.email || "",
          birth_date: s.birth_date || "",
          remark: s.remark || "",
          facebook_name: s.facebook_name || "",
          facebook_link: s.facebook_link || "",
          training_ids: trainings.map(t => t.id),
        });

        setSelectedTrainings(trainings.map(t => ({ value: t.id, label: t.nom })));
      } catch {
        setForm({
          last_name: student.last_name || "",
          first_name: student.first_name || "",
          phone: student.phone || "",
          email: student.email || "",
          birth_date: student.birth_date || "",
          remark: student.remark || "",
          facebook_name: student.facebook_name || "",
          facebook_link: student.facebook_link || "",
          training_ids: [],
        });
        setSelectedTrainings([]);
      }
    };

    bootstrap();
  }, [show, student, projectId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleTrainingsChange = (selected) => {
    setSelectedTrainings(selected || []);
    const ids = (selected || []).map(o => o.value);
    setForm(prev => ({ ...prev, training_ids: ids }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({})

    let validationErrors = {};
    if (!form.last_name.trim()) validationErrors.last_name = "Veuillez remplir ce champ";
    if (!form.first_name.trim()) validationErrors.first_name = "Veuillez remplir ce champ";
    if (!form.birth_date) validationErrors.birth_date = "Veuillez remplir ce champ";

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

    } catch (error) {
        if (error.response && error.response.status ===422){
          setErrors(f => ({ 
                ...f,
                email: ["Cette adresse e-mail est déjà utilisée par un autre apprenant."] 
            }));

        } else{
          setErrors({ general: "Erreur lors de l’ajout de l’apprenant." });
        }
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
              <FormText
                name="last_name"
                label="Nom"
                classIcon="bi bi-person-fill"
                placeholder="Nom"
                value={form.last_name}
                handleChange={handleChange}
                error={showError("last_name")}
                required
              />
            </Col>
            <Col md={6} className="mb-3">
              <FormText
                name="first_name"
                label="Prénom"
                classIcon="bi bi-person-fill"
                placeholder="Prénom"
                value={form.first_name}
                handleChange={handleChange}
                error={showError("first_name")}
                required
              />
            </Col>
            <Col md={12} className="mb-3">
              <FormMultiSelect
                name="training_ids"
                label="Formations (multi-sélection)"
                classIcon="bi bi-collection"
                placeholder="Sélectionner une ou plusieurs formations"
                value={selectedTrainings}
                options={trainingOptions}
                handleChange={handleTrainingsChange}
                error={showError("training_ids")}
              />
            </Col>
            <Col md={6} className="mb-3">
              <FormText
                name="phone"
                label="Téléphone"
                classIcon="bi bi-phone-fill"
                placeholder="03X XX XXX XX"
                value={formatPhoneNumberMGA(form.phone)}
                handleChange={handleChange}
                error={showError("phone")}
              />
            </Col>
            <Col md={6} className="mb-3">
              <FormText
                name="email"
                label="Email"
                classIcon="bi bi-envelope-fill"
                placeholder="Adresse e-mail valide"
                value={form.email}
                handleChange={handleChange}
                error={showError("email")}
                type="email"
              />
            </Col>
            <Col md={6} className="mb-3">
              <FormText
                name="birth_date"
                label="Date de naissance"
                classIcon="bi bi-calendar-event"
                placeholder="AAAA-MM-JJ"
                value={form.birth_date}
                handleChange={handleChange}
                error={showError("birth_date")}
                type="date"
                required
              />
            </Col>
            <Col md={6} className="mb-3">
              <FormText
                name="remark"
                label="Remarque"
                classIcon="bi bi-card-text"
                placeholder="Remarque éventuelle"
                value={form.remark}
                handleChange={handleChange}
                error={showError("remark")}
              />
            </Col>
            <Col md={6} className="mb-3">
              <FormText
                name="facebook_name"
                label="Nom Facebook"
                classIcon="bi bi-facebook"
                placeholder="Nom Facebook"
                value={form.facebook_name}
                handleChange={handleChange}
                error={showError("facebook_name")}
              />
            </Col>
            <Col md={6} className="mb-3">
              <FormText
                name="facebook_link"
                label="Lien Facebook"
                classIcon="bi bi-link-45deg"
                placeholder="Lien Facebook"
                value={form.facebook_link}
                handleChange={handleChange}
                error={showError("facebook_link")}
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
