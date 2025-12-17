import DeletingNoticeTooltip from "components/DeletingNoticeTooltip.jsx";
import quillConfig from "config/quillConfig";
import React, { useState } from "react";
import { Button, Form, InputGroup, Modal, OverlayTrigger, Spinner } from "react-bootstrap";
import supplierService from "services/supplierService";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const UpdateSupplierProductModal = ({oldData, supplier_id, loadData}) => {
    const [formNotice, setFormNotice] = useState("");
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        unit_price: 0,
        wholesale_price: 0,
        wholesale_min_qty: 0,
        notices: []
    });
    const [loadSubmit, setLoadSubmit] = useState(false);
    const [errors, setErrors] = useState({});
    const [show, setShow] = useState(false);

    const quillModule = quillConfig.getQuillModuleForProductSupplier;
    const quillFormat = quillConfig.getQuillFormatForProductSupplier;
    const handleShow = () => {
        setShow(true);
        setFormData({
            ...formData,
            name: oldData.name || "",
            description: oldData.description || "",
            notices: oldData.notices,
            unit_price: oldData.unit_price,
            wholesale_price: oldData.wholesale_price || 0,
            wholesale_min_qty: oldData.wholesale_min_qty || 0,
        });    
        setFormNotice("");
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        const updatedFormData = {
            ...formData,
            [name]: value
        };

        let newErrors = { ...errors };
        if (name === "wholesale_price" || name === "unit_price") {
            if (Number(updatedFormData.wholesale_price) > Number(updatedFormData.unit_price)) {
                newErrors.wholesale_price = "Le prix de gros doit être inférieur au prix normal.";
            } else {
                delete newErrors.wholesale_price;
            }
        }

        setFormData(updatedFormData);
        setErrors(newErrors);
    };

    const handleClose = () => {
        setShow(false);
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoadSubmit(true);
        supplierService.updateSupplierProduct(formData, supplier_id, oldData.id)
        .then(() => {
            handleClose();
            loadData();
        })
        .catch(error => {
            setErrors(error.response?.data?.errors || {})
            console.error(error);
        })
        .finally(() => setLoadSubmit(false));
    }

    const deleteNotice = (index) => {
        const temp = [...formData.notices];
        temp.splice(index, 1);
        setFormData({
            ...formData,
            notices: temp
        });
    }

    const addNotice = () => {
        setFormData({
            ...formData,
            notices: [...formData.notices, formNotice]
        })
        setFormNotice("");
    }


    const showError = (field) => {
        if (errors[field] && errors[field].length > 0) {
          return errors[field][0]; 
        }
        return null;
    };

    return (
        <>
            <button className="asako-btn-icon asako-btn-primary" onClick={handleShow}>
                <i className="bi bi-pencil-fill"></i>
            </button>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal">
                <Modal.Header className="header">
                    <Modal.Title>
                        <h4>{oldData.name}</h4>
                    </Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit}>
                        <Form.Group controlId="DescriptionForm" className="mb-3">
                            <Form.Label>
                                <span> 
                                    <i className="bi bi-info-circle"></i> Description
                                </span>
                            </Form.Label>
                            <ReactQuill
                                className="product-quill"
                                theme="snow"
                                value={formData.description}
                                onChange={(value) => setFormData({...formData, description: value})}
                                modules={quillModule}
                                formats={quillFormat}
                                placeholder="Écrivez la description ici..."
                            />
                        </Form.Group>

                        <Form.Group controlId="StepSupplierInformationUnitPrice" className="mb-2">
                            <Form.Label>
                                <span> <i className="bi bi-credit-card"></i> </span>
                                Prix
                            </Form.Label>
                            <InputGroup >
                                <Form.Control
                                type="number"
                                placeholder="Prix"
                                name="unit_price"
                                value={formData.unit_price}
                                onChange={handleChange}
                                min={0}
                                step={2}
                                pattern="\d*"
                                isInvalid={!!showError('unit_price')}
                                />
                                <InputGroup.Text id="InputGroupUnitPrice">Ar</InputGroup.Text>
                                <Form.Control.Feedback type="invalid">
                                    {showError('unit_price')}
                                </Form.Control.Feedback>
                            </InputGroup>
                        </Form.Group>

                        <Form.Group controlId="WholesalePriceForm" className="mb-2">
                            <Form.Label><i className="bi bi-box-seam"></i> Prix de gros</Form.Label>
                            <InputGroup>
                                <Form.Control
                                    type="number"
                                    name="wholesale_price"
                                    value={formData.wholesale_price}
                                    onChange={handleChange}
                                    min={0}
                                    max={formData.unit_price} 
                                    step={2}
                                    isInvalid={!!errors.wholesale_price}
                                />
                                <InputGroup.Text>Ar</InputGroup.Text>
                                <Form.Control.Feedback type="invalid">
                                    {errors.wholesale_price}
                                </Form.Control.Feedback>
                            </InputGroup>
                        </Form.Group>
                        <Form.Group controlId="WholesaleMinQtyForm" className="mb-2">
                            <Form.Label><i className="bi bi-list-ol"></i> Quantité min (gros)</Form.Label>
                            <Form.Control
                                type="number"
                                name="wholesale_min_qty"
                                value={formData.wholesale_min_qty}
                                onChange={handleChange}
                                min={0}
                                step={1}
                                isInvalid={!!showError('wholesale_min_qty')}
                            />
                            <Form.Control.Feedback type="invalid">{showError('wholesale_min_qty')}</Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group controlId="NoticeForm" className="mb-3 form-notices">
                            <Form.Label>
                                <span> 
                                    <i className="bi bi-chat-dots"></i> Vos avis
                                </span>
                            </Form.Label>
                            <InputGroup className="mb-3">
                                <Form.Control
                                value={formNotice}
                                onChange={e => setFormNotice(e.target.value)}
                                placeholder="Nouvel avis ..."
                                autoFocus
                                />
                                <Button variant="outline-secondary" id="button-addon2" onClick={addNotice}>
                                Ajouter
                                </Button>
                            </InputGroup>
                            <div>
                                <ul>
                                    {formData.notices.map((item, index) => 
                                        <li key={index}> 
                                        <OverlayTrigger
                                            placement="left"
                                            delay={{ show: 250, hide: 400 }}
                                            overlay={DeletingNoticeTooltip}
                                        >
                                            <i className="bi bi-trash" onClick={() => deleteNotice(index)}></i> 
                                        </OverlayTrigger>
                                            {item}
                                        </li>
                                    )}
                                </ul>
                            </div>
                        </Form.Group>
                        <button className="asako-btn asako-btn-primary" type="submit" disabled={loadSubmit}>
                            Terminer {loadSubmit && <Spinner size="sm"/> }
                        </button>
                    </Form>
                </Modal.Body>
            </Modal>
        </>
    );


   
}
export default UpdateSupplierProductModal;