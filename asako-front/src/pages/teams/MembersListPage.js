import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import MemberCard from "components/teams/MemberCard";

import { Col, Row } from "react-bootstrap";

import "../../assets/css/teams/members-list.scss";
import NewMemberModal from "components/teams/NewMemberModal";
import teamService from "services/teamService";

const MembersListPage = () => {
    const { projectId } = useParams();
    const [members, setMembers] = useState([]);

    const loadData = useCallback(() => {
        teamService.getMemberByProjectId(projectId)
        .then(result => setMembers(result))
        .catch(error => console.error(error));
    }, [projectId]);
    
    useEffect(() => {
        loadData();
    }, [loadData]);


    return (
        <>
            <div className="members-list-container">
                <h1>Listes des <span>responsables</span></h1>
                <NewMemberModal projectId={projectId} loadData={loadData}/>
                <Row>
                    {members.map(member => 
                    <Col md={3} key={member.id}>
                        <MemberCard member={member} loadData={loadData}/>
                    </Col>
                    )}
                </Row>
            </div>
        </>
    )
}
export default MembersListPage;