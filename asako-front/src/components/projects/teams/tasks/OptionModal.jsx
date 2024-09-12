import React from "react";

const OptionModal = ({ children, close, title }) => {
    return (
        <>
            <div className="option-container">
                <div className="title">
                    { title }
                </div>
                <div className="close" onClick={close}>
                    <i className="bi bi-x"></i>
                </div>
                <div className="content">
                    { children }
                </div>
            </div>
        </>
    )
}
export default OptionModal;