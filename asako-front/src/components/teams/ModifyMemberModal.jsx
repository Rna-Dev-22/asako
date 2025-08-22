import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import React, { useEffect, useMemo, useState } from "react";
import { Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import { useParams } from "react-router-dom";
import FormSelect from "components/FormSelect.jsx";
import projectService from "services/projectService";
import notifyService from "services/notifyService";
import salaireFixeService from "services/salaireFixeService";

const ModifyMemberModal = ({ member, loadData, optionData, salaire, remunerationTypeId }) => {
    const { projectId } = useParams();

    // State UI
    const [show, setShow] = useState(false);
    const [loadSubmit, setLoadSubmit] = useState(false);
    const [errors, setErrors] = useState({});

    // Type de rémunération (1 = FIXE)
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
      });

  const [selectedOptions, setSelectedOptions] = useState({ roles: [] });

  // Suivre les changements de la prop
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
      .catch(() => { });
    return () => {
      alive = false;
    };
  }, [show, projectId]);

  // Pré-remplissage initial lors de l’ouverture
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
    });
    setSelectedOptions({
      roles: member?.roles
        ? member.roles.map((role) => ({ value: role.id, label: role.name }))
        : [],
    });
  };

  const handleClose = () => setShow(false);

  // Garder salaire synchro avec le type
  useEffect(() => {
    if (!show) return;
    if (isFixe) {
      if (formData.salaire === "" || formData.salaire == null) {
        setFormData((prev) => ({ ...prev, salaire: salaire ?? member?.salaire ?? "" }));
      }
    } else if (formData.salaire !== "") {
      setFormData((prev) => ({ ...prev, salaire: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFixe, show, salaire]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRolesChange = (selected) => {
    const temp = selected ? selected.map((i) => i.value) : [];
    setFormData((prev) => ({ ...prev, roles: temp }));
    setSelectedOptions((prev) => ({ ...prev, roles: selected }));
  };

  const showError = (field) =>
    errors[field] && errors[field].length > 0 ? errors[field][0] : null;

  const toNumberOrNull = (v) =>
    v === "" || v === null || typeof v === "undefined" ? null : Number(String(v).replace(",", "."));

  const isMemberModified = useMemo(() => {
    if (!member) return false;
    return (
      formData.first_name !== (member?.first_name ?? "") ||
      formData.last_name !== (member?.last_name ?? "") ||
      formData.mail !== (member?.mail ?? "") ||
      formData.phone !== (member?.contact?.phone ?? "") ||
      formData.facebook_username !== (member?.contact?.facebook_username ?? "") ||
      formData.facebook_link !== (member?.contact?.facebook_link ?? "") ||
      JSON.stringify(formData.roles) !== JSON.stringify((member?.roles ?? []).map((r) => r.id)) ||
      String(formData.profil_id ?? "") !== String(member?.profil_id ?? "")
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
      // 1) update des infos du membre (SANS salaire)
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
          },
          member.id,     // memberId
          projectId      // projectId
        );

        notifyService.success(
          <div>
            <strong>
              {formData.first_name} {formData.last_name}
            </strong>{" "}
            a été modifié(e) avec succès.
          </div>
        );
      }

      // 2) update du salaire fixe si nécessaire
      if (salaireChanged) {
        const nextSalaire = toNumberOrNull(formData.salaire);
        const clean = nextSalaire == null ? 0 : Math.max(0, Number(nextSalaire));
        await salaireFixeService.update(projectId, member.id, { salaire: clean });

        notifyService.success(
          <div>
            Salaire mis à jour pour{" "}
            <strong>
              {formData.first_name} {formData.last_name}
            </strong>
            .
          </div>
        );
      }

      handleClose();
      if (typeof loadData === "function") loadData();
    } catch (error) {
      setErrors(error?.response?.data?.errors || {});
      notifyService.error(
        <div>
          <strong>Erreur lors de la modification.</strong>
          <br />
          Veuillez vérifier les champs.
        </div>
      );
    } finally {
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

            {/* L2 : Poste / Profil / Salaire si FIXE */}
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

                  <Col md={isFixe ? 3 : 6}>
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
                      value={formData.salaire || ""}
                      handleChange={handleInputChange}
                      error={showError("salaire")}
                    />
                  </Col>
              )}
            </Row>

            {/* L3 : Téléphone / Email */}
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

            {/* L4 : Facebook */}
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
          </Form>
        </Modal.Body>

        {/* Footer : Fermer + Enregistrer */}
        <Modal.Footer>          
          <div className="w-100 d-flex flex-nowrap justify-content-center align-items-center">
            <button
              type="submit"
              form="modify-member-form"
              className="btn btn-primary d-flex justify-content-center align-items-center w-50"
              disabled={loadSubmit}
            >
              Enregistrer {loadSubmit && <Spinner size="sm" className="ms-2" />}
            </button>
          </div>
        </Modal.Footer>


      </Modal>
    </>
  );
};

export default ModifyMemberModal;
