import React from "react";
import { Form } from "react-bootstrap";
import FormRequired from "./FormRequired";
import "../assets/css/projects/trainings/toggle-status.scss"

const FormToggle = ({
    name, value, error, handleChange, classIcon, label, disabled = false, required
}) => {
    const isOn = value === true || value === 'true' || value === 1 || value === '1';

    const handleToggleChange = () => {
        if (!disabled) {
            const newValue = !isOn;
            // Créer un événement synthétique pour rester compatible avec handleChange
            const event = {
                target: {
                    name: name,
                    value: newValue ? 1 : 0  // Retourne 1 ou 0
                }
            };
            handleChange(event);
        }
    };

    return (
        <>
            <Form.Group>
                {!!label && 
                <Form.Label>
                    <i className={classIcon}></i> <span>{label}</span>{required && <FormRequired/>}
                </Form.Label>
                }
                <div className="status-toggle-wrapper">
                    <i className={`${isOn ? 'bi bi-person-check-fill' : 'bi bi-person-fill-x'}`}></i>
                    <span className="status-label">
                        {isOn ? 'Actif' : 'Inactif'}
                    </span>
                    <button
                        type="button"
                        onClick={handleToggleChange}
                        disabled={disabled}
                        className={`toggle-button ${isOn ? 'on' : 'off'}`}
                    >
                        <span className="toggle-circle" />
                    </button>
                </div>

                {!!error && 
                <div className="invalid-feedback d-block">
                    {error}
                </div>
                }
            </Form.Group>
        </>
    );
};

export default FormToggle;