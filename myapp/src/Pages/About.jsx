import React from "react";
import { BrowserRouter } from "react-router-dom";
export default function About(){
 
    return(
        <>
         <div className="containerabout">

            <div className="boxabout1">
               
                <p className="box1aboutp1">ABOUT <span>US</span></p>
              
               <div className="box1aboutp2"></div>
            </div>
            <div className="boxabout2">

                <div className="boxabout2imgp">
                    <img src="/img/about_img.png" alt="" />
                </div>
                <div className="boxabout2imgp1">

                    <p>Forever was born out of a passion for innovation 
                       and a desire to revolutionize the way people shop online. Our 
                       journey began with a simple idea: to provide a platform where customers can easily discover, 
                       explore, and purchase a wide range of products from the comfort of their homes.
                    </p>

                    <p>Since our inception, we've worked tirelessly to curate a diverse selection 
                        of high-quality products that cater to every taste and preference. From fashion and
                         beauty to electronics and home essentials, 
                        we offer an extensive collection sourced from trusted brands and suppliers.
                    </p>
                    <b>Our Mission</b>
                    
                    <p>Our mission at Forever is to empower customers with choice, convenience,
                         and confidence. We're dedicated to providing a seamless shopping experience that
                         exceeds expectations, from browsing and ordering to delivery and beyond.</p>

                </div>
            </div>
            <div className="boxabout3">
                <p className="boxabout3p1">WHY <span>CHOOSE US</span></p>
                <div className="boxabout3p2"></div>
            </div>
            <div className="boxabout4">
                <div className="boxabout4qa">
                    <div className="boxabout4qa1">
                        <b>Quality Assurance:</b>
                        <p>We meticulously select and vet each product to ensure it meets our stringent quality standards.</p>
                    </div>
                </div>
                <div className="boxabout4c">
                    <div className="boxabout4c1">
                         <b>Convenience:</b>
                        <p>With our user-friendly interface and hassle-free ordering process,
                             shopping has never been easier.</p>
                    </div>
                </div>
                <div className="boxabout4ecs">
                     
                     <div className="boxabout4ecs1">
                         <b>Exceptional Customer Service:</b>
                        <p>Our team of dedicated professionals is here to
                             assist you the way,
                             ensuring your satisfaction is our top priority.</p>
                     </div>

                </div>
                


            </div>
         </div>
        
        
        </>
    )
}