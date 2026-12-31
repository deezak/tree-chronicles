import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './Home.css';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import PlaceCounter from '../components/PlaceCounter/PlaceCounter';
import BigTitle from '../components/BigTitle/BigTitle';
import BlogPost from '../components/BlogPost';
import PaperTransition from '../components/PaperTransition/PaperTransition';
import LockIcon from '../components/ui/LockIcon';
import GlobeLoader from '../components/ui/GlobeLoader';
import SideBar from '../components/SideBar/SideBar';
import useWindowSize from '../components/useWindowSize';
import Maps from './Maps';
import About from './About';
import AskMe from './AskMe';
import blogBackground from '../assets/images/43.jpg';
import aboutBackground from '../assets/images/gridpaper.jpg';
import heroBackground from '../assets/images/collageE.jpg';
import { isHomeBackgroundLight } from '../homeMotion';

const noopSetActive = () => {};
const darkBackground = [23, 21, 15];
const LANDING_TIMEOUT_MS = 12000;

const preloadImage = src => new Promise(resolve => {
  const image = new Image();
  image.onload = resolve;
  image.onerror = resolve;
  image.src = src;
});

const Home = ({ setActive }) => {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const { width } = useWindowSize();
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
  const [assetsReady, setAssetsReady] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const siteReady = timedOut || (!loading && assetsReady && mapReady);
  const handleMapReady = useCallback(() => setMapReady(true), []);

  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), LANDING_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (loading) return undefined;
    let cancelled = false;
    const covers = blogs.map(blog => blog.imgUrls?.[0]).filter(Boolean);
    Promise.all([
      ...[heroBackground, blogBackground, aboutBackground, ...covers].map(preloadImage),
      document.fonts?.ready,
    ]).then(() => {
      if (!cancelled) setAssetsReady(true);
    });
    return () => { cancelled = true; };
  }, [loading, blogs]);

  useLayoutEffect(() => {
    if (siteReady) return undefined;
    const root = document.documentElement;
    root.classList.add('home-loading');
    return () => root.classList.remove('home-loading');
  }, [siteReady]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add('home-scrollbar');
    root.classList.toggle('home-scrollbar-light', tocLight);
    return () => root.classList.remove('home-scrollbar', 'home-scrollbar-light');
  }, [tocLight]);

  useEffect(() => auth.onAuthStateChanged(setUser), []);

  useEffect(() => {
    const id = hash.slice(1);
    if (!['blog', 'map', 'about', 'dinagpt'].includes(id)) return undefined;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      const lenis = window.__treeChroniclesLenis;
      if (lenis) lenis.scrollTo(target, { immediate: true });
      else target.scrollIntoView({ block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash, siteReady]);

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
        const about = document.getElementById('about');
        const dinagpt = document.getElementById('dinagpt');
        const toc = tocRef.current;
        const title = titleRef.current;
        const authButton = authRef.current;
        setNavShifted(shifted);
        if (blog && map && about && dinagpt && toc && title && authButton) {
          toc.style.setProperty('--home-title-height', `${title.offsetHeight}px`);
          // Each light section, paired with the dark section that follows it.
          const contrasts = [[blog, map], [about, dinagpt]].map(([section, next]) => ({
            blog: section.getBoundingClientRect(),
            incoming: section.previousElementSibling?.getBoundingClientRect(),
            outgoing: section.nextElementSibling?.getBoundingClientRect(),
            incomingActive: section.classList.contains('paper-transition-active'),
            outgoingActive: next.classList.contains('paper-transition-active'),
            width: window.innerWidth,
            height: window.innerHeight,
          }));
          const isLightBehind = element => {
            const rect = element.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            return contrasts.some(contrast => isHomeBackgroundLight({ ...contrast, x, y }));
          };
          setTocLight(isLightBehind(toc));
          setTitleLight(isLightBehind(title));
          setAuthLight(isLightBehind(authButton));
        }
        frame = 0;
      });
    };
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
    window.addEventListener('resize', updateNav);
    const blog = document.getElementById('blog');
    const map = document.getElementById('map');
    const about = document.getElementById('about');
    const dinagpt = document.getElementById('dinagpt');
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
    if (about && observer) observer.observe(about);
    [map, about, dinagpt].forEach(section => {
      if (section) classObserver.observe(section, { attributes: true, attributeFilter: ['class'] });
    });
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
      {!siteReady && (
        <div className="home-landing" data-lenis-prevent>
          <GlobeLoader />
        </div>
      )}
      <div className="home-utilities auth-utilities-position">
        <form className={`home-search ${authLight ? 'is-light' : 'is-dark'}`} onSubmit={submitSearch}>
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search..."
            aria-label="Search the blog"
          />
        </form>
        <button
          ref={authRef}
          type="button"
          className={`lock-control${authLight ? ' is-light' : ''}`}
          aria-label={user ? 'Logout' : 'Login'}
          onClick={handleAuth}
        >
          <LockIcon />
        </button>
      </div>

      <SideBar
        setActive={setActive}
        user={user}
        handleLogout={handleAuth}
        onSectionSelect={scrollTo}
        renderTrigger={({ show, showSidebar }) => (
          <button
            ref={titleRef}
            type="button"
            className={`home-toc-title${navShifted ? ' is-shifted site-title-compact' : ''}${titleLight ? ' is-light' : ''}`}
            aria-label={width < 1280 ? 'Open navigation menu' : 'Return to top'}
            aria-expanded={width < 1280 ? show : undefined}
            onClick={width < 1280 ? showSidebar : scrollToTop}
          >
            <BigTitle />
          </button>
        )}
      />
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
            <GlobeLoader />
          ) : (
            <BlogPost isMap={false} framed blogs={blogs} />
          )}
        </div>
      </section>

      <PaperTransition backgroundColor={darkBackground} targetId="map" />
      <section id="map" className="home-chapter map-chapter">
        <div className="chapter-heading"><h2>Map</h2></div>
        <Maps setActive={noopSetActive} onReady={handleMapReady} />
      </section>

      <PaperTransition backgroundImage={aboutBackground} targetId="about" />
      <section id="about" className="home-chapter about-chapter">
        <div className="chapter-content about-content">
          <h2>Dina Zakaria</h2>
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
