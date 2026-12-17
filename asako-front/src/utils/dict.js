export const cashMovementTypeValue = {
    "15": "ENTRÉE",
    "5": "SORTIE",
};

export const cashMovementTypeDict = (movement) => {
    return cashMovementTypeValue[movement];
};

export const sortedCashMovementTypes = Object.entries(cashMovementTypeValue)
    .sort((a, b) => a[1].localeCompare(b[1]));   
