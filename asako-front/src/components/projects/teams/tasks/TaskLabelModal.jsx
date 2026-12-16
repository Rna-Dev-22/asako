import React from "react";
import OptionModal from "./OptionModal";
import { Form } from "react-bootstrap";

const TaskLabelModal = ({ close }) => {
    return (
        <>
            <OptionModal close={close} title={"Étiquettes"}>
                <div className="labels-container">
                    <div className="search">
                        <Form.Control placeholder="Rechercher une étiquette" autoFocus />
                    </div>

                    <div className="label">
                        <div className="input">
                            <input type="checkbox" name="" id="" />
                        </div>
                        <div className="color">
                            <div className="value" style={{ background: "red" }}>
                                {" "}
                                Mobile{" "}
                            </div>
                        </div>
                        <div className="modify">
                            <i className="bi bi-pencil"></i>
                        </div>
                    </div>

                    <div className="label">
                        <div className="input">
                            <input type="checkbox" name="" id="" />
                        </div>
                        <div className="color">
                            <div className="value" style={{ background: "blue" }}>
                                {" "}
                                Mobile{" "}
                            </div>
                        </div>
                        <div className="modify">
                            <i className="bi bi-pencil"></i>
                        </div>
                    </div>
                    <div className="label">
                        <div className="input">
                            <input type="checkbox" name="" id="" />
                        </div>
                        <div className="color">
                            <div className="value" style={{ background: "green" }}>
                                {" "}
                                Mobile{" "}
                            </div>
                        </div>
                        <div className="modify">
                            <i className="bi bi-pencil"></i>
                        </div>
                    </div>
                    <div className="label">
                        <div className="input">
                            <input type="checkbox" name="" id="" />
                        </div>
                        <div className="color">
                            <div className="value" style={{ background: "purple" }}>
                                {" "}
                                Mobile{" "}
                            </div>
                        </div>
                        <div className="modify">
                            <i className="bi bi-pencil"></i>
                        </div>
                    </div>
                    <div className="label">
                        <div className="input">
                            <input type="checkbox" name="" id="" />
                        </div>
                        <div className="color">
                            <div className="value" style={{ background: "yellow" }}>
                                {" "}
                                Mobile{" "}
                            </div>
                        </div>
                        <div className="modify">
                            <i className="bi bi-pencil"></i>
                        </div>
                    </div>
                    <div className="label">
                        <div className="input">
                            <input type="checkbox" name="" id="" />
                        </div>
                        <div className="color">
                            <div className="value" style={{ background: "pink" }}>
                                {" "}
                                Mobile{" "}
                            </div>
                        </div>
                        <div className="modify">
                            <i className="bi bi-pencil"></i>
                        </div>
                    </div>

                    <button type="button" className="new-label asako-btn-primary">
                        Ajouter une nouvelle étiquette
                    </button>
                </div>
            </OptionModal>
        </>
    );
};
export default TaskLabelModal;
