import React from 'react';
import { Switch, Route } from 'react-router-dom';

import Dashboard from '../templates/dashboard/Dashboard';
import ProjectPage from '../pages/admin/ProjectPage';
import SupplierPage from '../pages/admin/SupplierPage';
import SupplierDetailPage from '../pages/admin/SupplierDetailPage';
import AddSupplierPage from '../pages/admin/AddSupplierPage';
import AdminLayout from 'layouts/AdminLayout';
import MembersListPage from 'pages/teams/MembersListPage';

const AdminRoute = () => {
    return (
        <AdminLayout>
            <Switch>
                <Route exact path="/admin/projects" component={ ProjectPage } />
                <Route exact path="/admin/suppliers" component={ SupplierPage } />
                <Route exact path="/admin/suppliers/:id" component={ SupplierDetailPage } />
                <Route exact path="/admin/add-suppliers" component={ AddSupplierPage } />
                <Route exact path="/admin/dashboard" component={ Dashboard } />
                <Route exact path="/admin/projects/:projectId/teams" component={ MembersListPage } />
            </Switch>
        </AdminLayout>
    );
}

export default AdminRoute;