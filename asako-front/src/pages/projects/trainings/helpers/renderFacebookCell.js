import React from "react";

export const renderFacebookCell = (s) => {
    const name = (s.facebook_name || "").trim();
    const link = (s.facebook_link || "").trim();

    const prettyLink = (() => {
        if (!link) return "";
        try {
            const u = new URL(link);
            const host = u.hostname.replace(/^www\./, "");
            const path = u.pathname.replace(/\/$/, "");
            return `${host}${path}`;
        } catch {
            return link;
        }
    })();

    if (name && link)
        return (
            <a href={link} target="_blank" rel="noopener noreferrer">
                {name}
            </a>
        );

    if (name) return <span>{name}</span>;

    if (link)
        return (
            <a href={link} target="_blank" rel="noopener noreferrer">
                {prettyLink}
            </a>
        );

    return <span className="text-muted">Non renseigné</span>;
};
