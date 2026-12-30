import React from 'react';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { NavLink } from 'react-router-dom';
import {  Offcanvas } from 'react-bootstrap';  
import {useState} from 'react'  ;
import { Link } from 'react-router-dom';
import './SideBar.css';

const SideBar = ({setActive, user, handleLogout, onSectionSelect}) => {
  const [show, setShow] = useState(false);  
  const closeSidebar = () => setShow(false);  
  const showSidebar = () => setShow(true); 
  const userId = user?.uid;
  // console.log("userId", userId);
  // console.log("name", user?.displayName); 
  return (
    <>  
    {/* <Container>   */}
      {/* <Button variant="primary" onClick={showSidebar}>  
        Launch Sidebar  
      </Button> */}
      <button type="button" className="side-menu-button" onClick={showSidebar} aria-label="Open navigation menu" aria-expanded={show}>
        <img src={`${process.env.PUBLIC_URL}/eye-open.png`} alt="" className='eye-menu-bar' style={{transform:"scale(0.8)", filter:"invert(0.9)"}}/>
      </button>
      <Offcanvas show={show} onHide={closeSidebar} className={onSectionSelect ? 'home-side-menu' : undefined} backdropClassName={onSectionSelect ? 'home-side-menu-backdrop' : undefined} aria-label="Navigation menu" style={{backgroundColor:"var(--dark-complement)", width:"auto", fontFamily:"thuluth"}}>
        {onSectionSelect && <Offcanvas.Header closeButton closeVariant="white" />}
        {/* <Offcanvas.Header >  
          <Offcanvas.Title className='side-bar-title'></Offcanvas.Title>  
        </Offcanvas.Header>   */}
        <Offcanvas.Body style={{paddingTop:"6vh"}}>  
          {/* Some dummy text, we can have any text or element at at this place.   */}
          {onSectionSelect ? (
            <nav aria-label="Mobile navigation">
              <ul className="side-bar-list-down">
                {[
                  ['blog', 'Blog'],
                  ['map', 'Map'],
                  ['about', 'About'],
                  ['dinagpt', 'DinaGPT'],
                ].map(([id, label]) => (
                  <li className="side-bar-list" key={id}>
                    <a href={`#${id}`} onClick={(event) => {
                      event.preventDefault();
                      closeSidebar();
                      onSectionSelect(id);
                    }}>{label}</a>
                  </li>
                ))}
                {userId && (
                  <li className="side-bar-list">
                    <Link to="/create" onClick={() => { closeSidebar(); setActive('create'); }}>Create</Link>
                  </li>
                )}
                <li className="side-bar-list">
                  {userId ? (
                    <button type="button" onClick={() => { closeSidebar(); handleLogout(); }}>Logout</button>
                  ) : (
                    <Link to="/login" onClick={() => { closeSidebar(); setActive('login'); }}>Login</Link>
                  )}
                </li>
              </ul>
            </nav>
          ) : <ul className='side-bar-list-down'>
          
            <li className='side-bar-list' onClick={() => setActive("home") }><Link to="/">Home</Link></li>
            <li className='side-bar-list' onClick={() => setActive("blogs")}><Link to="/blogs">Blog</Link></li>
            <li className='side-bar-list' onClick={() => setActive("maps")}><Link to="/maps">Map</Link></li>
            <li className='side-bar-list' onClick={() => setActive("about")}><Link to="/about">About</Link></li>
            <li className='side-bar-list' onClick={() => setActive("ask-me")}><Link to="/ask-me">DinaGPT</Link></li>
            {userId ?(
              <>
                <li className='side-bar-list' onClick={() => setActive("create")}><Link to="/create">Create</Link></li>
                <li className='side-bar-list' onClick={() => setActive("home")}><Link style={{textDecoration: "none"}} onClick={handleLogout}>Logout</Link></li>
              </>
            ):(
              <>
                <li className='side-bar-list' onClick={() => setActive("login")}><Link to="/login">Login</Link></li>
              </>
            )}
          </ul>}
        </Offcanvas.Body>  
      </Offcanvas>  
      {/* </Container>   */}
    </>  
  )
}

export default SideBar