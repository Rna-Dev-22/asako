import React from 'react';
import { Switch, Route, useRouteMatch } from 'react-router-dom';
import Catalogue from 'pages/admin/CatalogueClient ';
import ProjectLayout from 'layouts/ProjectLayout.jsx';
import LoginCatalogue from 'pages/catalogueClient/LoginCatalogue';

const CatalogueRoute = () => {
    const { path } = useRouteMatch();

    return (
            <Switch>
                <Route exact path={`${path}/`} component={Catalogue} />
                <Route exact path={`${path}/Login`} component={LoginCatalogue} />
            </Switch>
    );
};

export default CatalogueRoute;