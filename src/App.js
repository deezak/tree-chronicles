import React from 'react';
import './App.css';
import BasicLayout from "./components/BasicLayout/BasicLayout";
import GlobeLoader from './components/ui/GlobeLoader';
import { lazy, Suspense, useState } from 'react';
import {
  Routes,
  Route,
  useNavigate,
  useLocation,
  Navigate,
} from 'react-router-dom';
import Home from './pages/Home';
import Blogs from './pages/Blogs';
// import BlogPost from './components/BlogPost';
import Maps from './pages/Maps';
import NotFound from './pages/NotFound';
import { useEffect } from "react";
import MapLayout from './components/MapLayout/MapLayout';
import Auth from './pages/Auth';
import SearchResult from './pages/SearchResult';
import AskMe from './pages/AskMe';
import { ToastContainer } from 'react-toastify';
import "react-toastify/dist/ReactToastify.css";
import { auth } from "./firebase";
import { signOut } from "firebase/auth";
import StandardLayout from './components/StandardLayout/StandardLayout';
import Detail from './pages/Detail';
import BlogDetailLayout from './components/BlogDetailLayout/BlogDetailLayout';
import { ThemeProvider } from 'react-bootstrap';
import theme from './theme';
import { setupScrollMotion } from './scrollMotion';

// Only signed-in authors need the editor and its large city list.
const AddEditBlog = lazy(() => import('./pages/AddEditBlog'));

function App() {
  const [active, setActive] = useState("home");
  const [user, setUser] = useState(null);
  const [countryCount, setCountryCount] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setupScrollMotion(), []);

  useEffect(() => {
    const lenis = window.__treeChroniclesLenis;
    if (location.pathname === '/maps') {
      if (lenis) lenis.stop();
    } else {
      if (lenis) lenis.start();
      if (location.pathname !== '/' || !window.location.hash) {
        if (lenis) lenis.scrollTo(0, { immediate: true });
        else window.scrollTo(0, 0);
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    auth.onAuthStateChanged((authUser) => {
      if (authUser) {
        setUser(authUser);
      } else {
        setUser(null);
      }
    });
  }, []);

  const handleLogout = () => {
    signOut(auth).then(() => {
      setUser(null);
      setActive("login");
      navigate("/login");
      console.log("LOGGING OUT");
    });
  };

  return (
    <ThemeProvider theme={theme}>
        <div className="App">
        
        <ToastContainer position='top-center'></ToastContainer>
        <Suspense fallback={<GlobeLoader />}>
        <Routes>

        <Route element={<StandardLayout setActive={setActive} active ={active} user={user} handleLogout={handleLogout}/>}>
          <Route exact path='/' element={< Home setActive={setActive} active ={active} user={user} handleLogout={handleLogout} countryCount={countryCount}/>}></Route>
        </Route>

        <Route element={<BlogDetailLayout setActive={setActive} active ={active} user={user} handleLogout={handleLogout}/>}>
        <Route path="/detail/:id" element={<Detail setActive={setActive} user={user} />}/>
        </Route>

        <Route element={<BasicLayout setActive={setActive} active ={active} user={user} handleLogout={handleLogout}/>}>
          {/* <Route exact path='/' element={< Home setActive={setActive}/>}></Route> */}
          <Route path='/ask-me' element={<AskMe setActive={setActive} />} />
          <Route path='/update/:id' element={
            user?.uid ? (
                  <AddEditBlog user={user} setActive={setActive} active={active}/>
                ) : (
                  <Navigate to="/" />
                )
              }></Route>
          {/* <Route path="/detail/:id" element={<Detail setActive={setActive} user={user} />}/> */}
          <Route path='/create' element={
            user?.uid ? (
                  <AddEditBlog user={user} setActive={setActive} active={active}/>
                ) : (
                  <Navigate to="/" />
                )}></Route>
          <Route path='/blogs' element={< Blogs setActive={setActive} user={user} active ={active}/>}></Route>
          <Route path='/login' element={<Auth setActive={setActive} setUser={setUser} active={active}/>}></Route>
          <Route path='/search' element={<SearchResult user={user} setActive={setActive} active={active}/>} />
          <Route path='*' element={< NotFound />}></Route>
        </Route>

        <Route element={<MapLayout setActive={setActive} active ={active} user={user} handleLogout={handleLogout} setCount={setCountryCount}/>}>
          <Route exact path='/maps' element={< Maps user={user} setActive={setActive} active={active}/>}></Route>
        </Route>

        </Routes>
        </Suspense>
    </div>
    </ThemeProvider>
    
  );

  // return (     
  // <BrowserRouter>         
  // <div className="App" >             
  //   <Routes>              
  //     <Route exact path="/" component={()=> (                   
  //       <div className="App" style={{ backgroundmage: `url('./assets/images/greenoutlineworld.svg')` }}>                     
  //         <Home />                   
  //       </div>)                } />               
  //     <Route path="/maps" component={<Maps />}/>             
  //   </Routes>         
  // </div>        
  //   </BrowserRouter>    ); 
}

export default App;
