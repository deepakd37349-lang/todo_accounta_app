import MonkeyBookTrans from "../src/components/MonkeyBookOverlay";
import Footer from "../src/components/Footer";
import QuickView from "../src/components/QuickView";
import Navbar from "../src/components/Navbar";

function Home() {
  return (
    <>
      <Navbar />
      <main className="container">


          <section id="QuickView">
          <QuickView />
          </section>

          

          {/* <section id="CompanyDepartmentTrans">
          <CompanyDepartmentTrans />
          </section> */}


       
        
            <MonkeyBookTrans />


      </main>
      
       <Footer />
    </>
  );
}

export default Home;