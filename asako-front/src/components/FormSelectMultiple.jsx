
import React from "react";
import { Dropdown, Form } from "react-bootstrap";
import FormRequired from "./FormRequired";
import 'assets/css/FormSelectMultiple.scss'
const FormSelectMultiple = ({
  name,
  label,
  options,
  value = [],
  handleChange,
  placeholder = "Sélectionner...",
  error,
  classIcon,
  formClass,
  disabled = false,
  required = false,
}) => {
  const toggleOption = (val) => {
    let newValues = Array.isArray(value) ? [...value] : [];
    if (newValues.includes(val)) {
      newValues = newValues.filter((v) => v !== val);
    } else {
      newValues.push(val);
    }

    handleChange({
      target: {
        name,
        value: newValues,
      },
    });
  };

  const selectedOptions = options.filter((opt) => value.includes(opt.value));
  
  const displayLabels = selectedOptions.map((opt, index) => (
    <React.Fragment key={opt.value}>
      {opt.label}
      {index < selectedOptions.length - 1 && <br />} 
    </React.Fragment>
  ));

  const displayToggleContent = displayLabels.length > 0 ? displayLabels : placeholder;

  return (
    <Form.Group className="form-select-multiple">
      {!!label && (
        <Form.Label className="fw-semibold">
          {classIcon && <i className={`${classIcon} me-1`}></i>}
          {label}
          {required && <FormRequired />}
        </Form.Label>
      )}

      <Dropdown>
        <Dropdown.Toggle
          className={formClass || "w-100 text-start"} 
          variant="light"
          disabled={disabled}
        >
          {/* Utilisation de l'affichage multiligne */}
          {displayToggleContent} 
        </Dropdown.Toggle>

        <Dropdown.Menu
          className="w-100" 
        >
          {options.map((option, index) => {
            const isSelected = value.includes(option.value);
            const isDisabled = option.disabled;
            const checkClassName = [
                'ms-2', 
                'my-1',
                isSelected ? 'is-selected' : '',
                isDisabled ? 'is-disabled' : ''
            ].join(' ');

            return (
              <Form.Check
                key={index}
                type="checkbox"
                id={`${name}-${option.value}`}
                label={option.label}
                checked={isSelected}
                onChange={() => toggleOption(option.value)}
                disabled={isDisabled}
                className={checkClassName}
              />
            );
          })}
        </Dropdown.Menu>
      </Dropdown>

      {!!error && (
        <Form.Control.Feedback type="invalid" className="d-block">
          {error}
        </Form.Control.Feedback>
      )}
    </Form.Group>
  );
};

export default FormSelectMultiple;