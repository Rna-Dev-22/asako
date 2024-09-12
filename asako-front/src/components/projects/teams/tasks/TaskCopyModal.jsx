import React from "react";
import OptionModal from "./OptionModal";

const TaskCopyModal = ({close}) => {

    return (
        <>
            <OptionModal close={close} title={"Copier"}>
                <div className="move-container">
                    <div className="form-group">
                        <label htmlFor="list-column">
                            <i className="bi bi-distribute-horizontal"></i> Colonnes
                        </label>
                        <select 
                        name="" 
                        id="list-column" 
                        placeholder="Colonnes"
                        className="list">
                            <option value="" disabled>Colonne</option>
                            <option value="">P1</option>
                            <option value="">P2</option>
                            <option value="">P3</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="list-column">
                            <i className="bi bi-distribute-vertical"></i> Position
                        </label>
                        <select
                        name=""
                        id="list-position"
                        placeholder="Position"
                        className="position">
                            <option value="" disabled>Position</option>
                            <option value="">1</option>
                            <option value="">2</option>
                            <option value="">3</option>
                            <option value="">4</option>
                            <option value="">5</option>
                            <option value="">6</option>
                        </select>
                    </div>
                    <button type="button" className="asako-btn-primary asako-btn">Copier</button>
                </div>
            </OptionModal>
        </>
    )
}

export default TaskCopyModal;