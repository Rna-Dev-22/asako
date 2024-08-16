import React from "react";
import { Form } from "react-bootstrap";

const FormText = ({
    name, placeholder, value, error, handleChange, classIcon, label, autoFocus = false, type = "text", disabled=false
}) => {
    return (
        <Form.Group>
            {!!label && 
            <Form.Label>
                <i className={classIcon}></i> <span>{label}</span>
            </Form.Label>
            }
            <Form.Control
                type={type}
                name={name}
                placeholder={placeholder}
                value={value || ""}
                onChange={handleChange}
                isInvalid={!!error}
                autoFocus={autoFocus}
                disabled={disabled}
                />
            {!!label &&
                <Form.Control.Feedback type="invalid">
                    {error}
                </Form.Control.Feedback>
            }
        </Form.Group>
    )

}
export default FormText;