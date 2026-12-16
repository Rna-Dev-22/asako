import moment from "moment";
import React, { useState } from "react";
import { Form } from "react-bootstrap";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { useParams } from "react-router-dom/cjs/react-router-dom.min";
import taskService from "services/taskService";

const AddTaskComment = ({ card, showInput, setShowInput, commentAdded, reload }) => {
    const { projectId } = useParams();
    const [formComment, setFormComment] = useState("");

    const handleSubmit = (event) => {
        event.preventDefault();
        const today = moment().format("YYYY-MM-DD HH:mm:ss");
        const data = {
            comment: formComment,
            send_at: today,
        };
        taskService
            .addComment(data, projectId, card.task_column_id, card.id)
            .then((result) => {
                setFormComment("");
                commentAdded(result);
            })
            .catch((error) => {
                console.error(error);
            });
    };

    const handleReset = () => {};

    return (
        <>
            <div className="comment-wrapper">
                <div className="user-avatar-wrapper">
                    <div className="user-avatar">
                        <i className="bi bi-person"></i>
                    </div>
                </div>
                {!showInput ? (
                    <div className="add-comment" onClick={() => setShowInput(true)}>
                        <p>Écriver un commentaire ...</p>
                    </div>
                ) : (
                    <Form onSubmit={handleSubmit} onReset={handleReset}>
                        <ReactQuill
                            value={formComment}
                            onChange={(value) => setFormComment(value)}
                            className="editor"
                            autoFocus
                            placeholder="Écriver un commentaire..."
                        />
                        <button className="asako-btn asako-btn-primary">Sauvegarder</button>
                        <button
                            type="button"
                            className="asako-btn asako-btn-secondary"
                            onClick={() => setShowInput(false)}
                        >
                            Annuler
                        </button>
                    </Form>
                )}
            </div>
        </>
    );
};

export default AddTaskComment;
