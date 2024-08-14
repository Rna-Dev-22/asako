import React from "react";
import { Form } from "react-bootstrap";

const FormText = ({
    name, placeholder, value, error, handleChange, classIcon, label, autoFocus = false
}) => {
    return (
        <Form.Group>
            <Form.Label>
                <i className={classIcon}></i> <span>{label}</span>
            </Form.Label>
            <Form.Control
                name={name}
                placeholder={placeholder}
                value={value || ""}
                onChange={handleChange}
                isInvalid={!!error}
                autoFocus={autoFocus}
                />
            <Form.Control.Feedback type="invalid">
                {error}
            </Form.Control.Feedback>
        </Form.Group>
    )

}
export default FormText;