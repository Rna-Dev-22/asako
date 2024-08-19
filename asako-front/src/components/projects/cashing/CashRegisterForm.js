import FormText from "components/FormText";
import React, { useState } from "react";
import { Form } from "react-bootstrap";

const CashRegisterForm = () => {
    const [formData, setFormData] = useState({})
    
    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            [name]: value
        });
    }
    
    return (
        <Form>
            <FormText
            name={"name"}
            placeholder={"Nom"}
            value={FormData.name}

            />
        </Form>
    )
}
export default CashRegisterForm;