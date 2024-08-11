import React, { useEffect, useState } from "react";
import { Button, Form, InputGroup, Modal } from "react-bootstrap";
import supplierService from "services/supplierService";
import CreatableSelect from "react-select/creatable";
import productService from "services/productService";


const AddSupplierProductModal = ({loadData, id}) => {
    const [productOptions, setProductOptions] = useState([]);
    const [formNotice, setFormNotice] = useState("");
    const [formData, setFormData] = useState({
        name: null,
        description: "",
        notices: []
    });

    useEffect(() => {
        productService.getAllProduct()
        .then(result => {
            const options = result.map(item =>  ({
                value: item.name,
                label: item.name
            }));
            setProductOptions(options);
        });
    }, []);

    const handleSelectChange = (selectedOption, actionMeta) => {
        setFormData({
            ...formData,
            name: selectedOption
        });
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => {
        setShow(true);
    };

    const initValue = () => {
        setFormData({
            name: null,
            description: "",
            notices: []
        });
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = {
            supplier_id: id,
            name: formData.name.value,
            description: formData.description,
            notices: formData.notices
        }
        supplierService.addSupplierProduct(data)
        .then(result => {
            loadData();
            initValue();
            handleClose();
        });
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

    return (
        <>
            <button className="asako-btn-icon asako-btn-primary mr-2" onClick={handleShow}>
                <i className="bi bi-gear-fill"></i>
            </button>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal">
                <Form onSubmit={handleSubmit}>
                    <Modal.Header className="header">
                        <Modal.Title>Ajout de service</Modal.Title>
                        <i className="bi bi-x-lg" onClick={handleClose}></i>
                    </Modal.Header>
                    <Modal.Body>

                        <Form.Group controlId="StepSupplierInformationName" className="mb-2">
                            <Form.Label>
                                <span> <i className="bi bi-cart"></i> </span>
                                Produit
                            </Form.Label>
                            <CreatableSelect
                                isClearable
                                options={productOptions}
                                onChange={handleSelectChange}
                                name="name"
                                value={formData.name}
                                autoFocus
                                formatCreateLabel={(inputValue) => `Nouveau "${inputValue}"`}
                                />
                        </Form.Group>

                        <Form.Group controlId="StepSupplierInformationName" className="mb-2">
                            <Form.Label>
                                <span> <i className="bi bi-info-circle"></i> </span>
                                Description
                            </Form.Label>
                            <Form.Control
                            as="textarea"
                            placeholder="description"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            />
                        </Form.Group>

                        <Form.Group controlId="NoticeForm" className="mb-3">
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
                            <ul>
                                {formData.notices.map((item, index) => <li key={index}> <i className="bi bi-x-lg" onClick={() => deleteNotice(index)}></i> {item}</li>)}
                            </ul>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <button className="asako-btn asako-btn-secondary" onClick={handleClose} type="button">
                            Annuler
                        </button>
                        <button className="asako-btn asako-btn-primary" type="submit">
                            Ajouter
                        </button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
}

export default AddSupplierProductModal;