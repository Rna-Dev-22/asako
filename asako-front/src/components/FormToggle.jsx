import React from "react";
import { Form } from "react-bootstrap";
import "../assets/css/projects/trainings/toggle-status.scss"

const FormToggle = ({
    name, value, handleChange, disabled = false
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
            </Form.Group>
        </>
    );
};

export default FormToggle;