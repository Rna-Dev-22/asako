import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect";
import React, { useState, useEffect } from "react";
import { Modal, Form, Row, Col, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import promotionService from "services/promotionService";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";
import Select from "react-select";
import { toast } from "react-toastify";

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

const CreateStudentModal = ({ show, setShow, onSave,onDone, projectId }) => {
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [trainingOptions, setTrainingOptions] = useState([]);
  const [selectedTrainings, setSelectedTrainings] = useState([]);

  const [promotionOptions, setPromotionOptions] = useState([]);
  const [selectedPromotion, setSelectedPromotion] = useState(null);
  const [loadingPromotions, setLoadingPromotions] = useState(false);

  useEffect(() => {
    if (show) {
      setForm(defaultForm);
      setErrors({});
      (async () => {
        try {
          const res = await teamService.getTrainingOptions(1000, projectId);
          const items = Array.isArray(res?.data) ? res.data : [];
          setTrainingOptions(items.map(t => ({ value: t.id, label: t.nom })));
        } catch {
          setTrainingOptions([]);
        }
      })();
      setSelectedTrainings([]);
    }
  }, [show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(errors => ({ ...errors, [name]: undefined }));
  };

  const handleTrainingsChange = async (selected) => {
    setSelectedTrainings(selected || []);
    const ids = (selected || []).map(o => o.value);
    setForm(f => ({ ...f, training_ids: ids }));
    await loadPromotions(ids);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const validationErrors = {};
    if (!form.last_name.trim()) validationErrors.last_name = "Veuillez remplir ce champ";
    if (!form.first_name.trim()) validationErrors.first_name = "Veuillez remplir ce champ";
    if (!form.birth_date) validationErrors.birth_date = "Veuillez remplir ce champ";

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setLoading(false);
      return;
    }

    try {
      const newStudent = await onSave({
        ...form,
        project_id: projectId,
        promotion_id: form.promotion_id || null
      });

      if (form.promotion_id && newStudent?.id) {
        await promotionService.addStudentToPromotion(
          form.promotion_id,
          newStudent.id,
          projectId
        );
      }
      toast.success("Apprenant ajouté !");
      if (onDone) onDone();
      setForm(defaultForm);
      setShow(false);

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

  const showError = (field) => errors[field] && errors[field][0];

  const loadPromotions = async (trainingIds) => {
    if (!trainingIds.length) {
      setPromotionOptions([]);
      setSelectedPromotion(null);
      setForm(f => ({ ...f, promotion_id: null }));
      return;
    }

    setSelectedPromotion(null);
    setForm(f => ({ ...f, promotion_id: null }));

    setLoadingPromotions(true);

    try {
      let allPromotions = [];

      for (const tId of trainingIds) {
        const promos = await promotionService.getPromotionsByTraining(tId, projectId);

        allPromotions.push(
          ...promos.map(p => ({
            value: p.id,
            label: p.nom,
            created_at: p.created_at
          }))
        );
      }

      allPromotions.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      setPromotionOptions(allPromotions);
    } catch (e) {
      setPromotionOptions([]);
    }

    setLoadingPromotions(false);
  };

  return (
    <Modal show={show} onHide={() => setShow(false)} centered dialogClassName="asako__modal new-member__modal" size="xl">
      <Modal.Header className="header">
        <Modal.Title>
          <h4>Ajouter un apprenant</h4>
        </Modal.Title>
        <i className="bi bi-x-lg asako-btn-close" onClick={() => setShow(false)}></i>
      </Modal.Header>
      <Modal.Body className="form">
        <Form onSubmit={handleSubmit}>
          <Row>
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
              <Form.Group>
                <Form.Label>
                  <i className="bi bi-people-fill"></i> 
                  <span>Promotion</span>
                </Form.Label>

                {loadingPromotions ? (
                  <div className="d-flex align-items-center gap-2">
                    <Spinner size="sm" /> Chargement des promotions...
                  </div>
                ) : (
                  <Select
                    name="promotion_id"
                    placeholder="Sélectionner une promotion"
                    options={promotionOptions}
                    value={selectedPromotion}
                    onChange={(selectedOption) => {
                      setSelectedPromotion(selectedOption);
                      setForm(f => ({ ...f, promotion_id: selectedOption?.value || null }));
                    }}
                    className={`${!!errors.promotion_id ? 'basic-multi-select form-has-error' : 'basic-multi-select'}`}
                    classNamePrefix="select"                   
                  />
                )}
                {errors.promotion_id && (
                  <p className="danger-color">{errors.promotion_id}</p>
                )}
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
              className="asako-btn asako-btn-primary btn-wide btn-save-student"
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

export default CreateStudentModal;
