import React from "react";
import CashMovementWidget from "./CashMovementWidget.jsx";
import { formatMGA } from "utils/NumberFormatter.js";


const CashMovementDashboard = ({ dashboard }) => {
    return (
        <div className="mb-4">
            <CashMovementWidget name={"Entrée Total"} value={`${formatMGA(dashboard.total_inflow)} Ar`} />
            <CashMovementWidget name={"Sortie Total"} value={`${formatMGA(dashboard.total_outflow)} Ar`} />
            <CashMovementWidget name={"Caisse Total"} value={`${formatMGA(dashboard.total_profit)} Ar`} />
        </div>
    )
}

export default CashMovementDashboard;