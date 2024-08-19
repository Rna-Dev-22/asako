import React, { useEffect, useState } from "react";
import FormSelect from "components/FormSelect";
import FormText from "components/FormText";
import cashingService from "services/cashingService";
import { useParams } from "react-router-dom";
import { showError } from "utils/error";

const AddCashMovementLine = ({ options, loadData }) => {
    const { projectId } = useParams();
    const [formData, setFormData] = useState({
        movement_date: new Date().toISOString().split('T')[0],
        member_id: undefined,
        cash_register_id: undefined,
        cash_movement_type_id:undefined,
        product: "",
        supplier_id: undefined,
        quantity: "",
        unit_price: "",
        total_inflow: 0,
        total_outflow: 0
    });
    const [errors, setErrors] = useState({});
    const [optionsMembers, setOptionsMembers] = useState([]);
    const [optionsSuppliers, setOptionsSuppliers] = useState([]);
    const [optionsCashRegisters, setOptionsCashRegisters] = useState([]);
    const [optionsCashMovementTypes, setOptionsCashMovemenTypes] = useState([]);
    

    useEffect(() => {

        setOptionsMembers(options.members.map(member => ({ label: `${member.first_name} ${member.last_name}`, value: member.id })));
        setOptionsSuppliers(options.suppliers.map(supplier => ({ label: supplier.name, value: supplier.id })));
        setOptionsCashRegisters(options.cash_registers.map(cashRegister => ({ label: cashRegister.name, value: cashRegister.id })));
        setOptionsCashMovemenTypes(options.cash_movements_types.map(cashMovementType => ({ label: cashMovementType.name, value: cashMovementType.id })));

    }, [options]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    const handleAdd = () => {
        cashingService.addCashMovement(formData, projectId)
        .then(result => {
            loadData();
            initValue();
        })
        .catch(error => setErrors(error.response.data.errors));
    }

    const initValue = () => {
        setFormData({
            movement_date: new Date().toISOString().split('T')[0],
            member_id: undefined,
            cash_register_id: undefined,
            cash_movement_type_id:undefined,
            product: "",
            supplier_id: undefined,
            quantity: "",
            unit_price: "",
            total_inflow: 0,
            total_outflow: 0
        })
    }
    return (
        <>
            <td>
                <FormText
                    handleChange={handleChange}
                    name="movement_date"
                    value={formData.movement_date}
                    placeholder="Date de mouvement"
                    error={showError(errors, "movement_date")}
                />
            </td>
            <td>
                <FormSelect
                    name="member_id"
                    value={formData.member_id}
                    placeholder="Responsable"
                    handleChange={handleChange}
                    options={optionsMembers}
                    error={showError(errors, "member_id")}
                />
            </td>
            <td>
                <FormSelect
                    name="cash_register_id"
                    value={formData.cash_register_id}
                    placeholder="Caisse"
                    handleChange={handleChange}
                    options={optionsCashRegisters}
                    error={showError(errors, "cash_register_id")}
                />
            </td>
            <td>
                <FormSelect
                    name="cash_movement_type_id"
                    value={formData.cash_movement_type_id}
                    placeholder="Type"
                    handleChange={handleChange}
                    options={optionsCashMovementTypes}
                    error={showError(errors, "cash_movement_type_id")}
                />
            </td>
            <td>
                <FormText
                    name="product"
                    value={formData.product}
                    placeholder="Produit"
                    handleChange={handleChange}
                    error={showError(errors, "product")}
                />
            </td>
            <td>
                <FormSelect
                    name="supplier_id"
                    value={formData.supplier_id}
                    placeholder="Fournisseur"
                    handleChange={handleChange}
                    options={optionsSuppliers}
                    error={showError(errors, "supplier_id")}
                />
            </td>
            <td>
                <FormText
                    name="quantity"
                    value={formData.quantity}
                    placeholder="Quantité"
                    handleChange={handleChange}
                    error={showError(errors, "quantity")}
                />
            </td>
            <td>
                <FormText
                    name="unit_price"
                    value={formData.unit_price}
                    placeholder="Prix Unitaire"
                    handleChange={handleChange}
                    error={showError(errors, "unit_price")}
                />
            </td>
            <td>
                <FormText
                    name="total_inflow"
                    value={formData.total_inflow}
                    placeholder="Entrée total"
                    handleChange={handleChange}
                    disabled={true}
                />
            </td>
            <td>
                <FormText
                    name="total_outflow"
                    value={formData.total_outflow}
                    placeholder="Sortie Total"
                    handleChange={handleChange}
                    disabled={true}
                />
            </td>
            <td>
                <div className="asako-btn-group">
                    <button className="asako-btn-icon asako-btn-primary" onClick={() => handleAdd()}>
                        <i className="bi bi-check2-all"></i>
                    </button>
                    <button className="asako-btn-icon asako-btn-secondary" onClick={() => initValue()}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
            </td>
        </>
    );
};

export default AddCashMovementLine;
