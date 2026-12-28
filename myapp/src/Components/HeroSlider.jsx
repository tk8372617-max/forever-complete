import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./HeroSlider.css";

const slides = [
  {
    title: "T-SHIRTS",
    description: "Everyday comfort. Effortless style.",
    images: ["/img/p_img5.png", "/img/p_img8.png"],
    theme: "tees",
  },
  {
    title: "DENIM",
    description: "Timeless layers for every season.",
    images: ["/img/p_img46.png", "/img/p_img52.png"],
    theme: "denim",
  },
  {
    title: "NEW ARRIVALS",
    description: "Refresh your everyday wardrobe.",
    images: ["/img/p_img1.png", "/img/p_img34.png"],
    theme: "arrivals",
  },
];

export default function HeroSlider() {

  const [active, setActive] = useState(0);

  // Automatic Slider
  useEffect(() => {

    const timer = setInterval(() => {

      setActive((index) => (index + 1) % slides.length);

    }, 3000);

    return () => clearInterval(timer);

  }, []);

  // Previous Slide
  const prevSlide = () => {
    setActive(
      (index) => (index - 1 + slides.length) % slides.length
    );
  };

  // Next Slide
  const nextSlide = () => {
    setActive((index) => (index + 1) % slides.length);
  };

  const slide = slides[active];

  return (

    <section
      className="forever-campaign"
      aria-label="Featured collections"
      aria-roledescription="carousel"
    >

      {/* ================= Slider Content ================= */}

      <div
        key={active}
        className={`campaign-slide campaign-${slide.theme}`}
        role="group"
        aria-roledescription="slide"
        aria-label={`${active + 1} of ${slides.length}: ${slide.title}`}
      >

        {/* Left Side Content */}

        <div className="campaign-copy">

          <p className="campaign-eyebrow">
            EXPLORE THE COLLECTION
          </p>

          <h1>{slide.title}</h1>

          <p className="campaign-description">
            {slide.description}
          </p>

          <Link
            className="campaign-link"
            to="/collection"
          >
            SHOP NOW

            <span
              className="campaign-link-icon"
              aria-hidden="true"
            />

          </Link>

        </div>


        {/* Right Side Images */}

        <div className="campaign-photos">

          <div className="campaign-photo campaign-photo-primary">
            <img src={slide.images[0]} alt={slide.title} />
          </div>

          <div className="campaign-photo campaign-photo-secondary">
            <img src={slide.images[1]} alt={slide.title} />
          </div>

        </div>

      </div>


      {/* Previous Arrow */}

      <button
        type="button"
        className="campaign-arrow campaign-prev"
        onClick={prevSlide}
        aria-label="Previous slide"
      >
        <span aria-hidden="true" />
      </button>


      {/* Next Arrow */}

      <button
        type="button"
        className="campaign-arrow campaign-next"
        onClick={nextSlide}
        aria-label="Next slide"
      >
        <span aria-hidden="true" />
      </button>

    </section>
  );
}