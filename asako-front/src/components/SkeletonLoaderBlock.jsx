import React from "react";

const SkeletonLoaderBlock = ({ width = "80px", height = "1.75rem", borderRadius, className = "" }) => (
    <div
        className={`skeleton-block ${className}`}
        style={{ width, height, ...(borderRadius ? { borderRadius } : {}) }}
    ></div>
);

export default SkeletonLoaderBlock;