import React from "react";

import { Dropdown } from "react-bootstrap";

const ActionSupplierProductDropdown = () => {

    return (
        <>
            <Dropdown>
                <Dropdown.Toggle as="span" id="dropdown-custom-components" style={{ cursor: 'pointer', border: 'none', backgroundColor: 'transparent', padding: 0 }}>
                    <i className="bi bi-three-dots-vertical" style={{ fontSize: '24px' }}></i>
                </Dropdown.Toggle>

                <Dropdown.Menu>
                    <Dropdown.Item>Modifier</Dropdown.Item>
                    <Dropdown.Item>Supprimer</Dropdown.Item>
                </Dropdown.Menu>
            </Dropdown>
        </>
    )
}
export default ActionSupplierProductDropdown;