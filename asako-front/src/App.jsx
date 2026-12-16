import React from "react";
import { Route, Switch, Redirect } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Home from "./pages/client/home/Home.jsx";
import Login from "./pages/client/home/Login.jsx";
import Sign from "./pages/client/home/Sign.jsx";
import ProjectRoute from "./routes/ProjectRoute.jsx";
import DefinePassword from "pages/client/home/DefinePassword.jsx";
import { ProfilProvider } from "contexts/ProfilContext.jsx";
import { ProjectLookupProvider } from "contexts/ProjectLookupContext.jsx";
import ProjectPage from "pages/admin/ProjectPage.jsx";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./App.scss";
import "./index.scss";
import "react-toastify/dist/ReactToastify.css";
import ForgotPassword from "pages/client/home/ForgotPassword.jsx";
import VerifyCode from "pages/client/home/VerifyCode.jsx";
import ResetPassword from "pages/client/home/ResetPassword.jsx";
import CatalogueRoute from "routes/CatalogueRoute.jsx";
import CatalogueDetail from "routes/CatalogueDetail.jsx";
import { CatalogueProvider } from "routes/CatalogueContext.jsx";

export default function App() {
    return (
        <>
            <ProfilProvider>
                <CatalogueProvider>
                    <ToastContainer limit={3} />
                    <ProjectLookupProvider>
                        <Switch>
                            <Route path="/home" component={Home} />
                            <Route path="/members/define-password/:token" component={DefinePassword} />
                            <Route path="/login" component={Login} />
                            <Route path="/sign" component={Sign} />
                            <Route exact path="/projects/choose" component={ProjectPage} />
                            <Route path="/catalogue" component={CatalogueRoute} />
                            <Route path="/catalogue-profil" component={CatalogueDetail} />
                            <Route path="/projects/:projectId" component={ProjectRoute} />
                            <Route path="/forgot-password" component={ForgotPassword} />
                            <Route path="/VerifyCode" component={VerifyCode} />
                            <Route path="/reset-password" component={ResetPassword} />
                            <Route path="/DefinePassword" component={DefinePassword} />
                            <Redirect to="/home" />
                        </Switch>
                    </ProjectLookupProvider>
                </CatalogueProvider>
            </ProfilProvider>
        </>
    );
}
