import React from 'react';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { NavLink } from 'react-router-dom';
import {  Offcanvas } from 'react-bootstrap';  
import {useState} from 'react'  ;
import { Link } from 'react-router-dom';
import BigTitle from '../BigTitle/BigTitle';
import './SideBar.css';

const sections = [
  ['blog', 'Blog'],
  ['map', 'Map'],
  ['about', 'About'],
  ['dinagpt', 'DinaGPT'],
];

const SideBar = ({setActive, user, handleLogout, onSectionSelect, renderTrigger, compactTitle}) => {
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
      {renderTrigger ? renderTrigger({ show, showSidebar }) : (
        <button type="button" className={`side-menu-button${compactTitle ? ' site-title-compact' : ''}`} onClick={showSidebar} aria-label="Open navigation menu" aria-expanded={show}>
          <BigTitle />
        </button>
      )}
      <Offcanvas show={show} onHide={closeSidebar} className="home-side-menu" backdropClassName="home-side-menu-backdrop" aria-label="Navigation menu" style={{backgroundColor:"var(--dark-complement)", width:"auto", fontFamily:"thuluth"}}>
        <Offcanvas.Header closeButton closeVariant="white" />
        {/* <Offcanvas.Header >  
          <Offcanvas.Title className='side-bar-title'></Offcanvas.Title>  
        </Offcanvas.Header>   */}
        <Offcanvas.Body style={{paddingTop:"6vh"}}>  
          {/* Some dummy text, we can have any text or element at at this place.   */}
            <nav aria-label="Mobile navigation">
              <ul className="side-bar-list-down">
                {!onSectionSelect && (
                  <li className="side-bar-list">
                    <Link to="/" onClick={() => { closeSidebar(); setActive('home'); }}>Home</Link>
                  </li>
                )}
                {sections.map(([id, label]) => (
                  <li className="side-bar-list" key={id}>
                    {onSectionSelect ? (
                      <a href={`#${id}`} onClick={(event) => {
                        event.preventDefault();
                        closeSidebar();
                        onSectionSelect(id);
                      }}>{label}</a>
                    ) : (
                      <Link to={{ pathname: '/', hash: `#${id}` }} onClick={() => { closeSidebar(); setActive('home'); }}>{label}</Link>
                    )}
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
        </Offcanvas.Body>  
      </Offcanvas>  
      {/* </Container>   */}
    </>  
  )
}

export default SideBar