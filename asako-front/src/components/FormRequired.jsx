import React from "react";

import '../assets/css/form-required.scss';

const FormRequired = () => {
    return (
        <sup
            className="form-required"
            title="Ce champ est obligatoire"
        >
            *
        </sup>
    )
}
export default FormRequired;