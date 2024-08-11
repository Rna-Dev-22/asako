import './App.scss';
import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import "bootstrap-icons/font/bootstrap-icons.css";
import "./index.scss";
import { Route, Switch, Redirect } from 'react-router-dom';

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Home from './pages/client/home/Home';
import Login from './pages/client/home/Login';
import AdminRoute from './routes/AdminRoute';

export default function App() {
  return (
    <> 
      <ToastContainer/>
      <Switch>
        <Route path="/home" component={ Home } />
        <Route path="/login" component={ Login } />
        <Route path="/admin/:path?" component={ AdminRoute } />
        <Redirect to="/home"/>  
      </Switch>
    </>
  );
}
