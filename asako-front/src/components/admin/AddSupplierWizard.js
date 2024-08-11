import React, { useState } from 'react';

const AddSupplierWizard = ({ children }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    setCurrentStep((prevStep) => Math.min(prevStep + 1, children.length - 1));
  };

  const prevStep = () => {
    setCurrentStep((prevStep) => Math.max(prevStep - 1, 0));
  };

  return (
    <div>
      {React.Children.map(children, (child, index) => {
        return (
          index === currentStep && React.cloneElement(child, { nextStep, prevStep })
        );
      })}
      <div>
        {currentStep > 0 && <button onClick={prevStep}>Précédent</button>}
        {currentStep < children.length - 1 && <button onClick={nextStep}>Suivant</button>}
      </div>
    </div>
  );
};

export default AddSupplierWizard;
