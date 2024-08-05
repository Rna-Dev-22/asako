import './App.scss';
import React, { Suspense, lazy } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import "bootstrap-icons/font/bootstrap-icons.css";
import "./index.css";
import { Route, Switch, Redirect } from 'react-router-dom';


import Spinner from 'templates/shared/Spinner';

const Home = lazy(() => import('./pages/client/home/Home'));
const Login = lazy(() => import('./pages/client/home/Login'));
const AdminRoute = lazy(() => import('./routes/AdminRoute'));


export default function App() {
  return (
    <Suspense fallback={<Spinner/>}>
      <Switch>
        <Route path="/home" component={ Home } />
        <Route path="/login" component={ Login } />
        <Route path="/admin/:path?" component={ AdminRoute } />
        <Redirect to="/home"/>  
      </Switch>
    </Suspense>
  );
}
