export const showError = (errors, field) => {
    if (errors[field] && errors[field].length > 0) {
      return errors[field][0]; 
    }
    return null;
};

