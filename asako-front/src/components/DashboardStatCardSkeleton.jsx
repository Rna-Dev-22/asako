import React from "react";
import SkeletonLoaderBlock from "./SkeletonLoaderBlock";

const DashboardStatCardSkeleton = ({ withIcon = false }) => (
    <div className="card dashboard-skeleton-card">
        <div className="card-body pb-0">
            <div className="d-flex justify-content-between align-items-center">
                <SkeletonLoaderBlock width="65%" height="1rem" />
                {withIcon && (
                    <SkeletonLoaderBlock width="1.5rem" height="1.5rem" borderRadius="50%" />
                )}
            </div>
            <SkeletonLoaderBlock width="45%" height="2rem" className="mt-3 mb-4" />
        </div>
    </div>
);

export default DashboardStatCardSkeleton;