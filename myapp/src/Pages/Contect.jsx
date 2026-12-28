import React from "react";
import { BrowserRouter } from "react-router-dom";
export default function Contect(){

    return(

        <>
        
         <div className="containercu">

            <div className="boxcontect">
                <p className="boxcontectp1">CONTACT <span>Us</span> </p>
                <div className="boxcontectp2"></div>
            </div>
            <div className="boxcontectaddress">
               <div className="boximg">
                <img src="/img/contact_img.png" alt="" />
               </div>
               <div className="boxaddress">
                <p className="boxaddress1">Our Store</p>
                <p className="boxaddress2">54709 Willms Station  <br />Suite 350, Washington, USA</p>
                <p className="boxaddress3">Tel: (415) 555-0132 <br />Email: admin@forever.com</p>
                <p className="boxaddress4">Careers at Forever</p>
                <p className="boxaddress5">Learn more about our teams and job openings.</p>
                
               <button type="submit" className="boxaddressbtn">Explore Jobs</button>
               </div>


            </div>
         </div>
         
        
        </>
    )

}