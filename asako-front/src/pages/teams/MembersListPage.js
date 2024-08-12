import React, { useEffect, useState } from "react";

import MemberCard from "components/teams/MemberCard";

import { Col, Container, Row } from "react-bootstrap";

import "../../assets/css/teams/members-list.scss";
import NewMemberModal from "components/teams/NewMemberModal";

const MembersListPage = () => {
    const [members, setMembers] = useState([]);

    useEffect(() => setMembers(fakeDataMember), []);

    return (
        <>
            <Container className="members-list-container">
                <h1>Listes des <span>responsables</span></h1>
                <NewMemberModal />
                <Row>
                    {members.map(member => 
                    <Col md={4} key={member.id}>
                        <MemberCard member={member}/>
                    </Col>
                    )}
                </Row>
            </Container>
        </>
    )
}
export default MembersListPage;

const fakeDataMember = [
    {
        id: 1,
        name: "Tiavina Malalaniaina",
        contact: {
            phone: "0326613180",
            mail: "tiavinaramia@gmail.com",
            facebook_username: "Tiavina Malalaniaina",
            facebook_link: ""
        },
        poste: "Manager"
    },
    {
        id: 2,
        name: "Tiavina Malalaniaina",
        contact: {
            phone: "0326613180",
            mail: "tiavinaramia@gmail.com",
            facebook_username: "Tiavina Malalaniaina",
            facebook_link: ""
        },
        poste: "Manager"
    },
    {
        id: 3,
        name: "Tiavina Malalaniaina",
        contact: {
            phone: "0326613180",
            mail: "tiavinaramia@gmail.com",
            facebook_username: "Tiavina Malalaniaina",
            facebook_link: ""
        },
        poste: "Manager"
    },
    {
        id: 4,
        name: "Tiavina Malalaniaina",
        contact: {
            phone: "0326613180",
            mail: "tiavinaramia@gmail.com",
            facebook_username: "Tiavina Malalaniaina",
            facebook_link: ""
        },
        poste: "Manager"
    },
]