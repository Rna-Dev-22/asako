import React from "react";
import { Form } from "react-bootstrap";

const FormSelect = ({
    name, placeholder, value, error, handleChange, classIcon, label, options
}) => {
    return (
        <Form.Group>
            <Form.Label>
                <i className={classIcon}></i> <span>{label}</span>
            </Form.Label>
            <Form.Control
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={handleChange}
                isInvalid={!!error}
                />
            <Form.Control.Feedback type="invalid">
                {error}
            </Form.Control.Feedback>
        </Form.Group>
    )

}
export default FormText;