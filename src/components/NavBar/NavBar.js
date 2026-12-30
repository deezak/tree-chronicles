import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './NavBar.css';
// import { useState } from "react";
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import useWindowSize from '../../components/useWindowSize';
import SideBar from '../SideBar/SideBar';
import BigTitle from '../BigTitle/BigTitle';
import LockIcon from '../ui/LockIcon';

const NavBar = ({setActive, user, handleLogout, isDetail}) => {
  const location = useLocation();
  // const [active, setActive] = useState("home");
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1280;
  const isDesktop = width >= 1280;
  // console.log("NAV WIDTH: " + width);
  const userId = user?.uid;
  // console.log("userId", userId);
  // console.log("name", user?.displayName);

  if (location.pathname === '/') {
    return null;
  }

  const loginLink = (
    <Link
      className={`lock-control${location.pathname === '/login' ? ' auth-utilities-position' : ''}`}
      to="/login"
      aria-label="Login"
      onClick={() => setActive("login")}
    >
      <LockIcon />
    </Link>
  );

  return (
    <>
      {(isMobile || isDetail ) && <div className={`std-nav-bar-wrapper${location.pathname === '/login' ? ' login-nav' : ''}`}>
        <nav style={{display:"flex", flexDirection:"row", justifyContent:"space-between",height:"100%", width:"100%", alignItems:"center"}}>
          
          <SideBar className="list-left" user={user} setActive={setActive} handleLogout = {handleLogout}style={{position:"relative"}}></SideBar>
          
        </nav>
        <ul className="list-right" style={{paddingLeft:"0rem"}}>
          {isMobile && location.pathname === '/login' && !userId && loginLink}
          </ul>         
    </div>}
     {(isTablet && !isDetail )&& <div className="std-nav-bar-wrapper">
      <nav style={{display:"flex", flexDirection:"row", justifyContent:"space-between", height:"100%",width:"100%", alignItems:"center"}}>
          
          <SideBar className="list-left" user={user} setActive = {setActive}style={{position:"relative"}}></SideBar>
          
        </nav>
        <ul className="list-right">
            {userId ?(
              <>
                <Link className="nav-item nav-link log-out" style={{textDecoration: "none"}} onClick={handleLogout} >
                  <img src="../unlocked.png" alt="login" className="log-out" style={{width:"70px", height:"70px", filter:"invert(0.9)", marginLeft:"0.5vw"}}/>
                </Link>
              </>
            ):(
              <>
                {loginLink}
              </>
            )}
            
          </ul>             
    </div>} 
    {(isDesktop && !isDetail)&& <div className="std-nav-bar-wrapper">
        <nav style={{display:"flex", justifyContent:"space-between", width:"100%", height:"100%", alignItems:"center"}}>
          <ul className ="list-left"> 	

            {location.pathname !== '/' && (
              <li className="nav-home-item" onClick={() => setActive("home")}>
                <Link to="/" className="nav-home-title" aria-label="Home">
                  <BigTitle />
                </Link>
              </li>
            )}
            
            
            {/* <li onClick={() => setActive("blogs")}>
              <Link to="/blogs">Blog</Link>
              <img className="overlay-markup" src="./220.png" alt="Overlay Circle" />
              </li>

            <li onClick={() => setActive("maps")}>
              <img className="overlay-markup" src="./220.png" alt="Overlay Circle" />
              <Link to="/maps">Map</Link>
              </li>

            <li onClick={() => setActive("about")}>
              <Link to="/about">About</Link>
              <img className="overlay-markup" src="./220.png" alt="Overlay Circle" />

              </li>

            <li onClick={() => setActive("ask-me")}>
              <Link to="/ask-me">DinaGPT</Link>
              <img className="overlay-markup" src="./220.png" alt="Overlay Circle" />
            </li> */}

          </ul>
          {/* <div className='list-middle'></div> */}
          <ul className="list-right">
            {/* <li style ={{marginTop:"0px", marginRight: "0px", fontSize:"24px", color:"var(--grey-accent)"}} onClick={() => setActive("search")}><Link to="/search" className='font-icon' style={{transition:"0.5s"}}><FontAwesomeIcon icon="fa-solid fa-magnifying-glass" /></Link></li> */}
            {userId ?(
              <>
                {/* <li className="nav-item nav-link log-out" onClick={handleLogout} style ={{padding: "14px 20px"}}>Logout</li> */}
                <Link className="nav-item nav-link log-out" style={{textDecoration: "none"}} onClick={handleLogout} >
                  <img src="../unlocked.png" alt="login" className="log-out" style={{width:"70px", height:"75px", filter:"invert(0.9)", marginLeft:"0.3em"}}/>
                </Link>
                  </>
                ):(
                  <>
                    {loginLink}
                  </>
                )}
            
          </ul>
        </nav>         
    </div>}
   
</>
    
  )
}

export default NavBar;