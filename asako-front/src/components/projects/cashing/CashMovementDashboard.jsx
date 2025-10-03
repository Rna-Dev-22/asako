import React, { useEffect, useState } from "react";

import { useParams } from "react-router-dom";
import cashingService from "services/cashingService";
import CashMovementWidget from "./CashMovementWidget.jsx";
import { formatMGA } from "utils/NumberFormatter.js";


const CashMovementDashboard = (loadData) => {
    const { projectId } = useParams();
    const [dashboard, setDashboard] = useState({
        total_inflow: 0,
        total_outflow: 0,
        total_profit: 0,
    });

    useEffect(() => {
        cashingService.getProjectFlow(projectId)
            .then(result => {
                setDashboard({
                    total_inflow: result.total_inflow ?? 0,
                    total_outflow: result.total_outflow ?? 0,
                    total_profit: result.total_profit ?? 0,
                })
            })
    }, [projectId, loadData]);

    return (
        <div className="mb-4">
            <CashMovementWidget name={"Entrée Total"} value={`${formatMGA(dashboard.total_inflow)} Ar`} />
            <CashMovementWidget name={"Sortie Total"} value={`${formatMGA(dashboard.total_outflow)} Ar`} />
            <CashMovementWidget name={"Caisse Total"} value={`${formatMGA(dashboard.total_profit)} Ar`} />
        </div>
    )
}

export default CashMovementDashboard;