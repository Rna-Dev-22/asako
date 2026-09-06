export const preventInvalidNumberKey = (e) => {
    if (
        !(
            (e.key >= "0" && e.key <= "9") ||
            ["Backspace", "Tab", "Delete", "ArrowLeft", "ArrowRight", "."].includes(e.key)
        )
    ) {
        e.preventDefault();
    }
};

export const isValidNumberInput = (value) => /^[0-9]*\.?[0-9]*$/.test(value) || value === "";