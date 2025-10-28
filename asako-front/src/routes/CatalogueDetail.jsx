import React from 'react';
import { Switch, Route, useRouteMatch } from 'react-router-dom';
import LoginCatalogue from 'pages/catalogueClient/LoginCatalogue';
import CatalogueProfil from 'pages/catalogueClient/catalogueProfil';

const CatalogueDetail = () => {
    const { path } = useRouteMatch();

    return (
            <Switch>
                <Route exact path={`${path}/`} component={CatalogueProfil} />
                <Route exact path={`${path}/login`} component={LoginCatalogue} />
            </Switch>
    );
};

export default CatalogueDetail;