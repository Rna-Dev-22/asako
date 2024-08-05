import React, { lazy } from 'react';
import { Switch, Route } from 'react-router-dom';

const Dashboard = lazy(() => import('../templates/dashboard/Dashboard'));
const Project = lazy(() => import('../pages/admin/ProjectPage'));
const AdminLayout = lazy(() => import('layouts/AdminLayout'));

const AdminRoute = () => {

    return (
        <AdminLayout>
            <Switch>
                <Route exact path="/admin/projects" component={ Project } />
                <Route exact path="/admin/dashboard" component={ Dashboard } />
            </Switch>
        </AdminLayout>
    );
}

export default AdminRoute;