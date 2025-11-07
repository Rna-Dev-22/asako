import React from 'react';
import { Switch, Route, useRouteMatch } from 'react-router-dom';
import Catalogue from 'pages/admin/CatalogueClient ';

const CatalogueRoute = () => {
    const { path } = useRouteMatch();

    return (
            <Switch>
                <Route exact path={`${path}/:name`} component={Catalogue} />
            </Switch>
    );
};

export default CatalogueRoute;