import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import React, { useEffect, useMemo, useState, useRef } from "react";
import { Col, Form, Modal, Row, Spinner, FormCheck } from "react-bootstrap";
import teamService from "services/teamService";
import { useParams } from "react-router-dom";
import FormSelect from "components/FormSelect.jsx";
import FormToggle from "components/FormToggle.jsx";
import projectService from "services/projectService";
import notifyService from "services/notifyService";
import salaireFixeApi from "services/salaireFixeService";

// Ajoutez cette fonction en haut du fichier, avant la déclaration du composant
const formatDateToISO = (dateString) => {
  if (!dateString) return "";
  // Isole la partie date (YYYY-MM-DD) de la chaîne, ignorant l'heure
  return dateString.split(" ")[0];
};

const ModifyMemberModal = ({
  member,
  loadData,
  optionData,
  salaire,
  remunerationTypeId,
  updateMembersList,
}) => {
  const { projectId } = useParams();
  const isMounted = useRef(false);

  // State UI
  const [show, setShow] = useState(false);
  const [loadSubmit, setLoadSubmit] = useState(false);
  const [errors, setErrors] = useState({});

  const [remType, setRemType] = useState(Number(remunerationTypeId) || null);
  const isFixe = remType === 1;

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    roles: [],
    phone: "",
    mail: "",
    facebook_link: "",
    facebook_username: "",
    profil_id: "",
    salaire: "",
    status: member?.status ?? 1,
    start_date: formatDateToISO(member?.start_date),
    send_email: false,
  });

  const [selectedOptions, setSelectedOptions] = useState({ roles: [] });


  useEffect(() => {
    setRemType(Number(remunerationTypeId) || null);
  }, [remunerationTypeId]);

  useEffect(() => {
    if (!show) return;
    isMounted.current = true;

    projectService
      .getProjectById(projectId)
      .then((res) => {
        if (!isMounted.current) return;
        const p = res?.data ?? res;
        setRemType(Number(p?.remuneration_type_id) || null);
      })
      .catch(() => { });

    return () => {
      isMounted.current = false;
    };
  }, [show, projectId]);

  const handleShow = () => {
    setShow(true);
    setErrors({});
    setFormData({
      first_name: member?.first_name ?? "",
      last_name: member?.last_name ?? "",
      roles: member?.roles ? member.roles.map((r) => r.id) : [],
      phone: member?.contact?.phone ?? "",
      mail: member?.mail ?? "",
      facebook_username: member?.contact?.facebook_username ?? "",
      facebook_link: member?.contact?.facebook_link ?? "",
      profil_id: member?.profil_id ?? "",
      salaire: isFixe ? (salaire ?? member?.salaire ?? "") : "",
      status: member?.status ?? "actif",
      start_date: formatDateToISO(member?.start_date),
      send_email: false,
    });
    setSelectedOptions({
      roles: (member?.roles ?? []).map((role) => ({
        value: role.id,
        label: role.name,
      })),
    });
  };

  const handleClose = () => setShow(false);

  useEffect(() => {
    if (!show) return;
    if (isFixe) {
      if (formData.salaire === "" || formData.salaire == null) {
        setFormData((prev) => ({
          ...prev,
          salaire: salaire ?? member?.salaire ?? "",
        }));
      }
    } else if (formData.salaire !== "") {
      setFormData((prev) => ({ ...prev, salaire: "" }));
    }
  }, [isFixe, show, salaire, member, formData.salaire]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : name === "status" ? Number(value) : value,
    }));
  };

  const handleRolesChange = (selected) => {
    const temp = selected ? selected.map((i) => i.value) : [];
    setFormData((prev) => ({ ...prev, roles: temp }));
    setSelectedOptions((prev) => ({ ...prev, roles: selected }));
  };

  const showError = (field) =>
    errors[field] && errors[field].length > 0 ? errors[field][0] : null;

  const toNumberOrNull = (v) =>
    v === "" || v === null || typeof v === "undefined"
      ? null
      : Number(String(v).replace(",", "."));

  const isMemberModified = useMemo(() => {
    if (!member) return false;
    return (
      formData.first_name !== (member?.first_name ?? "") ||
      formData.last_name !== (member?.last_name ?? "") ||
      formData.mail !== (member?.mail ?? "") ||
      formData.phone !== (member?.contact?.phone ?? "") ||
      formData.facebook_username !== (member?.contact?.facebook_username ?? "") ||
      formData.facebook_link !== (member?.contact?.facebook_link ?? "") ||
      JSON.stringify(formData.roles) !==
      JSON.stringify((member?.roles ?? []).map((r) => r.id)) ||
      String(formData.profil_id ?? "") !== String(member?.profil_id ?? "") ||
      formData.status !== (member?.status ?? 1) ||
      formData.start_date !== formatDateToISO(member?.start_date)
    );
  }, [formData, member]);

  const salaireChanged = useMemo(() => {
    if (!isFixe) return false;
    const prevSalaire = salaire ?? member?.salaire ?? null;
    const nextSalaire = toNumberOrNull(formData.salaire);
    return (
      (prevSalaire === null && nextSalaire !== null) ||
      (prevSalaire !== null && nextSalaire === null) ||
      (prevSalaire !== null &&
        nextSalaire !== null &&
        Number(prevSalaire) !== Number(nextSalaire))
    );
  }, [formData.salaire, salaire, member, isFixe]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadSubmit(true);
    setErrors({});

    try {
      if (isMemberModified) {
        await teamService.updateMember(
          {
            first_name: formData.first_name?.trim(),
            last_name: formData.last_name?.trim(),
            mail: formData.mail || null,
            contact: {
              phone: formData.phone || null,
              facebook_username: formData.facebook_username || null,
              facebook_link: formData.facebook_link || null,
            },
            roles: formData.roles || [],
            profil_id: formData.profil_id || null,
            status: formData.status,
            start_date: formData.start_date,
            send_email: formData.send_email,
          },
          member.id,
          projectId
        );

        if (!isMounted.current) return;

        notifyService.success(
          <div>
            <strong>{formData.first_name} {formData.last_name}</strong> a été modifié(e) avec succès.
          </div>
        );

        if (typeof updateMembersList === "function") {
          updateMembersList((prev) =>
            prev.map((m) =>
              m.id === member.id ? { ...m, ...formData } : m
            )
          );
        }
      }
      console.log("Status envoyé :", formData.status);


      if (salaireChanged) {
        const nextSalaire = toNumberOrNull(formData.salaire);
        const clean = nextSalaire == null ? 0 : Math.max(0, Number(nextSalaire));
        await salaireFixeApi.update(Number(projectId), Number(member.id), { salaire: clean });

        if (!isMounted.current) return;

        notifyService.success(
          <div>
            Salaire mis à jour pour <strong>{formData.first_name} {formData.last_name}</strong>.
          </div>
        );
      }

      if (isMounted.current) {
        handleClose();
        if (typeof loadData === "function") loadData();
      }
    } catch (error) {
      if (!isMounted.current) return;
      setErrors(error?.response?.data?.errors || {});
      notifyService.error(
        <div>
          <strong>Erreur lors de la modification.</strong>
          <br />
          Veuillez vérifier les champs.
        </div>
      );
    } finally {
      if (isMounted.current) setLoadSubmit(false);
    }
  };

  return (
    <>
      <button
        className="asako-btn-icon asako-btn-primary"
        onClick={handleShow}
      >
        <i className="bi bi-pencil-fill"></i>
      </button>

      <Modal
        show={show}
        onHide={handleClose}
        centered
        dialogClassName="asako__modal new-member__modal"
        size="xl"
      >
        <Modal.Header className="header">
          <Modal.Title>
            <h4>Modifier un membre</h4>
          </Modal.Title>
          <i className="bi bi-x-lg" onClick={handleClose}></i>
        </Modal.Header>

        <Modal.Body className="form">
          <Form id="modify-member-form" onSubmit={handleSubmit}>
            {/* Prénom / Nom */}
            <Row className="gy-4">
              <Col md={6}>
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
              <Col md={6}>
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
            </Row>

            {/* Poste / Profil / Salaire */}
            <Row className="gy-4">
              <Col md={6}>
                <FormMultiSelect
                  name="roles"
                  label="Poste"
                  classIcon="bi bi-person-badge"
                  placeholder="Poste"
                  value={selectedOptions.roles}
                  options={optionData.roles}
                  handleChange={handleRolesChange}
                  error={showError("roles")}
                />
              </Col>
              <Col md={3}>
                <FormSelect
                  name="profil_id"
                  label="Profil"
                  classIcon="bi bi-person-badge"
                  placeholder="Profil"
                  error={showError("profil_id")}
                  options={optionData.profils}
                  handleChange={handleInputChange}
                  value={formData.profil_id}
                />
              </Col>
              {isFixe && (
                <Col md={3}>
                  <FormText
                    name="salaire"
                    label="Salaire"
                    classIcon="bi bi-currency-dollar"
                    placeholder="Salaire"
                    value={formData.salaire ?? ""}
                    handleChange={handleInputChange}
                    error={showError("salaire")}
                    inputProps={{ type: "number", min: 0, step: "0.01" }}
                  />
                </Col>
              )}
            </Row>

            {/* Téléphone / Email */}
            <Row className="gy-4">
              <Col md={6}>
                <FormText
                  name="phone"
                  label="Téléphone"
                  classIcon="bi bi-phone-fill"
                  placeholder="Téléphone"
                  value={formData.phone}
                  handleChange={handleInputChange}
                  error={showError("contact.phone")}
                />
              </Col>
              <Col md={3}>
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
              <Col md={3}>
                <FormText
                  name="start_date"
                  type="date"
                  label="Date de début"
                  classIcon="bi bi-calendar-event"
                  value={formData.start_date || ""}
                  handleChange={handleInputChange}
                  error={showError("start_date")}
                />
              </Col>
            </Row>

            {/* Facebook */}
            <Row className="gy-4">
              <Col md={6}>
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
              <Col md={6}>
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
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Date de début</Form.Label>
                  <Form.Control
                    type="date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>

            </Row>

            {/* Statut / Email */}
            <Row className="gy-4 mt-2">
              <Col md={6}>
                <FormToggle
                  name="status"
                  handleChange={handleInputChange}
                  value={formData.status}
                />
                <FormCheck
                  type="checkbox"
                  name="send_email"
                  label="Informer l’utilisateur par email que son compte a été modifié"
                  checked={formData.send_email}
                  onChange={handleInputChange}
                />
              </Col>
              <Col md={6} className="d-flex align-items-center">
              </Col>
            </Row>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <div className="w-100 d-flex flex-nowrap justify-content-center align-items-center">
            <button
              type="submit"
              form="modify-member-form"
              className="btn btn-primary d-flex justify-content-center align-items-center w-50"
              disabled={loadSubmit}
            >
              Enregistrer
              {loadSubmit && <Spinner size="sm" className="ms-2" />}
            </button>
          </div>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ModifyMemberModal;
