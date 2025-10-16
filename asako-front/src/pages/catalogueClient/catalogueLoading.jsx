import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import {
    Row, Col
} from "react-bootstrap";
import ProductLoader from "components/product/ProductLoader";
import "../../assets/styles/components/_searchproduct.scss"
import "../../assets/styles/components/_catalogueView.scss";

export default function CatalogueLoading() {
return(
            <div className="mx-3 my-3">
            <div className="bg-white pt-3 mb-2 border border-2 rounded">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mx-3">
                    <strong>Types de produit :</strong>
                    <div className="products-search-box">
                        <div className="products-search-wrapper">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Rechercher un type de produit ..."
                            />

                                <i className="bi bi-search search-icon" />

                        </div>
                    </div>
                </div>
                <div className="overflow-auto mx-3 mb-3 align-items-center">
                    <div className="row row-cols-4 g-4 flex-nowrap">

                    </div>
                </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="products-search-box">
                    <div className="products-search-wrapper">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Rechercher par désignation ou description..."
                        />
                            <i className="bi bi-search search-icon" />
                    </div>
                </div>
            </div>
                <Row>
                    <Col md={3}><ProductLoader /></Col>
                    <Col md={3}><ProductLoader /></Col>
                    <Col md={3}><ProductLoader /></Col>
                </Row>
        </div>
)

}
