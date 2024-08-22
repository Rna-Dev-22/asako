export const cashMovementTypeValue = {
    "15": "ENTRÉE",
    "5": "SORTIE",
    "7": "SORTIE DE VENTE",
}

export const cashMovementTypeDict = (movement) => {
    const movements = cashMovementTypeValue;
    return movements[movement];
}