import React, { useEffect, useState } from "react";
import { Col, Form, Row, Spinner } from "react-bootstrap";
import { useParams } from "react-router-dom";
import taskService from "services/taskService";
import debounce from 'lodash.debounce';
import notifyService from "services/notifyService";
import OptionModal from "./OptionModal";

const TaskMemberModal = ({ card, close }) => {
    const { projectId } = useParams();
    const loaderCount = 3;

    const [memberInCard, setMemberInCard] = useState([]);
    const [memberNotInCard, setMemberNotInCard] = useState([]);
    const [filterName, setFilterName] = useState("");
    const [onLoad, setOnLoad] = useState(true);

    const handleFilter = debounce(async (term) => {
        taskService.getMemberInAndNotInCardByName(filterName, projectId, card.task_column_id, card.id)
        .then(result => {
            setMemberInCard(result.user_in_card);
            setMemberNotInCard(result.user_not_in_card);
            setOnLoad(false);
        })
        .catch(error => notifyService.error(error));
    }, 300);

    useEffect(() => {
        handleFilter(filterName);
    }, [projectId, filterName]);

    const removeFromCard = (memberIndex) => {
        const memberToMove = memberInCard[memberIndex];
        const tempMemberInCard = [...memberInCard];
        const tempMemberNotInCard = [...memberNotInCard];

        tempMemberInCard[memberIndex].load = true;
        setMemberInCard(tempMemberInCard);
        
        taskService.removeMemberFromCard(memberToMove.user_id, projectId, card.task_column_id, card.id)
        .then(() => {
            const tempMemberInCard = [...memberInCard];
            tempMemberInCard[memberIndex].load = false;
            tempMemberInCard.splice(memberIndex, 1);
            tempMemberNotInCard.push(memberToMove);
            setMemberInCard(tempMemberInCard);
            setMemberNotInCard(tempMemberNotInCard);
            notifyService.success(
                <div>
                    <strong>{memberToMove.first_name} {memberToMove.last_name}</strong> a bien été enlevé de la carte <strong>{card.name}</strong>
                </div>
            );
        })
        .catch(error => console.error(error));
    }

    const addToCard = (memberIndex) => {
        const memberToMove = memberNotInCard[memberIndex];
        const tempMemberNotInCard = [...memberNotInCard];
        const tempMemberInCard = [...memberInCard];
        
        memberNotInCard[memberIndex].load = true;
        setMemberNotInCard(tempMemberNotInCard);
        
        taskService.addMemberToCard(memberToMove.user_id, projectId, card.task_column_id, card.id)
        .then(() => {
            const tempMemberNotInCard = [...memberNotInCard];
            tempMemberNotInCard[memberIndex].load = false;
            tempMemberNotInCard.splice(memberIndex, 1);
            tempMemberInCard.push(memberToMove);
            setMemberInCard(tempMemberInCard);
            setMemberNotInCard(tempMemberNotInCard);
            notifyService.success(
                <div>
                    <strong>{memberToMove.first_name} {memberToMove.last_name}</strong> a bien été ajouté à la carte <strong>{card.name}</strong>
                </div>
            );
        })
        .catch(error => console.error(error));
    }


    return (
        <OptionModal close={close} title={"Membres"}>
            <div className="member-container">
                <div className="input">
                    <Form.Control 
                    autoFocus
                    placeholder="Rechercher un membre"
                    value={filterName}
                    onChange={(event) => setFilterName(event.target.value)}
                    />
                </div>
                <div className="list-member">
                    <h6>Membre dans la carte</h6>
                    {onLoad && 
                    <>
                        <div className="member-loader"></div>
                        <div className="member-loader"></div>
                        <div className="member-loader"></div>
                    </>
                    }
                    {(memberInCard.length === 0 && !onLoad)&& <p>Aucun membre</p>}
                    {memberInCard.map((member, index) => 
                    <Row className="member" key={member.id} onClick={()=>removeFromCard(index)}>
                        <Col md={1}>
                            <div className="img">
                                <i className="bi bi-person"></i>
                            </div>
                        </Col>
                        <Col md={10} className="name">
                        {`${member.first_name} ${member.last_name}`} {member.load && <Spinner size="sm"/>}
                        </Col>
                        <Col md={1} className="remove">
                            <i className="bi bi-x-lg"></i>
                        </Col>
                    </Row>
                    )}
                </div>

                <div className="list-member">
                    <h6>Membre du projet</h6>
                    {onLoad && 
                    <>
                        {Array.from({ length: loaderCount }, (_, index) => (
                            <div className="member-loader" key={index}></div>
                        ))}
                    </>
                    }
                    {(memberNotInCard.length === 0 && !onLoad)&& <p>Aucun membre</p>}
                    {memberNotInCard.map((member, index) => 
                    <Row key={member.id} className="member" onClick={()=>addToCard(index)}>
                        <Col md={1}>
                            <div className="img">
                                <i className="bi bi-person"></i>
                            </div>
                        </Col>
                        <Col md={10} className="name">
                            {`${member.first_name} ${member.last_name}`} {member.load && <Spinner size="sm"/>}
                        </Col>
                    </Row>
                    )}
                </div>
            </div>
        </OptionModal>
    );
}

export default TaskMemberModal;