import React from "react";
import { Carousel } from "react-bootstrap"
import '../../assets/css/client/home/homeCarousel.css'

const HomeCarousel = () => {
    const baseImg = "/home/";
    const carouselImages = ["page.png"];

    return (
        <Carousel className="carousel-container">
            {carouselImages.map((image, index) => 
            <Carousel.Item key={index}>
                <img src={`${baseImg}${image}`} alt="carousel" />
                <Carousel.Caption>
                <h3>First slide label</h3>
                <p>Nulla vitae elit libero, a pharetra augue mollis interdum.</p>
                </Carousel.Caption>
            </Carousel.Item>
            )}
        </Carousel>
    )
}

export default HomeCarousel