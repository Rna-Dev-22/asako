import React from "react";
import { Card, Table } from "react-bootstrap";
import AsakoPagination from "components/AsakoPagination.jsx";
import ExportButtons from "components/ExportButtons.jsx"; // AJOUT
import { formatMGA } from "utils/NumberFormatter";

const CashRegisterFlow = ({cashRegisterData, paginationCashRegister, pageCashRegister, filterCashRegister, setFilterCashRegister, setPageCashRegister}) => {
    const handleChangeOrder = (field) => () => {
        setFilterCashRegister({
            ...filterCashRegister,
            order: field !== filterCashRegister.orderBy ? 'asc' : filterCashRegister.order === 'asc' ? 'desc' : 'asc',
            orderBy: field,
        });
    };

    return (
        <>
            <Card className="mb-4 cash-register-flow__card">
                <Card.Body>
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
                <AsakoPagination page={pageCashRegister} setPage={setPageCashRegister} pagination={paginationCashRegister} />
            </Card>
        </>
    );
};

export default CashRegisterFlow;
