import { BrowserRouter, Routes, Route } from "react-router-dom";

// import Navbar from "../src/components/Navbar";
import Workspace from "./WorkSpace";
import Home from "./Home";
import Contact from "./Contact";

function App() {
  return (
    <BrowserRouter>
      

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/workspace" element={<Workspace />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;