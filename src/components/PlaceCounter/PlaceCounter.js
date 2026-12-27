import React, { useEffect, useRef, useState } from 'react'
import useWindowSize from '../../components/useWindowSize';
import CountUp from './CountUp'


const PlaceCounter = ({ countryCount, cityCount, loading  }) => {
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1280;
  const isDesktop = width >= 1280;
  const counterRef = useRef(null);
  const armedRef = useRef(true);
  const [visible, setVisible] = useState(false);
  const [viewCount, setViewCount] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || entry.intersectionRatio === 0) {
          armedRef.current = true;
          setVisible(false);
        } else if (entry.intersectionRatio >= 1 && armedRef.current) {
          armedRef.current = false;
          setViewCount(count => count + 1);
          setVisible(true);
        }
      });
    }, { threshold: [0, 1] });
    observer.observe(counterRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={counterRef} className="place" aria-busy={loading}>
      <div className= "flex-across-counter">
        <div className="counter-unit">
        {isDesktop && <h1 className='placecounter-label'>Countries Visited:</h1>}
        {(isMobile || isTablet) && <h1 className='placecounter-label'>Countries<br/>Visited:</h1>} 
          {/* <p className='placecounter-number'>{loading ? '—' : countryCount}</p> */}
          <CountUp
            key={`countries-${viewCount}`}
            from={0}
            to={countryCount}
            mode="count"
            easing="easeOut"
            format="standard"
            separator=","
            prefix=""
            suffix=""
            direction="up"
            duration={1}
            delay={0}
            trigger="load"
            startWhen={visible && !loading}
            className="count-up-text placecounter-number"
            style={{"fontSize":"4rem","fontWeight":400}}
          />
          {/* <br/> */}
        </div>
        <div className="counter-unit">
        {isDesktop && <h1 className='placecounter-label'>Cities Visited:</h1>}
        {(isMobile || isTablet) && <h1 className='placecounter-label'>Cities<br/>Visited:</h1>} 
          <CountUp
            key={`cities-${viewCount}`}
            from={0}
            to={cityCount}
            mode="count"
            easing="easeOut"
            format="standard"
            separator=","
            prefix=""
            suffix=""
            direction="up"
            duration={1}
            delay={0}
            trigger="load"
            startWhen={visible && !loading}
            className="count-up-text placecounter-number"
            style={{"fontSize":"4rem","fontWeight":400}}
          />
          {/* <br/> */}
        </div>
      </div>
      <div className= "flex-across-counter">
        <div className="counter-unit">
        {isDesktop && <h1 className='placecounter-label'>Days on the Road:</h1>}
        {(isMobile || isTablet) && <h1 className='placecounter-label'>Days on<br/>the Road:</h1>} 
            <CountUp
              key={`days-${viewCount}`}
              from={0}
              to={453}
              mode="count"
              easing="easeOut"
              format="standard"
              separator=","
              prefix=""
              suffix=""
              direction="up"
              duration={1}
              delay={0}
              trigger="load"
              startWhen={visible && !loading}
              className="count-up-text placecounter-number"
              style={{"fontSize":"4rem","fontWeight":400}}
            />
        </div> 
        <div className="counter-unit">
          {isDesktop && <h1 className='placecounter-label'>Current Country:</h1>}
        {(isMobile || isTablet) && <h1 className='placecounter-label'>Current<br/>Country:</h1>} 
            <p className='placecounter-number'>USA</p>
        </div> 
      </div>     
    </div>
  )
}

export default PlaceCounter