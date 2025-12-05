import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Card, Table } from "react-bootstrap";
import cashingService from "services/cashingService";
import AsakoPagination from "components/AsakoPagination.jsx";
import ExportButtons from "components/ExportButtons.jsx"; // AJOUT
import { formatMGA } from "utils/NumberFormatter";

const CashRegisterFlow = (loadData) => {
    const { projectId } = useParams();
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        per_page: 1,
        total: 0,
        current_page: 1,
        last_page: 1
    });
    const [cashRegisterData, setCashRegisterData] = useState([]);

    const [filter, setFilter] = useState({
        order: "asc",
        orderBy: "name"
    });

    const handleChangeOrder = (field) => () => {
        setFilter({
            ...filter,
            order: field !== filter.orderBy ? 'asc' : filter.order === 'asc' ? 'desc' : 'asc',
            orderBy: field,
        });
    };

    useEffect(() => {
        cashingService.getCashRegistersFlowByProjectAndName(projectId, filter, page)
            .then(result => {
                setCashRegisterData(result.data);
                setPagination(result);
            })
            .catch(error => console.error(error));
    }, [page, filter, projectId, loadData]);

    }, [page, filter, projectId, loadData]);

    const isEmpty = !loading && cashRegisterData.length === 0;

    return (
        <Card className="mb-4 cash-register-flow__card">
            <Card.Body>
                {/* AJOUT : En-tête avec titre et bouton d'export */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <Card.Title>
                        <h4 className="semi-bold mb-0">Les Caisses du projet</h4>
                    </Card.Title>
                    <ExportButtons type="registers" />
                </div>

                <Table striped>
                    <thead>
                        <tr>
                            <th onClick={handleChangeOrder('name')} className="name">
                                Caisse
                                {filter.orderBy === 'name' &&
                                    (filter.order === 'asc'
                                        ? <i className="bi bi-caret-down-fill"></i>
                                        : <i className="bi bi-caret-up-fill"></i>
                                    )
                                }
                            </th>
                            <th onClick={handleChangeOrder('total_profit')} className="balance">
                                Balance
                                {filter.orderBy === 'total_profit' &&
                                    (filter.order === 'asc'
                                        ? <i className="bi bi-caret-down-fill"></i>
                                        : <i className="bi bi-caret-up-fill"></i>
                                    )
                                }
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {isEmpty && (
                            <tr>
                                <th onClick={handleChangeOrder('name')} className="name">
                                    Caisse
                                    {filter.orderBy === 'name' ? (filter.order === 'asc' ? <i className="bi bi-caret-down-fill"></i> : <i className="bi bi-caret-up-fill"></i>) : ''}
                                </th>
                                <th onClick={handleChangeOrder('total_profit')} className="balance">
                                    Balance
                                    {filter.orderBy === 'total_profit' ? (filter.order === 'asc' ? <i className="bi bi-caret-down-fill"></i> : <i className="bi bi-caret-up-fill"></i>) : ''}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {cashRegisterData.length === 0 && <tr><td colSpan={2} style={{ textAlign: 'center' }}>Aucun Caisse</td></tr>}
                            {cashRegisterData.map(cashRegister =>
                                <tr key={cashRegister.id}>
                                    <td className="name">{cashRegister.name}</td>
                                    <td className="balance">{`${formatMGA(cashRegister.total_profit)} Ar`}</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </Card.Body>
                <AsakoPagination page={page} setPage={setPage} pagination={pagination} />
            </Card>
        </>
    );
};

export default CashRegisterFlow;
