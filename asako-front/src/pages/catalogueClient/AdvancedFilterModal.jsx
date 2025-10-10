import React, { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";

export default function AdvancedFilterModal({ show, onHide, onApply, productTypes }) {
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [selectedTypes, setSelectedTypes] = useState([]);
    const [searchText, setSearchText] = useState("");

    const handleCheckboxChange = (type) => {
        setSelectedTypes((prev) =>
            prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
        );
    };

    const handleApply = () => {
        onApply({
            minPrice,
            maxPrice,
            types: selectedTypes,
            search: searchText,
        });
        onHide();
    };

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title>Filtre avancé</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Group className="mb-3">
                        <Form.Label>Recherche texte</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Nom, désignation ou description"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Types de produit</Form.Label>
                        {productTypes.map((type) => (
                            <Form.Check
                                key={type}
                                type="checkbox"
                                label={type}
                                checked={selectedTypes.includes(type)}
                                onChange={() => handleCheckboxChange(type)}
                            />
                        ))}
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Prix minimum</Form.Label>
                        <Form.Control
                            type="number"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group>
                        <Form.Label>Prix maximum</Form.Label>
                        <Form.Control
                            type="number"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                        />
                    </Form.Group>
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>
                    Annuler
                </Button>
                <Button variant="primary" onClick={handleApply}>
                    Appliquer
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
