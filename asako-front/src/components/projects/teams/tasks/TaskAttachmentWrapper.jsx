import moment from "moment";
import React, { useEffect, useState } from "react";
import { Spinner } from "react-bootstrap";
import { useParams } from "react-router-dom/cjs/react-router-dom.min";
import taskService from "services/taskService";
import utilService from "services/utilService";

const TaskAttachmentWrapper = ({attachment, card, reload, update, cardIndex}) => {
    const { projectId} = useParams();
    const [url, setUrl] = useState("");
    const [onDownload, setOnDownload] = useState(false);
    const [onRemove, setOnRemove] = useState(false);

    useEffect(() => {
        utilService.getFile(attachment.attachment)
        .then(result => {setUrl(result);})
        .catch(error => console.error(error));
    }, [attachment.attachment]);

    const handleRemoveAttachment = () => {
        if (onRemove) return;
        setOnRemove(true);

        taskService.removeAttachment(attachment.id, projectId, card.task_column_id, card.id)
        .then(() => {
            reload();
            const newAttachments = card.attachments.map(a =>
                a.id === attachment.id ? { ...a, deleted_at: new Date().toISOString() } : a
            );
            const tempCard = {
                ...card,
                attachments: newAttachments,
                nb_attachment: newAttachments.filter(a => !a.deleted_at).length
            };
            update(cardIndex, tempCard);
        })
        .catch(error => console.error(error))
        .finally(() => setOnRemove(false));
    }

    const handleDownloadFile = () => {
        if (onDownload) return;
        setOnDownload(true);
        utilService.downloadFile(attachment.attachment)
        .then(blob => {
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.download = attachment.filename || 'fichier';
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        })
        .catch(error => console.error(error))
        .finally(() => setOnDownload(false));
    }

    if (attachment.deleted_at) return null;

    return (
        <div className="attachment">
            <a href={url} target="_blank" rel="noopener noreferrer">
                <div className="cover">
                    <img src={url} alt="attachment" />
                </div>
            </a>
            <div className="content">
                <ul>
                    <li className="title">{attachment.filename}</li>
                    <li className="date">{moment(attachment.send_at, 'YYYY-MM-DD HH:mm:ss').locale('fr').format('lll')} ({moment(attachment.send_at, 'YYYY-MM-DD HH:mm:ss').locale('fr').fromNow()})</li>
                    <li className="action"> 
                        <span className={onDownload ? "disabled" : undefined} onClick={handleDownloadFile}>Télécharger {onDownload && <Spinner size="sm"/>}</span> . 
                        <span className={onRemove ? "disabled" : undefined} onClick={handleRemoveAttachment}>Supprimer {onRemove && <Spinner size="sm"/>}</span>
                    </li>
                </ul>
            </div>
        </div>

    );
}
export default TaskAttachmentWrapper;