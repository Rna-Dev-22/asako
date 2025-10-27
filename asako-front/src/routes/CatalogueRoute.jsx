import React from 'react';
import { Switch, Route, useRouteMatch } from 'react-router-dom';
import Catalogue from 'pages/admin/CatalogueClient ';
import LoginCatalogue from 'pages/catalogueClient/LoginCatalogue';
import CatalogueProfil from 'pages/catalogueClient/catalogueProfil';

const CatalogueRoute = () => {
    const { path } = useRouteMatch();

    return (
            <Switch>
                <Route exact path={`${path}/`} component={Catalogue} />
                <Route exact path={`${path}/Login`} component={LoginCatalogue} />
                <Route exact path={`${path}/Profil`} component={CatalogueProfil} />
            </Switch>
    );
};

export default CatalogueRoute;