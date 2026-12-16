import React from "react";
import { Switch, Route, useRouteMatch } from "react-router-dom";

import Dashboard from "pages/admin/Dashboard.jsx";
import SupplierPage from "../pages/admin/SupplierPage.jsx";
import SupplierDetailPage from "../pages/admin/SupplierDetailPage.jsx";
import AddSupplierPage from "../pages/admin/AddSupplierPage.jsx";
import MembersListPage from "pages/teams/MembersListPage.jsx";
import ProjectLayout from "layouts/ProjectLayout.jsx";
import CashMovement from "pages/projects/cashing/CashMovementPage.jsx";
import TaskPage from "pages/projects/teams/TaskPage.jsx";
import { TaskProvider } from "contexts/TaskContext.jsx";
import OrderPage from "pages/projects/clients/OrderPage";
import NewOrderPage from "pages/projects/clients/NewOrderPage";
import OrderDetailPage from "pages/projects/clients/OrderDetailPage";
import TrainingsPage from "pages/projects/trainings/TrainingsPage.jsx";
import TrainingDetailPage from "pages/projects/trainings/TrainingDetailPage.jsx";
import StudentsListPage from "pages/projects/students/StudentsListPage.jsx";
import RemunerationIndex from "pages/projects/remuneration/RemunerationIndex.jsx";
import ParametreRemuneration from "pages/projects/remuneration/ParametreRemuneration.jsx";
import MemberDetailsPage from "components/teams/MemberDetailsPage.jsx";
import ClientsListPage from "pages/clients/ClientsListPage.jsx";
import ClientDetailsPage from "components/clients/ClientDetailsPage.jsx";
import ProductPage from "pages/projects/Products/ProductPage.jsx";
import InvoiceListPage from "pages/invoices/InvoiceListPage.jsx";
import InvoiceDetailPage from "components/invoices/InvoiceDetailPage.jsx";
import FacebookPage from "pages/facebook/FacebookPage.jsx";
import FacebookMessengerPage from "pages/facebook/FacebookMessengerPage";
import PromotionDetailsPage from "pages/projects/trainings/PromotionDetailsPage.jsx";

const ProjectRoute = () => {
    const { path } = useRouteMatch();

    return (
        <ProjectLayout>
            <Switch>
                <Route exact path={`${path}/suppliers`} component={SupplierPage} />
                <Route exact path={`${path}/suppliers/:id`} component={SupplierDetailPage} />
                <Route exact path={`${path}/add-suppliers`} component={AddSupplierPage} />
                <Route exact path={`${path}/dashboard`} component={Dashboard} />
                <Route exact path={`${path}/teams/members`} component={MembersListPage} />
                <Route exact path={`${path}/teams/trainers`} component={MembersListPage} />
                <Route exact path={`${path}/cash-movements/flows`} component={CashMovement} />
                <Route exact path={`${path}/orders`} component={OrderPage} />
                <Route exact path={`${path}/new-order`} component={NewOrderPage} />
                <Route exact path={`${path}/orders/:orderId`} component={OrderDetailPage} />
                <Route exact path={`${path}/trainings`} component={TrainingsPage} />
                <Route exact path={`${path}/trainings/new`} component={TrainingsPage} />
                <Route exact path={`${path}/trainings/:trainingId`} component={TrainingDetailPage} />
                <Route exact path={`${path}/remuneration`} component={RemunerationIndex} />
                <Route exact path={`${path}/students`} component={StudentsListPage} />
                <Route exact path={`${path}/parametre`} component={ParametreRemuneration} />
                <Route exact path={`${path}/members/:memberId`} component={MemberDetailsPage} />
                <Route exact path={`${path}/clients`} component={ClientsListPage} />
                <Route exact path={`${path}/parametre`} component={ParametreRemuneration} />
                <Route exact path={`${path}/products`} component={ProductPage} />
                <Route exact path={`${path}/clients/:clientId`} component={ClientDetailsPage} />
                <Route exact path={`${path}/invoices`} component={InvoiceListPage} />
                <Route exact path={`${path}/invoices/:invoiceId`} component={InvoiceDetailPage} />
                <Route exact path={`${path}/facebook`} component={FacebookPage} />
                <Route exact path={`${path}/facebook/messages`} component={FacebookMessengerPage} />
                <Route
                    exact
                    path={`${path}/trainings/:trainingId/promotion/:promotionId`}
                    component={PromotionDetailsPage}
                />
                <TaskProvider>
                    <Route exact path={`${path}/teams/tasks`} component={TaskPage} />
                    <Route exact path={`${path}/tasks`} component={TaskPage} />
                </TaskProvider>
            </Switch>
        </ProjectLayout>
    );
};

export default ProjectRoute;
