import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import React, { useEffect, useState } from "react";
import { Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import { useParams} from "react-router-dom";
import FormSelect from "components/FormSelect.jsx";
import projectService from "services/projectService";
import notifyService from "services/notifyService";

const ModifyMemberModal = ({ member, loadData, optionData, salaire, remunerationTypeId }) => {
    const { projectId } = useParams();

    // State pour montrer ou non le modal
    const [show, setShow] = useState(false);
    const [loadSubmit, setLoadSubmit] = useState(false);

    // 1 = FIXE
    const [remType, setRemType] = useState(Number(remunerationTypeId) || null);

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        roles: [],
        phone: "",
        mail: "",
        facebook_link: "",
        facebook_username: "",
        profil_id: "",
        salaire: ""
    });

  const [selectedOptions, setSelectedOptions] = useState({ roles: [] });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setRemType(Number(remunerationTypeId) || null);
  }, [remunerationTypeId]);

  useEffect(() => {
    if (!show) return;
    let alive = true;
    projectService
      .getProjectById(projectId)
      .then((res) => {
        const p = res?.data ?? res;
        if (!alive) return;
        setRemType(Number(p?.remuneration_type_id) || null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [show, projectId]);

  useEffect(() => {
    if (!show) return;
    if (remType === 1) {
      if (formData.salaire === "" || formData.salaire == null) {
        setFormData((prev) => ({ ...prev, salaire: salaire ?? "" }));
      }
    } else {
      if (formData.salaire !== "") {
        setFormData((prev) => ({ ...prev, salaire: "" }));
      }
    }
  }, [remType, show, salaire]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRolesChange = (selected) => {
    const temp = selected ? selected.map((i) => i.value) : [];
    setFormData((prev) => ({ ...prev, roles: temp }));
    setSelectedOptions((prev) => ({ ...prev, roles: selected }));
  };

    const handleShow = () => {
        setShow(true);
        setFormData({
        first_name: member.first_name,
        last_name: member.last_name,
        roles: member.roles ? member.roles.map((r) => r.id) : [],
        phone: member.contact?.phone ,
        mail: member.mail,
        facebook_username: member.contact?.facebook_username,
        facebook_link: member.contact?.facebook_link,
        profil_id: member.profil_id,
        salaire: ""
        });
        setSelectedOptions({
        roles: member.roles
            ? member.roles.map((role) => ({ value: role.id, label: role.name }))
            : []
        });
    };

    const handleClose = () => setShow(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoadSubmit(true);
    setErrors({});

    const dataToSend = {
      ...formData,
      contact: {
        phone: formData.phone,
        facebook_username: formData.facebook_username,
        facebook_link: formData.facebook_link
      }
    };

    const isMemberModified =
      formData.first_name !== member.first_name ||
      formData.last_name !== member.last_name ||
      formData.mail !== member.mail ||
      formData.phone !== member.contact?.phone ||
      formData.facebook_username !== member.contact?.facebook_username ||
      formData.facebook_link !== member.contact?.facebook_link ||
      JSON.stringify(formData.roles) !== JSON.stringify(member.roles.map((r) => r.id)) ||
      String(formData.profil_id) !== String(member.profil_id);

    const isFixe = remType === 1;
    const salaireInitial = salaire || "";
    const isSalaireModified =
      isFixe && formData.salaire !== "" && formData.salaire !== salaireInitial;

    const promises = [];
    if (isMemberModified) {
      promises.push(
        teamService.updateMember(dataToSend, member.id, projectId).then(() => {
          notifyService.success(
            <div>
              <strong>
                {formData.first_name} {formData.last_name}
              </strong>{" "}
              a été modifié avec succès.
            </div>
          );
        })
      );
    }

    if (isFixe && isSalaireModified) {
      promises.push(
        projectService
          .updateRemunerationFixe(projectId, member.id, formData.salaire)
          .then(() => {
            notifyService.success(
              <div>
                Salaire mis à jour pour{" "}
                <strong>
                  {formData.first_name} {formData.last_name}
                </strong>
                .
              </div>
            );
          })
      );
    }

    (promises.length ? Promise.all(promises) : Promise.resolve())
      .then(() => {
        handleClose();
        loadData();
      })
      .catch((error) => {
        setErrors(error.response?.data?.errors || {});
        notifyService.error(
          <div>
            <strong>Erreur lors de la modification.</strong>
            <br />
            Veuillez vérifier les champs.
          </div>
        );
      })
      .finally(() => setLoadSubmit(false));
  };

  const showError = (field) =>
    errors[field] && errors[field].length > 0 ? errors[field][0] : null;

  const isFixe = remType === 1;

  return (
    <>
      <button className="asako-btn-icon asako-btn-primary" onClick={handleShow}>
        <i className="bi bi-pencil-fill"></i>
      </button>

      <Modal show={show} centered dialogClassName="asako__modal new-member__modal" size="xl">
        <Modal.Header className="header">
          <Modal.Title>
            <h4>Modifier un membre</h4>
          </Modal.Title>
          <i className="bi bi-x-lg" onClick={handleClose}></i>
        </Modal.Header>

        <Modal.Body className="form">
          <Form onSubmit={handleSubmit}>
            {/* L1 : Prénom / Nom */}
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

            {/* L2 : Poste / Profil / Salaire (Salaire seulement si FIXE) */}
            <Row className="gy-4">
              {isFixe ? (
                <>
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
                  <Col md={3}>
                    <FormText
                      name="salaire"
                      label="Salaire"
                      classIcon="bi bi-currency-dollar"
                      placeholder="Salaire"
                      value={formData.salaire || ""}
                      handleChange={handleInputChange}
                      error={showError("salaire")}
                    />
                  </Col>
                </>
              ) : (
                <>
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
                  <Col md={6}>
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
                </>
              )}
            </Row>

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
              <Col md={6}>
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
            </Row>

            {/* L4 : Bas — Nom d'utilisateur Facebook + Lien Facebook (50/50) */}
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
            </Row>

            {/* Bouton */}
            <div className="d-flex justify-content-center mt-4">
              <button className="asako-btn asako-btn-primary w-50" disabled={loadSubmit}>
                Enregistrer {loadSubmit && <Spinner size="sm" />}
              </button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ModifyMemberModal;
