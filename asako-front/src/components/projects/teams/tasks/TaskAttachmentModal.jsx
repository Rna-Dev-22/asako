import React from "react";
import OptionModal from "./OptionModal";
import taskService from "services/taskService";
import { useParams } from "react-router-dom/cjs/react-router-dom.min";

import moment from 'moment';

const TaskAttachmentModal = ({card, close, added, update, cardIndex}) => {
    const { projectId} = useParams();

    const handleAddAttachment = (event) => {
        const file = event.target.files[0];
        const formData = new FormData();
        formData.append('attachment', file);
        formData.append('send_at', moment().format('YYYY-MM-DD HH:mm:ss'));
    
        taskService.addAttachment(formData, projectId, card.task_column_id, card.id)
        .then(() => {
            added();
            const tempCard = {...card, nb_attachment: card.nb_attachment + 1};
            update(tempCard, cardIndex);
        })
        .catch(error => console.error(error));
    };

    return (
        <OptionModal close={close} title={"Pièces Jointes"}>
            <div className="attachment-container">
                <div className="form-group">
                    <label htmlFor="attachment">
                        Ajouter une pièce jointe ...
                        <input 
                        type="file" 
                        name="attachment" 
                        id="attachment"
                        onChange={ handleAddAttachment } />
                    </label>
                </div>
            </div>
        </OptionModal>
    )
}

export default TaskAttachmentModal;