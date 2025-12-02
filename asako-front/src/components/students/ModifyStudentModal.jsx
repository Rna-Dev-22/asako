import React, { useState, useEffect } from "react";
import { Modal, Form, Row, Col, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import promotionService from "services/promotionService";
import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect";
import Select from "react-select";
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
  promotion_ids: [] 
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

  const [promotionOptions, setPromotionOptions] = useState([]);
  const [selectedPromotions, setSelectedPromotions] = useState([]);
  const [loadingPromotions, setLoadingPromotions] = useState(false);
  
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
          promotion_ids: [] 
        });

        setSelectedTrainings(trainings.map(t => ({ value: t.id, label: t.nom })));
        if (trainings.length > 0) {
          setLoadingPromotions(true);
          const options = [];
          for (const t of trainings) {
            const promos = await promotionService.getPromotionsByTraining(t.id, projectId);
            promos.forEach(p => {
              options.push({ value: p.id, label: `${t.nom} - ${p.nom}` });
            });
          }
          options.sort((a, b) => a.label.localeCompare(b.label));
          setPromotionOptions(options);
          setSelectedPromotions([]);
          setLoadingPromotions(false);
        }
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
          setPromotionOptions([]);
          setSelectedPromotions([]);
        }
    };

    bootstrap();
  }, [show, student, projectId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleTrainingsChange = async (selected) => {
    setSelectedTrainings(selected || []);
    const ids = (selected || []).map(o => o.value);
    setForm(prev => ({ ...prev, training_ids: ids }));

    if (ids.length > 0) {
      setLoadingPromotions(true);
      try {
        const options = [];
        for (const tId of ids) {
          const training = trainingOptions.find(t => t.value === tId);
          const promos = await promotionService.getPromotionsByTraining(tId, projectId);
          promos.forEach(p => {
            options.push({ value: p.id, label: `${training?.label || "Formation"} - ${p.nom}` });
          });
        }
        options.sort((a, b) => a.label.localeCompare(b.label));
        setPromotionOptions(options);
        setSelectedPromotions([]);
        setForm(f => ({ ...f, promotion_ids: [] }));
      } catch {
          setPromotionOptions([]);
      }
      setLoadingPromotions(false);
    } else {
        setPromotionOptions([]);
        setSelectedPromotions([]);
        setForm(f => ({ ...f, promotion_ids: [] }));
    }
  };

  const handlePromotionChange = (selected) => {
    setSelectedPromotions(selected || []);
    setForm(f => ({ ...f, promotion_ids: (selected || []).map(p => p.value) }));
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
      const updatedStudent = await teamService.updateStudent(projectId, student.id, form);

      if (form.promotion_ids && form.promotion_ids.length > 0) {
        for (const pId of form.promotion_ids) {
          await promotionService.addStudentToPromotion(pId, updatedStudent.id, projectId);
        }
      }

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
            <Col md={12} className="mb-3">
              <Form.Group>
                <Form.Label>
                  <i className="bi bi-people-fill"></i> Promotions
                </Form.Label>
                {loadingPromotions ? (
                  <div className="d-flex align-items-center gap-2">
                    <Spinner size="sm" /> Chargement des promotions...
                  </div>
                ) : (
                  <Select
                    isMulti
                    name="promotion_ids"
                    placeholder="Sélectionner les promotions"
                    options={promotionOptions}
                    value={selectedPromotions}
                    onChange={handlePromotionChange}
                    className={`${!!errors.promotion_ids ? 'basic-multi-select form-has-error' : 'basic-multi-select'}`}
                    classNamePrefix="select"
                  />
                )}
                {errors.promotion_ids && <p className="danger-color">{errors.promotion_ids}</p>}
              </Form.Group>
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
