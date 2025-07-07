import React, { useState, useEffect } from 'react';
import { Modal, Form, Row, Col, Spinner } from 'react-bootstrap';
import FormText from 'components/FormText.jsx';
import profilService from 'services/profilService';
import 'assets/css/admin/modify-profile-modal.scss';

const ModifyProfileModal = ({ show, onHide, user }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    mail: '',
    phone: '',
    facebook_username: '',
    facebook_link: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [userId, setUserId] = useState(0);

  useEffect(() => {
    if (show && user) {
      setUserId(user.id);
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        mail: user.mail || '',
        phone: user.contact.phone || '',
        facebook_username: user.contact.facebook_username || '',
        facebook_link: user.contact.facebook_link || ''
      });
      setErrors({});
    }
  }, [show, user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const showError = (field) => {
    return errors[field] && errors[field].length > 0 ? errors[field][0] : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // Autoriser uniquement les chiffres, les espaces et le signe "+"
    const phonePattern = /^[\d+\s]+$/;
    const validationErrors = {};

    // Vérification format email
    if (!emailPattern.test(formData.mail)) {
      validationErrors.mail = ['Veuillez saisir une adresse email valide.'];
    }
    // Vérification format téléphone (seuls chiffres, espaces et "+")
    if (!phonePattern.test(formData.phone)) {
      validationErrors.phone = ['Veuillez saisir un numéro de téléphone valide.'];
    }
    // Si on a trouvé au moins une erreur, on les affiche et on arrête la soumission
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setLoading(false);
      return;
    }
    // Si tout est valide, on envoie le payload à l’API
    try {
      const payload = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        mail: formData.mail,
        contact: {
          phone: formData.phone,
          facebook_username: formData.facebook_username,
          facebook_link: formData.facebook_link
        }
      };

      await profilService.updateProfil(payload, userId);
      onHide(true);
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        setErrors({ global: 'Une erreur est survenue.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={() => onHide(false)} centered size="md">
      <Modal.Header className="modify-header-modal">
        <Modal.Title>
          <i className="bi bi-person-fill" style={{ marginRight: '10px' }} />
          Modifier mon profil
        </Modal.Title>
        <i className="bi bi-x-lg" onClick={() => onHide(false)} style={{ cursor: 'pointer' }} />
      </Modal.Header>

      <Modal.Body>
        {errors.global && <div className="alert alert-danger">{errors.global}</div>}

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
                error={showError('first_name')}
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
                error={showError('last_name')}
              />
            </Col>

            <Col md={6} className="mb-3">
              <FormText
                name="mail"
                label="Email"
                classIcon="bi bi-envelope-fill"
                placeholder="Email"
                value={formData.mail}
                handleChange={handleInputChange}
                error={showError('mail')}
              />
            </Col>

            <Col md={6} className="mb-3">
              <FormText
                name="phone"
                label="Téléphone"
                classIcon="bi bi-phone-fill"
                placeholder="Téléphone"
                value={formData.phone}
                handleChange={handleInputChange}
                error={showError('phone')}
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
                error={showError('facebook_username')}
              />
            </Col>

            <Col md={6} className="mb-3">
              <FormText
                name="facebook_link"
                label="Lien Facebook"
                classIcon="bi bi-link-45deg"
                placeholder="Lien Facebook"
                value={formData.facebook_link}
                handleChange={handleInputChange}
                error={showError('facebook_link')}
              />
            </Col>
          </Row>

          <div className="d-flex justify-content-center">
            <button
              type="submit"
              className="btn-modify-profil w-50"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner size="sm" className="me-2" animation="border" /> Enregistrement...
                </>
              ) : (
                'Enregistrer'
              )}
            </button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default ModifyProfileModal;
