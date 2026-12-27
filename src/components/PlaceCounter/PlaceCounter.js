import React from 'react'
import useWindowSize from '../../components/useWindowSize';
import CountUp from './CountUp'


const PlaceCounter = ({ countryCount, cityCount, loading  }) => {
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1280;
  const isDesktop = width >= 1280;
  return (
    <div className="place" aria-busy={loading}>
      <div className= "flex-across-counter">
        <div className="counter-unit">
        {isDesktop && <h1 className='placecounter-label'>Countries Visited:</h1>}
        {(isMobile || isTablet) && <h1 className='placecounter-label'>Countries<br/>Visited:</h1>} 
          {/* <p className='placecounter-number'>{loading ? '—' : countryCount}</p> */}
          <CountUp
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
            trigger="view"
            replayOnHover
            className="count-up-text placecounter-number"
            style={{"fontSize":"4rem","fontWeight":400}}
          />
          {/* <br/> */}
        </div>
        <div className="counter-unit">
        {isDesktop && <h1 className='placecounter-label'>Cities Visited:</h1>}
        {(isMobile || isTablet) && <h1 className='placecounter-label'>Cities<br/>Visited:</h1>} 
          <CountUp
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
            trigger="view"
            replayOnHover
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
              trigger="view"
              replayOnHover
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