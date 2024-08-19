import FormText from "components/FormText";
import React, { useState } from "react";

const CashRegisterForm = ({formData, setFormData}) => {
    
    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            [name]: value
        });
    }
    
    return (
        <FormText
        autoFocus={true}
        label={"Nom"}
        name={"name"}
        placeholder={"Nom"}
        value={formData.name}
        handleChange={handleChange}
        />
    )
}
export default CashRegisterForm;