import React, { useRef, useState } from "react";
import { Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import { useParams } from "react-router-dom";
import teamService from "services/teamService";
import { formatMemberForm } from "utils/FormFormatter";
import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import FormSelect from "components/FormSelect.jsx";
import { toast } from "react-toastify";
import moment from "moment";
import "moment/locale/fr";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";

const ModifyFormateurModal = ({ member, loadData, optionData }) => {
  const { projectId } = useParams();

  const [show, setShow] = useState(false);
  const [loadSubmit, setLoadSubmit] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    roles: [],
    phone: "",
    mail: "",
    facebook_username: "",
    facebook_link: "",
    profil_id: "",
  });

  const [selectedOptions, setSelectedOptions] = useState({ roles: [] });

  const [trainingOptions, setTrainingOptions] = useState([]);
  const [selectedTrainings, setSelectedTrainings] = useState([]);
  const [currentTrainingIds, setCurrentTrainingIds] = useState([]);
  const [trainingsLoading, setTrainingsLoading] = useState(false);

  const mountedRef = useRef(false);

  const showError = (field) =>
    errors[field] && errors[field].length > 0 ? errors[field][0] : null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((s) => ({ ...s, [name]: value }));
  };

  const handleShow = () => {
    setShow(true);
    mountedRef.current = true;

    setFormData({
      first_name: member?.first_name ?? "",
      last_name: member?.last_name ?? "",
      roles: Array.isArray(member?.roles) ? member.roles.map((r) => r.id) : [],
      phone: member?.contact?.phone ?? "",
      mail: member?.mail ?? "",
      facebook_username: member?.contact?.facebook_username ?? "",
      facebook_link: member?.contact?.facebook_link ?? "",
      profil_id: member?.profil_id ?? "",
    });

    setSelectedOptions({
      roles: Array.isArray(member?.roles)
        ? member.roles.map((r) => ({ value: r.id, label: r.name }))
        : [],
    });

    loadTrainingsData();
  };

  const handleClose = () => {
    mountedRef.current = false;
    setShow(false);
    setErrors({});
    setLoadSubmit(false);
  };

  const loadTrainingsData = async () => {
    if (!projectId || !member?.id) return;
    setTrainingsLoading(true);
    try {
      const optRes = await teamService.getTrainingOptions(1000, Number(projectId));
      if (!mountedRef.current) return;
      const items = Array.isArray(optRes?.data) ? optRes.data : [];
      const options = items.map((t) => ({ value: Number(t.id), label: t.nom }));
      setTrainingOptions(options);

      const curRes = await teamService.getTrainerTrainings(
        Number(projectId),
        Number(member.id)
      );
      if (!mountedRef.current) return;
      const list = Array.isArray(curRes?.data)
        ? curRes.data
        : Array.isArray(curRes)
        ? curRes
        : [];
      const selected = list.map((t) => ({
        value: Number(t.id ?? t.training_id),
        label: String(t.nom ?? t.name ?? "Formation"),
      }));
      setSelectedTrainings(selected);
      setCurrentTrainingIds(selected.map((o) => o.value));
    } catch {
      if (!mountedRef.current) return;
      setTrainingOptions([]);
      setSelectedTrainings([]);
      setCurrentTrainingIds([]);
    } finally {
      if (mountedRef.current) setTrainingsLoading(false);
    }
  };

  const handleTrainingsChange = (selected) => {
    const arr = selected || [];
    setSelectedTrainings(arr);
    setErrors((prev) => ({ ...prev, training_ids: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadSubmit(true);
    setErrors({});

    try {
      const formatted = formatMemberForm(formData);
      await teamService.updateMember(formatted, Number(member.id), Number(projectId));

      const training_ids = selectedTrainings
        .map((o) => Number(o.value))
        .filter((v) => !Number.isNaN(v));

      try {
        await teamService.syncTrainerTrainings(
          Number(projectId),
          Number(member.id),
          training_ids
        );
      } catch {
        const prev = new Set(currentTrainingIds);
        const toAttach = training_ids.filter((id) => !prev.has(id));
        if (toAttach.length > 0) {
          await Promise.all(
            toAttach.map((tid) =>
              teamService.bulkAttachTrainersToTraining(
                Number(tid),
                [Number(member.id)],
                Number(projectId)
              )
            )
          );
        }
      }

      if (loadData) loadData();
      toast.success("Formateur modifié avec succès");
      handleClose();
    } catch (error) {
      console.error("Submission error:", error?.response?.data || error?.message);
      setErrors(
        error?.response?.data?.errors || {
          general: error?.message || "Une erreur est survenue.",
        }
      );
      toast.error("Erreur lors de la modification du formateur");
      setLoadSubmit(false);
    }
  };

  return (
    <>
      <button className="asako-btn-icon asako-btn-primary" onClick={handleShow}>
        <i className="bi bi-pencil-fill"></i>
      </button>

      <Modal
        show={show}
        centered
        dialogClassName="asako__modal new-member__modal"
        size="xl"
        onHide={handleClose}
      >
        <Modal.Header className="header">
          <Modal.Title>
            <h4>Modifier un formateur</h4>
          </Modal.Title>
          <i className="bi bi-x-lg" onClick={handleClose}></i>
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
                  value={formData.first_name}
                  handleChange={handleInputChange}
                  error={showError("first_name")}
                  autoFocus
                />
              </Col>

              <Col md={6} className="mb-3">
                <FormText
                  name="last_name"
                  label="Nom"
                  classIcon="bi bi-person-fill"
                  placeholder="Nom"
                  value={formData.last_name}
                  handleChange={handleInputChange}
                  error={showError("last_name")}
                />
              </Col>

              <Col md={10} className="mb-3">
                <FormMultiSelect
                  name="roles"
                  label="Poste"
                  classIcon="bi bi-person-badge"
                  placeholder="Poste"
                  value={selectedOptions.roles}
                  options={optionData.roles}
                  error={showError("roles")}
                  isDisabled
                />
              </Col>

              <Col md={2} className="mb-3">
                <FormSelect
                  name="profil_id"
                  label="Profil"
                  classIcon="bi bi-person-badge"
                  placeholder="Profil"
                  error={showError("profil_id")}
                  options={optionData.profils}
                  value={formData.profil_id}
                  disabled
                />
              </Col>

              <Col md={12} className="mb-3">
                <FormMultiSelect
                  name="training_ids"
                  label="Formations (multi-sélection)"
                  classIcon="bi bi-collection"
                  placeholder={
                    trainingsLoading
                      ? "Chargement des formations…"
                      : "Sélectionner une ou plusieurs formations"
                  }
                  value={selectedTrainings}
                  options={trainingOptions}
                  handleChange={handleTrainingsChange}
                  onChange={handleTrainingsChange}
                  isDisabled={trainingsLoading}
                  error={showError("training_ids")}
                />
                {trainingsLoading && <Spinner size="sm" className="ms-2" />}
              </Col>

              <Col md={6} className="mb-3">
                <FormText
                  name="phone"
                  label="Téléphone"
                  classIcon="bi bi-phone-fill"
                  placeholder="03X XX XXX XX"
                  value={formatPhoneNumberMGA(formData.phone)}
                  handleChange={handleInputChange}
                  error={showError("contact.phone")}
                />
              </Col>

              <Col md={6} className="mb-3">
                <FormText
                  name="mail"
                  label="Adresse électronique"
                  classIcon="bi bi-envelope-fill"
                  placeholder="Adresse électronique"
                  value={formData.mail}
                  handleChange={handleInputChange}
                  error={showError("contact.mail")}
                />
              </Col>

              <Col md={6} className="mb-3">
                <FormText
                  name="facebook_username"
                  label="Nom d'utilisateur Facebook"
                  classIcon="bi bi-facebook"
                  placeholder="Nom d'utilisateur Facebook"
                  value={formData.facebook_username}
                  handleChange={handleInputChange}
                  error={showError("contact.facebook_username")}
                />
              </Col>

              <Col md={6} className="mb-3">
                <FormText
                  name="facebook_link"
                  label="Lien du compte Facebook"
                  classIcon="bi bi-hash"
                  placeholder="Lien du compte Facebook"
                  value={formData.facebook_link}
                  handleChange={handleInputChange}
                  error={showError("contact.facebook_link")}
                />
              </Col>
            </Row>

            <button className="asako-btn asako-btn-primary w-50" disabled={loadSubmit}>
              Enregistrer {loadSubmit && <Spinner size="sm" />}
            </button>
            {errors.general && <p style={{ color: "red" }}>{errors.general}</p>}
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ModifyFormateurModal;
