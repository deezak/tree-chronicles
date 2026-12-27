import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './Home.css';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import PlaceCounter from '../components/PlaceCounter/PlaceCounter';
import BigTitle from '../components/BigTitle/BigTitle';
import BlogPost from '../components/BlogPost';
import PaperTransition from '../components/PaperTransition/PaperTransition';
import LockIcon from '../components/ui/LockIcon';
import Maps from './Maps';
import About from './About';
import AskMe from './AskMe';
import blogBackground from '../assets/images/43.jpg';
import { isHomeBackgroundLight } from '../homeMotion';

const noopSetActive = () => {};
const darkBackground = [23, 21, 15];

const Home = ({ setActive }) => {
  const navigate = useNavigate();
  const [uniqueCountryCount, setUniqueCountryCount] = useState(0);
  const [uniqueCityCount, setUniqueCityCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [blogs, setBlogs] = useState([]);
  const [navShifted, setNavShifted] = useState(false);
  const [tocLight, setTocLight] = useState(false);
  const [titleLight, setTitleLight] = useState(false);
  const [authLight, setAuthLight] = useState(false);
  const tocRef = useRef(null);
  const titleRef = useRef(null);
  const authRef = useRef(null);
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add('home-scrollbar');
    root.classList.toggle('home-scrollbar-light', tocLight);
    return () => root.classList.remove('home-scrollbar', 'home-scrollbar-light');
  }, [tocLight]);

  useEffect(() => auth.onAuthStateChanged(setUser), []);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!['blog', 'map', 'about', 'dinagpt'].includes(id)) return undefined;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      const lenis = window.__treeChroniclesLenis;
      if (lenis) lenis.scrollTo(target, { immediate: true });
      else target.scrollIntoView({ block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const getHomeData = async () => {
      try {
        const blogRef = collection(db, 'blogs');
        const [querySnapshot, recentSnapshot] = await Promise.all([
          getDocs(blogRef),
          getDocs(query(blogRef, orderBy('timestamp', 'desc')))
        ]);
        const countries = new Set();
        const cities = new Set();
        querySnapshot.forEach((docSnapshot) => {
          const data = docSnapshot.data();
          if (data.country) countries.add(data.country);
          if (data.city) cities.add(data.city);
        });
        setUniqueCountryCount(countries.size);
        setUniqueCityCount(cities.size);
        setBlogs(recentSnapshot.docs.map((docSnapshot) => ({
          id: docSnapshot.id,
          ...docSnapshot.data()
        })));
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };
    getHomeData();
  }, []);

  useEffect(() => {
    let frame = 0;
    const updateNav = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const shifted = window.scrollY > window.innerHeight * 0.28;
        const blog = document.getElementById('blog');
        const map = document.getElementById('map');
        const toc = tocRef.current;
        const title = titleRef.current;
        const authButton = authRef.current;
        setNavShifted(shifted);
        if (blog && map && toc && title && authButton) {
          toc.style.setProperty('--home-title-height', `${title.offsetHeight}px`);
          const tocRect = toc.getBoundingClientRect();
          const titleRect = title.getBoundingClientRect();
          const authRect = authButton.getBoundingClientRect();
          const contrast = {
            blog: blog.getBoundingClientRect(),
            incoming: blog.previousElementSibling?.getBoundingClientRect(),
            outgoing: blog.nextElementSibling?.getBoundingClientRect(),
            incomingActive: blog.classList.contains('paper-transition-active'),
            outgoingActive: map.classList.contains('paper-transition-active'),
            width: window.innerWidth,
            height: window.innerHeight,
          };
          setTocLight(isHomeBackgroundLight({
            ...contrast,
            x: tocRect.left + tocRect.width / 2,
            y: tocRect.top + tocRect.height / 2,
          }));
          setTitleLight(isHomeBackgroundLight({
            ...contrast,
            x: titleRect.left + titleRect.width / 2,
            y: titleRect.top + titleRect.height / 2,
          }));
          setAuthLight(isHomeBackgroundLight({
            ...contrast,
            x: authRect.left + authRect.width / 2,
            y: authRect.top + authRect.height / 2,
          }));
        }
        frame = 0;
      });
    };
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
    window.addEventListener('resize', updateNav);
    const blog = document.getElementById('blog');
    const map = document.getElementById('map');
    const toc = tocRef.current;
    const title = titleRef.current;
    const authButton = authRef.current;
    const observer = window.ResizeObserver && new ResizeObserver(updateNav);
    const classObserver = new MutationObserver(updateNav);
    if (blog && observer) observer.observe(blog);
    if (toc && observer) observer.observe(toc);
    if (title && observer) observer.observe(title);
    if (authButton && observer) observer.observe(authButton);
    if (toc) toc.addEventListener('transitionend', updateNav);
    if (title) title.addEventListener('transitionend', updateNav);
    if (blog) classObserver.observe(blog, { attributes: true, attributeFilter: ['class'] });
    if (map) classObserver.observe(map, { attributes: true, attributeFilter: ['class'] });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateNav);
      window.removeEventListener('resize', updateNav);
      if (observer) observer.disconnect();
      classObserver.disconnect();
      if (toc) toc.removeEventListener('transitionend', updateNav);
      if (title) title.removeEventListener('transitionend', updateNav);
    };
  }, []);

  const scrollTo = (id) => {
    const target = document.getElementById(id);
    if (!target) return;

    const lenis = window.__treeChroniclesLenis;
    if (lenis) {
      lenis.scrollTo(target, { offset: 0 });
    } else {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
    window.history.pushState(null, '', `#${id}`);
  };

  const scrollToTop = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const submitSearch = (event) => {
    event.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleAuth = () => {
    if (user) signOut(auth);
    else navigate('/login');
  };

  return (
    <div className="Home-Page home-page" style={{ '--home-dark-paper': `rgb(${darkBackground.join(', ')})` }}>
      <div className="home-utilities auth-utilities-position">
        <form className="home-search" onSubmit={submitSearch}>
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search"
            aria-label="Search the blog"
          />
        </form>
        <button
          ref={authRef}
          type="button"
          className={`${user ? 'home-auth' : 'lock-control'}${authLight ? ' is-light' : ''}`}
          aria-label={user ? 'Logout' : 'Login'}
          onClick={handleAuth}
        >
          {user ? 'Logout' : <LockIcon />}
        </button>
      </div>

      <button
        ref={titleRef}
        type="button"
        className={`home-toc-title${navShifted ? ' is-shifted' : ''}${titleLight ? ' is-light' : ''}`}
        aria-label="Return to top"
        onClick={scrollToTop}
      >
        <BigTitle />
      </button>
      <nav ref={tocRef} className={`home-toc${navShifted ? ' is-shifted' : ''}${tocLight ? ' is-light' : ''}`} aria-label="Table of contents">
        <div className="home-toc-links">
          <a href="#blog" onClick={(event) => { event.preventDefault(); scrollTo('blog'); }}><span>Blog</span><i>I</i></a>
          <a href="#map" onClick={(event) => { event.preventDefault(); scrollTo('map'); }}><span>Map</span><i>II</i></a>
          <a href="#about" onClick={(event) => { event.preventDefault(); scrollTo('about'); }}><span>About</span><i>III</i></a>
          <a href="#dinagpt" onClick={(event) => { event.preventDefault(); scrollTo('dinagpt'); }}><span>DinaGPT</span><i>IV</i></a>
          {user?.uid && (
            <Link to="/create" onClick={() => setActive('create')}>
              <span>Create</span>
              <i>V</i>
              {/* <img className="home-toc-create-mark" src={`${process.env.PUBLIC_URL}/220.png`} alt="" /> */}
            </Link>
          )}
        </div>
      </nav>

      <section className="home-hero" aria-label="The Tree Chronicles">
        {/* <div className="home-hero-glow" /> */}
      </section>

      <section className="home-chapter home-places">
        <PlaceCounter
          loading={loading}
          countryCount={uniqueCountryCount}
          cityCount={uniqueCityCount}
        />
      </section>

      <PaperTransition backgroundImage={blogBackground} targetId="blog" />
      <section id="blog" className="home-chapter home-blog-section">
        <div className="chapter-content blog-content">
          <h2>Blog</h2>
          {loading ? (
            <div className="blocks-loading">
              <div className="block-loading orange" />
              <div className="block-loading blue" />
            </div>
          ) : (
            <BlogPost isMap={false} framed blogs={blogs} />
          )}
        </div>
      </section>

      <PaperTransition backgroundColor={darkBackground} targetId="map" />
      <section id="map" className="home-chapter map-chapter">
        <div className="chapter-heading"><h2>Map</h2></div>
        <Maps setActive={noopSetActive} />
      </section>

      <PaperTransition backgroundColor={darkBackground} targetId="about" />
      <section id="about" className="home-chapter about-chapter">
        <div className="chapter-content about-content">
          <h2>About Me</h2>
          <About />
        </div>
      </section>

      <PaperTransition backgroundColor={darkBackground} targetId="dinagpt" />
      <section id="dinagpt" className="home-chapter dinagpt-chapter">
        <AskMe setActive={noopSetActive} />
      </section>
    </div>
  );
};

export default Home;
