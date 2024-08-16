import React, { useCallback, useEffect, useState } from "react";  

import { Table } from "react-bootstrap";
import { useParams } from "react-router-dom";

import "../../../assets/css/projects/cashing/cash-movement-page.scss";
import CashMovementLine from "components/projects/cashing/CashMovementLine";
import cashingService from "services/cashingService";
import AddCashMovementLine from "components/projects/cashing/AddCashMovementLine";


const CashMovement = () => {
    const { projectId } = useParams();
    const [cashMovements, setCashMovements] = useState([]);
    const [options, setOptions] = useState({
        members: [],
        suppliers: [],
        cash_registers: [],
        cash_movements_types: []
    });

    const loadData = useCallback(() => {
        cashingService.getCashMovementByProject(projectId)
        .then(result => setCashMovements(result))
        .catch(error => console.error(error));
    }, [projectId]);

    useEffect(() => {
        cashingService.getCashMovementsOptionsByProject(projectId)
        .then(result =>{
            setOptions({
                members: result.members,
                suppliers: result.suppliers,
                cash_registers: result.cash_registers,
                cash_movements_types: result.cash_movements_types,
            });
        })
        .catch(error => console.error(error));
        loadData();
    }, [projectId, loadData]);

    return (
        <>
            <h1>Mouvement de Caisse</h1>
            <Table bordered striped className="cash-movement__table">
                <thead className="">
                    <tr>
                        <th className="movement_date">Date</th>
                        <th className="responsable">Responsable</th>
                        <th className="cash_register">Caisse</th>
                        <th className="type">Type</th>
                        <th className="product">Produit</th>
                        <th className="supplier">Fournisseur</th>
                        <th className="quantity">Quantité</th>
                        <th className="unit_price">Prix Unitaire (Ar)</th>
                        <th className="total_inflow">Entrée totale (Ar)</th>
                        <th className="total_outflow">Sortie totale (Ar)</th>
                        <th>
                            <center>
                                <button className="asako-btn-icon asako-btn-primary">
                                    <i className="bi bi-plus-square-fill"></i>
                                </button>
                            </center>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <AddCashMovementLine options={options} loadData={loadData}/>
                    </tr>
                    {cashMovements.map((cashMovement) => (
                        <CashMovementLine key={cashMovement.id} cashMovement={cashMovement} options={options} loadData={loadData}/>
                    ))}
                </tbody>
            </Table>
        </>
    );
}

export default CashMovement;
