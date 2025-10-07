import React from "react"
import Header from "../../../components/home/Header.jsx"
import SubHeader from "../../../components/home/SubHeader.jsx"
import Offer from "../../../components/home/Offer.jsx";
import Contact from "../../../components/home/Contact.jsx";
import FeatureList from "components/home/FeatureList.jsx";
import "../../../assets/css/client/home/home.scss";
import "../../../assets/css/client/home/offer.scss";


const Home = () => {

    return (
        <>  
            <Header />
            <SubHeader />
            <Offer />
            <FeatureList />
            <Contact />
        </>
    )

}
export default Home