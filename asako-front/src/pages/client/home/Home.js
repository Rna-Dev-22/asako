import React from "react"
import Header from "../../../components/home/Header"
import HomeCarousel from "../../../components/home/HomeCarousel"
import "../../../assets/css/client/home/home.scss";
import "../../../assets/css/client/home/offer.scss";
import Offer from "../../../components/home/Offer";
import Contact from "../../../components/home/Contact";
import Land from "components/home/Land";


const Home = () => {

    return (
        <>  
            <Header />
            <div className="offer-container" id="offer">
                {/* <Land /> */}
                <HomeCarousel />
                <Offer />
                <div id="offer" />
            </div>
            <Contact />
        </>
    )

}
export default Home