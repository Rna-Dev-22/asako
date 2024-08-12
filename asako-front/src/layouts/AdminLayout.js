import React from "react";

import Navbar from '../templates/shared/Navbar';
import Sidebar from '../templates/shared/Sidebar';
import SettingsPanel from '../templates/shared/SettingsPanel';
import Footer from '../templates/shared/Footer';
import "../assets/css/admin/template.scss";

const AdminLayout = ({ children }) => {
    return (
        <>
            <div className="container-scroller">
                <Navbar />
                    <div className="container-fluid page-body-wrapper">
                        <Sidebar />
                        <div className="main-panel">
                            <div className="content-wrapper">
                                { children }
                                {/* <SettingsPanel /> */}
                            </div>
                        <Footer />
                    </div>
                </div>
            </div>
        </>
    );
}
export default AdminLayout;