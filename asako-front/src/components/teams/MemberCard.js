import React from "react";

import { Card } from "react-bootstrap";

const MemberCard = ({member}) => {
    return (
        <Card className="member-card mb-4">
            <Card.Body>
                <div className="body">
                    <Card.Title>
                        <h4>{member.name}</h4>
                    </Card.Title>
                    <p>{member.contact.phone}</p>
                    <p>{member.contact.mail}</p>
                    <a href={member.contact.facebook_link} target="_blank" rel="noopener noreferrer">{member.contact.facebook_username}</a>
                </div>
            </Card.Body>
        </Card>
    );
}
export default MemberCard;