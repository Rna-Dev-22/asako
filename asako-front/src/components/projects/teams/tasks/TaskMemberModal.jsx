import React, { useEffect, useMemo, useState } from "react";
import { Form, Spinner } from "react-bootstrap";
import { useParams } from "react-router-dom";
import taskService from "services/taskService";
import debounce from "lodash.debounce";
import notifyService from "services/notifyService";
import OptionModal from "./OptionModal";
import "assets/css/projects/teams/TaskMemberModal.scss";

const TaskMemberModal = ({ card, close }) => {
    const { projectId } = useParams();
    const loaderCount = 3;

    const [memberInCard, setMemberInCard] = useState([]);
    const [memberNotInCard, setMemberNotInCard] = useState([]);
    const [filterName, setFilterName] = useState("");
    const [onLoad, setOnLoad] = useState(true);

    // Mémorisé : sinon un nouveau debounce est créé à chaque rendu et ne regroupe rien
    const handleFilter = useMemo(
        () =>
            debounce((term) => {
                taskService
                    .getMemberInAndNotInCardByName(term, projectId, card.task_column_id, card.id)
                    .then((result) => {
                        setMemberInCard(result.user_in_card);
                        setMemberNotInCard(result.user_not_in_card);
                        setOnLoad(false);
                    })
                    .catch((error) => notifyService.error(error));
            }, 300),
        [projectId, card.task_column_id, card.id],
    );

    useEffect(() => {
        handleFilter(filterName);
        return () => handleFilter.cancel();
    }, [filterName, handleFilter]);

    const removeFromCard = (memberIndex) => {
        const memberToMove = memberInCard[memberIndex];
        const tempMemberInCard = [...memberInCard];
        const tempMemberNotInCard = [...memberNotInCard];

        tempMemberInCard[memberIndex].load = true;
        setMemberInCard(tempMemberInCard);

        taskService
            .removeMemberFromCard(memberToMove.user_id, projectId, card.task_column_id, card.id)
            .then(() => {
                const tempMemberInCard = [...memberInCard];
                tempMemberInCard[memberIndex].load = false;
                tempMemberInCard.splice(memberIndex, 1);
                tempMemberNotInCard.push(memberToMove);
                setMemberInCard(tempMemberInCard);
                setMemberNotInCard(tempMemberNotInCard);
                notifyService.success(
                    <div>
                        <strong>
                            {memberToMove.first_name} {memberToMove.last_name}
                        </strong>{" "}
                        a bien été enlevé de la carte <strong>{card.name}</strong>
                    </div>,
                );
            })
            .catch((error) => console.error(error));
    };

    const addToCard = (memberIndex) => {
        const memberToMove = memberNotInCard[memberIndex];
        const tempMemberNotInCard = [...memberNotInCard];
        const tempMemberInCard = [...memberInCard];

        memberNotInCard[memberIndex].load = true;
        setMemberNotInCard(tempMemberNotInCard);

        taskService
            .addMemberToCard(memberToMove.user_id, projectId, card.task_column_id, card.id)
            .then(() => {
                const tempMemberNotInCard = [...memberNotInCard];
                tempMemberNotInCard[memberIndex].load = false;
                tempMemberNotInCard.splice(memberIndex, 1);
                tempMemberInCard.push(memberToMove);
                setMemberInCard(tempMemberInCard);
                setMemberNotInCard(tempMemberNotInCard);
                notifyService.success(
                    <div>
                        <strong>
                            {memberToMove.first_name} {memberToMove.last_name}
                        </strong>{" "}
                        a bien été ajouté à la carte <strong>{card.name}</strong>
                    </div>,
                );
            })
            .catch((error) => console.error(error));
    };

    return (
        <OptionModal
            close={close}
            title={"Membres"}
            dialogClassName="member-modal-dialog"
            contentClassName="member-modal-content"
        >
            <div className="member-modal-container compact-view">
                <div className="search-input-container">
                    <Form.Control
                        autoFocus
                        placeholder="Rechercher un membre..."
                        value={filterName}
                        onChange={(event) => setFilterName(event.target.value)}
                        className="member-search-input"
                    />
                    <i className="bi bi-search search-icon"></i>
                </div>

                <div className="members-section">
                    <div className="members-list">
                        <h6 className="section-title">Membres dans la carte</h6>
                        {onLoad && (
                            <div className="loader-container">
                                {Array.from({ length: loaderCount }).map((_, index) => (
                                    <div className="member-skeleton" key={index}></div>
                                ))}
                            </div>
                        )}
                        {!onLoad && memberInCard.length === 0 && (
                            <div className="empty-state">Aucun membre dans cette carte</div>
                        )}
                        {memberInCard.map((member, index) => (
                            <div className="modal-member-card" key={member.id}>
                                <div className="member-avatar">
                                    <i className="bi bi-person-fill"></i>
                                </div>
                                <div className="member-info">
                                    <span className="member-name">{`${member.first_name} ${member.last_name}`}</span>
                                    {member.load && <Spinner size="sm" className="member-spinner" />}
                                </div>
                                <div className="member-action">
                                    <i className="bi bi-x remove-icon" onClick={() => removeFromCard(index)}></i>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="members-list">
                        <h6 className="section-title">Membres du projet</h6>
                        {onLoad && (
                            <div className="loader-container">
                                {Array.from({ length: loaderCount }).map((_, index) => (
                                    <div className="member-skeleton" key={index}></div>
                                ))}
                            </div>
                        )}
                        {!onLoad && memberNotInCard.length === 0 && (
                            <div className="empty-state">Aucun autre membre disponible</div>
                        )}
                        {memberNotInCard.map((member, index) => (
                            <div className="modal-member-card" key={member.id} onClick={() => addToCard(index)}>
                                <div className="member-avatar">
                                    <i className="bi bi-person"></i>
                                </div>
                                <div className="member-info">
                                    <span className="member-name">{`${member.first_name} ${member.last_name}`}</span>
                                    {member.load && <Spinner size="sm" className="member-spinner" />}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </OptionModal>
    );
};

export default TaskMemberModal;
