import './App.scss';
import Home from './pages/client/home/Home';
import 'bootstrap/dist/css/bootstrap.min.css';
import "bootstrap-icons/font/bootstrap-icons.css";
import "./assets/css/base.css";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from 'pages/client/home/Login';
import Sign from 'pages/client/home/Sign';
import ForgotPassword from 'pages/client/home/ForgotPassword';


export default function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="sign" element={<Sign />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}
