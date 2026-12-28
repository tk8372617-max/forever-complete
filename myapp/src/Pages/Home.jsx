import React, { useEffect, useState } from "react";
import { loadProducts } from "../api";
import TopPicks from "../Components/TopPicks";
import Card from "../Components/Card";
import HeroSlider from "../Components/HeroSlider";
import NewsletterForm from "../Components/NewsletterForm";
import ShopByCategory from "../Components/ShopByCategory";

import {
  OfferBanner,
  SeasonCollection,
  ReviewSection
} from "../Components/StorefrontExtras";

export default function Home() {

  const [data, setData] = useState([]);

  useEffect(() => {
    loadProducts()
      .then((products) => {
        setData(Array.isArray(products) ? products : []);
      })
      .catch((error) => console.log(error));
  }, []);

  return (
    <>

      {/* ================= Hero Slider ================= */}

      <HeroSlider />


      {/* ================= Shop By Category ================= */}

      <ShopByCategory />


      {/* ================= Latest Collections ================= */}

      <div className="containerls">

        <div className="lcbox">

          <div className="lsboxls">

            <div className="lsboxtext">
              <p>
                LATEST <span>COLLECTIONS</span>
              </p>
            </div>

            <div className="lsboxline"></div>

          </div>

          <p className="lcboxp">
            Discover the latest fashion trends and
            explore our collection of everyday styles.
          </p>

        </div>

        <div className="lxcart1">

          {data.slice(0, 5).map((item) => (

            <Card
              key={item.id ?? item._id}
              data={item}
            />

          ))}

        </div>

      </div>


      {/* ================= Special Offer ================= */}

      <OfferBanner products={data} />


      {/* ================= Men & Women Collection ================= */}

      <SeasonCollection />


      {/* ================= Featured Picks ================= */}

      <div className="containerofbs">

        <div className="boxofbs1">

          <div className="lcbox">

            <div className="lsboxls">

              <div className="lsboxtext">

                <p>
                  FEATURED <span>PICKS</span>
                </p>

              </div>

              <div className="lsboxline"></div>

            </div>

            <p className="lcboxp">
              Explore more styles from our collection
              and find your next favourite outfit.
            </p>

          </div>

        </div>

        <div className="boxofbs2">

          {data.slice(10, 15).map((item) => (

            <Card
              key={item.id ?? item._id}
              data={item}
            />

          ))}

        </div>

      </div>


      {/* ================= Top Picks For You ================= */}

      <TopPicks products={data} />


      {/* ================= Customer Reviews ================= */}

      <ReviewSection />


      {/* ================= Store Policies ================= */}

      <div className="conatinerpolicy">

        <div className="boxofpolicy1">

          <div className="boxpolicyeep">

            <img
              src="/img/download4.png"
              alt="Exchange policy"
            />

            <p className="boxpolicyeep1">
              Easy Exchange Policy
            </p>

            <p className="boxpolicyeep2">
              We offer hassle free exchange policy
            </p>

          </div>


          <div className="boxpolicydrp">

            <img
              src="/img/download5.png"
              alt="Return policy"
            />

            <p className="boxpolicyeep1">
              7 Days Return Policy
            </p>

            <p className="boxpolicyeep2">
              We provide 7 days free return policy
            </p>

          </div>


          <div className="boxpolicybcs">

            <img
              src="/img/download6.png"
              alt="Customer support"
            />

            <p className="boxpolicyeep1">
              Best customer support
            </p>

            <p className="boxpolicyeep2">
              We provide 24/7 customer support
            </p>

          </div>

        </div>


        {/* ================= Working Newsletter ================= */}

        <NewsletterForm />

      </div>

    </>
  );

}