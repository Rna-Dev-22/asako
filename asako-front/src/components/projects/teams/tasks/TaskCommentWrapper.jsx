import { useProfil } from "contexts/ProfilContext.jsx";
import React, { useState } from "react"
import moment from 'moment';
import 'moment/locale/fr';
import taskService from "services/taskService";
import { useParams } from "react-router-dom/cjs/react-router-dom.min";
import ReactQuill from "react-quill";
import { Form } from "react-bootstrap";

const TaskCommentWrapper = ({ commentIndex, comment, card, reload, remove }) => {
    const [data, setData] = useState(comment);
    const { projectId } = useParams();
    const {userInfo, isMe} = useProfil(); 
    const [formComment, setFormComment] = useState(comment.comment);
    const [showInput, setShowInput] = useState(false);
    const canDoAction = () => (userInfo.id === comment.user_id);

    const handleDelete = () => {
        taskService.deleteComment(projectId, card.task_column_id, card.id, comment.id)
            .then(() => {
                remove(commentIndex);
                setFormComment("");
                setShowInput(false);
            })
            .catch(error => console.error(error));
    }

    const handleModify = (event) => {
        event.preventDefault();
        const today = moment().format('YYYY-MM-DD HH:mm:ss');
        const newComment = {
            comment: formComment,
            user_id: userInfo.user_id,
            user_first_name: userInfo.first_name,
            user_last_name: userInfo.last_name,
            send_at: today
        }
        setData(newComment);
        const data = {
            comment: formComment,
            send_at: today
        }
        taskService.modifyComment(data, projectId, card.task_column_id, card.id, comment.id)
        .then(() => {
            reload();
            setFormComment("");
            setShowInput(false);
        })
        .catch(error => console.error(error));
    }
    
    const handleReset = (event) => {
        setFormComment(comment.comment);
        setShowInput(false);
    }

    return (
        <div className="comment-wrapper">
            <div className="user-avatar-wrapper">
                <div className="user-avatar">
                    <i className="bi bi-person"></i>
                </div>
            </div>
            <div className="comment-content">
                <div className="comment-header">
                    <span className="comment-author">
                        {`${data.user_first_name} ${data.user_last_name}`} 
                    </span>
                    {isMe(data.user_id) && '(vous)'}
                    <span className="comment-time"> {moment(data.send_at, 'YYYY-MM-DD HH:mm:ss').locale('fr').format('lll')} ({moment(data.send_at, 'YYYY-MM-DD HH:mm:ss').locale('fr').fromNow()}) </span>
                </div>
                {!showInput ? 
                <>
                <div className="comment-text">
                    <div dangerouslySetInnerHTML={{ __html: data.comment }} />
                </div>
                {canDoAction() && 
                    <div className="action">
                        <span onClick={() => setShowInput(true)}>Modifier</span> . <span onClick={handleDelete}>Supprimer</span>
                    </div>
                }
                </>
                :
                <Form onSubmit={handleModify} onReset={handleReset}>
                    <ReactQuill 
                    value={formComment} 
                    onChange={(value) => setFormComment(value)} 
                    className="editor"
                    autoFocus
                    placeholder="Écriver un commentaire..."
                    />
                    <button className="asako-btn asako-btn-primary">Sauvegarder</button>
                    <button type="reset" className="asako-btn asako-btn-secondary">Annuler</button>
                </Form> 
                }
            </div>
        </div>
    );
}
export default TaskCommentWrapper;