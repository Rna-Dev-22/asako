import React from "react";
import { Card } from "react-bootstrap";
import "../../assets/styles/components/_loader.scss";

export default function ProductLoader() {
    return (
        <Card className="product-card shadow-sm border-0 mb-4 loader-card">
            <div className="product-image-wrapper loader-animated">
                <div className="loader-image"></div>
            </div>

            <Card.Body className="d-flex flex-column">
                <div className="loader-line w-50 mb-2"></div>
                <div className="loader-line w-75 mb-2"></div>
                <div className="loader-line w-100 mb-3"></div>

                <ul className="list-unstyled small mb-3">
                    <li className="loader-line w-75 mb-2"></li>
                    <li className="loader-line w-50 mb-2"></li>
                    <li className="loader-line w-25 mb-2"></li>
                    <li className="loader-line w-50"></li>
                </ul>

                <div className="mt-auto d-flex justify-content-end gap-2">
                    <div className="loader-btn"></div>
                    <div className="loader-btn"></div>
                </div>
            </Card.Body>
        </Card>
    );
}
