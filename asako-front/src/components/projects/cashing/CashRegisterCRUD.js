import FormText from "components/FormText";
import React, { useCallback, useEffect, useState } from "react";      
import { Card, Col, Container, Form, Pagination, Row, Table } from "react-bootstrap";
import NewCashRegisterModal from "./NewCashRegisterModal";
import { useParams } from "react-router-dom";
import cashRegisterService from "services/cashRegisterService";

const CashRegisterCRUD = () => {
    const { projectId } = useParams();
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        per_page: 1,
        total: 0,
        current_page: 1,
        last_page: 1
    });
    const [cashRegisterData, setCashRegisterData] = useState([]);

    const nextPage = () => {
        if (page < pagination.last_page) {
            setPage(page + 1);
        }
    }

    const previousPage = () => {
        if (page > 1) {
            setPage(page - 1);
        }
    }

    const loadData = useCallback(() => {
        cashRegisterService.getPaginatedCashRegisterByProject(projectId, page)
        .then(result => {
            setCashRegisterData(result.data);
            setPagination(result);
        })
        .catch(error => console.error(error));
    }, [projectId, page]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    return (
        <>
            <h1>CRUD de caisse</h1>
            <Table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Nom</th>
                        <th>Action - <NewCashRegisterModal loadData={loadData}/></th>
                    </tr>
                </thead>
                <tbody>
                    {cashRegisterData.map(cashRegister => 
                    <tr key={cashRegister.id}>
                        <td>{cashRegister.id}</td>
                        <td>{cashRegister.name}</td>
                        <td>
                            <button className="asako-btn-icon asako-btn-primary">
                                <i className="bi bi-pencil-fill"></i>
                            </button>
                        </td>
                    </tr>
                    )}
                </tbody>
            </Table>
            <Pagination className="mt-4 justify-content-end">
                <Pagination.Prev onClick={previousPage} disabled={page === 1} />
                <Pagination.Next onClick={nextPage} disabled={page === pagination.last_page} />
            </Pagination>
        </>
    );
}
export default CashRegisterCRUD;