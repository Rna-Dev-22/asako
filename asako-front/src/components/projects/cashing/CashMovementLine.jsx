import React, { useEffect, useState } from "react";
import { Badge, OverlayTrigger, Tooltip } from "react-bootstrap";
import FormSelect from "components/FormSelect.jsx";
import FormText from "components/FormText.jsx";
import cashingService from "services/cashingService";
import { useParams } from "react-router-dom";
import { showError } from "utils/error";
import { formatDate } from "utils/pipes/formatter";
import { Link } from "react-router-dom";
import RemoveCashMovementModal from "./RemoveCashMovementModal.jsx";
import { useProfil } from "contexts/ProfilContext.jsx";
import { formatMGA } from "utils/NumberFormatter.js";
import { preventInvalidNumberKey } from "utils/inputValidators.js";

const CashMovementLine = ({ cashMovement, options, loadData, onMovementUpdated, hideSupplierColumn }) => {
    const { projectId } = useParams();
    const { isAdmin } = useProfil();
    const [formData, setFormData] = useState({
        movement_date: cashMovement.movement_date || new Date().toISOString().split('T')[0],
        member_id: cashMovement.member_id,
        cash_register_id: cashMovement.cash_register_id,
        cash_movement_type_id: cashMovement.cash_movement_type_id,
        product: cashMovement.product,
        supplier_id: cashMovement.supplier_id,
        quantity: cashMovement.quantity,
        unit_price: cashMovement.unit_price,
        discount_amount: cashMovement.discount_amount || 0,
        discount_percentage: cashMovement.discount_percentage || 0,
        total_inflow: cashMovement.total_inflow || 0,
        total_outflow: cashMovement.total_outflow || 0

    });
    const [errors, setErrors] = useState({});
    const [optionsMembers, setOptionsMembers] = useState([]);
    const [optionsSuppliers, setOptionsSuppliers] = useState([]);
    const [optionsCashRegisters, setOptionsCashRegisters] = useState([]);
    const [optionsCashMovementTypes, setOptionsCashMovemenTypes] = useState([]);
    const [cashMovementTypes, setCashMovementsTypes] = useState(options.cash_movements_types);
    const [admin, setAdmin] = useState(false);

    useEffect(() => {
        isAdmin(projectId)
            .then(result => setAdmin(result))
            .catch(error => console.error(error));
    }, [projectId, isAdmin]);

    useEffect(() => {

        setOptionsMembers(options.members.map(member => ({ label: `${member.first_name} ${member.last_name}`, value: member.id })));
        setOptionsSuppliers(options.suppliers.map(supplier => ({ label: supplier.name, value: supplier.id })));
        setOptionsCashRegisters(options.cash_registers.map(cashRegister => ({ label: cashRegister.name, value: cashRegister.id })));
        setOptionsCashMovemenTypes(options.cash_movements_types.map(cashMovementType => ({ label: cashMovementType.name, value: cashMovementType.id })));
        setCashMovementsTypes(options.cash_movements_types);

    }, [options]);

    const isValidNumberInput = (value) => /^[0-9]*\.?[0-9]*$/.test(value) || value === "";

    const handleChange = (event) => {
        const { name, value } = event.target;
        const numericFields = ["quantity", "unit_price", "discount_amount", "discount_percentage"];

        if (numericFields.includes(name) && !isValidNumberInput(value)) {
            return;
        }

        setFormData((prevData) => {
            const updatedFormData = {
                ...prevData,
                [name]: value,
            };
            if (["quantity", "unit_price", "discount_amount", "discount_percentage", "cash_movement_type_id"].includes(name)) {
                return updateFlow(updatedFormData);
            }
            return updatedFormData;
        });
    };

    const handleUpdate = () => {
        const typeId = parseInt(formData.cash_movement_type_id);
        const selectedMovementType = cashMovementTypes.find(type => type.id === typeId);
        const isFormationType = selectedMovementType?.name?.toLowerCase() === "formation";
        const dataToSend = { ...formData, };
        if (isFormationType || hideSupplierColumn) {
            dataToSend.supplier_id = null;
        }
        cashingService.updateCashMovement(dataToSend, projectId, cashMovement.id)
            .then(() => {
                setOnInput(false);
                loadData();
                if (onMovementUpdated) onMovementUpdated();
            })
            .catch(error => setErrors(error.response?.data?.errors || {}));
    };

    useEffect(() => {
        if (hideSupplierColumn) {
            setFormData(prev => {
                const { supplier_id, ...rest } = prev;
                return rest;
            });
        }
    }, [hideSupplierColumn]);

    const [onInput, setOnInput] = useState(false);

    const updateFlow = (updatedFormData) => {
        const cashMovementType = cashMovementTypes.find(
            (element) => element.id === Number(updatedFormData.cash_movement_type_id)
        );
        if (cashMovementType) {
            const isOutflow = cashMovementType.movement < 10;
            const quantity = parseFloat(updatedFormData.quantity) || 0;
            const unit_price = parseFloat(updatedFormData.unit_price) || 0;
            const discount_amount = parseFloat(updatedFormData.discount_amount) || 0;
            const discount_percentage = parseFloat(updatedFormData.discount_percentage) || 0;
            const grossTotal = quantity * unit_price;
            const discountAmountByPercentage = (grossTotal * discount_percentage) / 100;
            const totalDiscount = discount_amount + discountAmountByPercentage;
            const netTotal = Math.max(0, grossTotal - totalDiscount);
            return {
                ...updatedFormData,
                total_inflow: isOutflow ? 0 : netTotal,
                total_outflow: isOutflow ? netTotal : 0,
            };
        }
        return updatedFormData;
    };

    return (
        <tr className={onInput ? "input-line" : ""}>
            {onInput ? (
                <>
                    <td>
                        <FormText
                            type="date"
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
                    <td className={`product ${hideSupplierColumn ? 'product-wide' : ''}`}>
                        <FormText
                            name="product"
                            value={formData.product}
                            placeholder="Produit"
                            handleChange={handleChange}
                            error={showError(errors, "product")}
                        />
                    </td>
                    {!hideSupplierColumn && (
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
                    )}
                    <td className="quantity">
                        <FormText
                            formClass="input"
                            name="quantity"
                            value={formData.quantity}
                            placeholder="Quantité"
                            handleChange={handleChange}
                            error={showError(errors, "quantity")}$
                            inputProps={{min: 0, step: "0.01", onKeyDown: preventInvalidNumberKey }}
                        />
                    </td>
                    <td className="unit_price">
                        <FormText
                            formClass="input"
                            name="unit_price"
                            value={formData.unit_price}
                            placeholder="Prix Unitaire"
                            handleChange={handleChange}
                            error={showError(errors, "unit_price")}
                            inputProps={{min: 0, step: "0.01", onKeyDown: preventInvalidNumberKey }}
                        />
                    </td>
                    <td className="discount_amount">
                        <FormText
                            formClass="input"
                            name="discount_amount"
                            value={formData.discount_amount}
                            placeholder="Remise Ar"
                            handleChange={handleChange}
                            error={showError(errors, "discount_amount")}
                            inputProps={{min: 0, step: "0.01", onKeyDown: preventInvalidNumberKey }}
                        />
                    </td>
                    <td className="discount_percentage">
                        <FormText
                            formClass="input"
                            name="discount_percentage"
                            value={(formData.discount_percentage)}
                            placeholder="Remise %"
                            handleChange={handleChange}
                            error={showError(errors, "discount_percentage")}
                            inputProps={{min: 0, max: 100, step: "0.01", onKeyDown: preventInvalidNumberKey }}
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
                    <td className="action-input">
                        <div className="action-buttons">
                            <button className="asako-btn-icon asako-btn-primary" onClick={() => handleUpdate()}>
                                <i className="bi bi-check2-all"></i>
                            </button>
                            <button className="asako-btn-icon asako-btn-secondary" onClick={() => setOnInput(false)}>
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>
                    </td>
                </>
            ) : (
                <>
                    <td className="movement_date">{formatDate(cashMovement.movement_date)}</td>
                    <td className="responsable">{cashMovement.member_first_name}</td>
                    <td className="cash_register">{cashMovement.cash_register_name || "Non renseigné"}</td>
                    <td className="type"><Badge className="type_badge" pill bg={cashingService.isInflow(cashMovement) ? 'success' : 'danger'}>{cashMovement.cash_movement_type_name || "Non renseigné"}</Badge></td>
                    <td className={`product ${hideSupplierColumn ? 'product-wide' : ''}`}>
                        {cashMovement.product || "Non renseigné"}
                    </td>
                    {!hideSupplierColumn && (
                        <td className="supplier">
                            <Link to={`/projects/${projectId}/suppliers/${cashMovement.supplier_id}`}>
                                {cashMovement.supplier_name}
                            </Link>
                        </td>
                    )}
                    <td className="quantity">{cashMovement.quantity}</td>
                    <td className="unit_price">{formatMGA(cashMovement.unit_price)}</td>
                    <td className="discount_amount">{formatMGA(cashMovement.discount_amount) || 0 }</td>
                    <td className="discount_percentage">{cashMovement.discount_percentage || 0 } %</td>
                    <td className="total_inflow">{formatMGA(cashMovement.total_inflow)}</td>
                    <td className="total_outflow">{formatMGA(cashMovement.total_outflow)}</td>
                    {admin &&
                        <td className="action">
                            <div className="action-buttons">
                                <OverlayTrigger
                                    placement="left"
                                    delay={{ show: 250, hide: 400 }}
                                    overlay={tooltipValidate}
                                >
                                    <button className="asako-btn-icon asako-btn-primary" onClick={() => setOnInput(true)}>
                                        <i className="bi bi-pencil-fill"></i>
                                    </button>
                                </OverlayTrigger>
                                <RemoveCashMovementModal cashMovement={cashMovement} loadData={loadData}  onMovementUpdated={onMovementUpdated} />
                            </div>
                        </td>
                    }
                </>
            )}
        </tr>
    );
};

const tooltipValidate = (
    <Tooltip id="tooltip">
        Modifier
    </Tooltip>
);



export default CashMovementLine;
