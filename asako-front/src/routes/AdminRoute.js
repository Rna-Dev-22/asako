import React from 'react';
import { Switch, Route } from 'react-router-dom';

import Dashboard from 'pages/admin/Dashboard';
import SupplierPage from '../pages/admin/SupplierPage';
import SupplierDetailPage from '../pages/admin/SupplierDetailPage';
import AddSupplierPage from '../pages/admin/AddSupplierPage';
import MembersListPage from 'pages/teams/MembersListPage';
import ProjectLayout from 'layouts/ProjectLayout';
import CashMovement from 'pages/projects/cashing/CashMovementPage';

const AdminRoute = () => {
    return (
        <ProjectLayout>
            <Switch>
                <Route exact path="/projects/:projectId/suppliers" component={ SupplierPage } />
                <Route exact path="/projects/:projectId/suppliers" component={ SupplierPage } />
                <Route exact path="/projects/:projectId/suppliers/:id" component={ SupplierDetailPage } />
                <Route exact path="/projects/:projectId/add-suppliers" component={ AddSupplierPage } />
                <Route exact path="/projects/:projectId/dashboard" component={ Dashboard } />
                <Route exact path="/projects/:projectId/teams" component={ MembersListPage } />
                <Route exact path="/projects/:projectId/cash-movements" component={ CashMovement } />
            </Switch>
        </ProjectLayout>
    );
}

export default AdminRoute;