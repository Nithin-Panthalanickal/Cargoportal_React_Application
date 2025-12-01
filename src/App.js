import { BrowserRouter,Routes,Route } from "react-router-dom";

import Role from "./User Management/Role";

export default function App() {
  
  return (
    
    <BrowserRouter>
      <Routes>
        <Route path="/Role" element={<Role/>}/>
      </Routes>
    </BrowserRouter>
    
    
  );
  
}