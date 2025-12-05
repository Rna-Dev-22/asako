import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Card, Table } from "react-bootstrap";
import cashingService from "services/cashingService";
import AsakoPagination from "components/AsakoPagination.jsx";
import ExportButtons from "components/ExportButtons.jsx"; // AJOUT
import { formatMGA } from "utils/NumberFormatter";

const CashRegisterFlow = ({ loadData }) => {
    const { projectId } = useParams();
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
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
            order: field !== filter.orderBy
                ? "asc"
                : filter.order === "asc" ? "desc" : "asc",
            orderBy: field,
        });
    };

    useEffect(() => {
        setLoading(true);

        cashingService
            .getCashRegistersFlowByProjectAndName(projectId, filter, page)
            .then(result => {
                setCashRegisterData(result.data);
                setPagination(result);
            })
            .catch(error => console.error(error))
            .finally(() => setLoading(false));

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
                                <td colSpan={2} className="text-center">
                                    Aucun mouvement de caisse trouvé.<br />
                                    Veuillez d'abord paramétrer les caisses pour ce projet.
                                </td>
                            </tr>
                        )}

                        {!isEmpty && cashRegisterData.map(cashRegister => (
                            <tr key={cashRegister.id}>
                                <td className="name">{cashRegister.name}</td>
                                <td className="balance">
                                    {`${formatMGA(cashRegister.total_profit)} Ar`}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Card.Body>

            <AsakoPagination
                page={page}
                setPage={setPage}
                pagination={pagination}
            />
        </Card>
    );
};

export default CashRegisterFlow;