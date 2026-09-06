import React, { useCallback, useEffect, useState } from "react";      
import { Table } from "react-bootstrap";
import NewCashRegisterModal from "./NewCashRegisterModal.jsx";
import { useParams } from "react-router-dom";
import cashRegisterService from "services/cashRegisterService";
import ModifyCashRegisterModal from "./ModifyCashRegisterModal.jsx";
import AsakoPagination from "components/AsakoPagination.jsx";
import RemoveCashRegisterModal from "./RemoveCashRegisterModal.jsx";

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
            <h2>Listes des caisses</h2>
            <Table striped className="cash-register">
                <thead>
                    <tr>
                        <th className="index">#</th>
                        <th className="name">Nom</th>
                        <th className="action"><NewCashRegisterModal loadData={loadData} /></th>
                    </tr>
                </thead>
                <tbody>
                    {cashRegisterData.map((cashRegister, index) => 
                    <tr key={cashRegister.id}>
                        <td className="index">{(pagination.per_page * (pagination.current_page - 1)) + index + 1}</td>
                        <td className="name">
                            {cashRegister.name}
                        </td>
                        <td className="action">
                            <div className="action-buttons">
                                <ModifyCashRegisterModal loadData={loadData} cashRegister={cashRegister}/>
                                <RemoveCashRegisterModal loadData={loadData} cashRegister={cashRegister}/>
                            </div>
                        </td>
                    </tr>
                    )}
                </tbody>
            </Table>
            <AsakoPagination page={page} setPage={setPage} pagination={pagination} />
        </>
    );
}
export default CashRegisterCRUD;