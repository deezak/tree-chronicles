// import React from 'react';
import React from 'react';
import { Link } from 'react-router-dom';
// import { excerpt } from '../utility';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './BlogPost.css';
import overlayOne from '../assets/images/overlay.png';
import overlayTwo from '../assets/images/overlay2.png';
import smallOrnament from '../assets/images/ornamental-small-card.png';
import rightOrnament from '../assets/images/ornamental-right-corner.png';
import DitherVeil from './ui/DitherVeil';
// const FontAwesomeIcon = lazy(() => import('@fortawesome/react-fontawesome'));

const getPaperVariant = (index) => index % 6;
const overlayOptions = [overlayOne, overlayTwo, smallOrnament, rightOrnament];

const getCardOverlays = (item, index) => {
  const seedSource = `${item?.id || ""}-${index}`;
  let seed = 0;
  for (let position = 0; position < seedSource.length; position += 1) {
    seed = ((seed * 31) + seedSource.charCodeAt(position)) >>> 0;
  }

  const shuffled = [...overlayOptions];
  for (let position = shuffled.length - 1; position > 0; position -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const swapPosition = seed % (position + 1);
    [shuffled[position], shuffled[swapPosition]] = [shuffled[swapPosition], shuffled[position]];
  }

  const stampCount = 2 + (seed % 2);
  return shuffled.slice(0, stampCount).map((overlay) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return {
      src: overlay,
      multiply: seed % 2 === 0
    };
  });
};

const BlogPost = ({isMap, blogs, user, id, handleDelete, framed = false}) => {
  const userId = user?.uid;
  // console.log("USER ID " + userId);
  
  return (
    <div className={`${isMap ? 'blog-heading-map' : 'blog-heading-reg'}${framed ? ' scrapbook-grid' : ''}`}>
      {blogs?.map((item, index) => {
        const paperVariant = getPaperVariant(index);
        const cardOverlays = getCardOverlays(item, index);
        const scrapbookCard = (
          <article className={`blog-card scrapbook-card scrapbook-card--${index % 5} scrapbook-paper--${paperVariant}`}>
            <Link className="blog-card-overlay-link" to={`/detail/${item.id}`} aria-label={`Read ${item.title}`} />
            {cardOverlays.map((overlay, overlayIndex) => (
              <span
                key={overlay.src}
                className="scrapbook-ornament"
                data-slot={overlayIndex}
                style={{
                  "--scrapbook-overlay-image": `url(${overlay.src})`,
                  mixBlendMode: overlay.multiply ? "multiply" : "normal"
                }}
                aria-hidden="true"
              />
            ))}
            {user?.uid && userId === user.uid && (
              <div className="scrapbook-actions" aria-label="Post actions">
                <Link
                  to={`/update/${item.id}`}
                  aria-label={`Edit ${item.title}`}
                  onClick={(event) => event.stopPropagation()}
                >
                  <FontAwesomeIcon icon="fa-regular fa-pen-to-square" />
                </Link>
                <button
                  type="button"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => handleDelete(item.id, item.imgUrls || [])}
                >
                  <FontAwesomeIcon icon="fa-regular fa-trash-can" />
                </button>
              </div>
            )}
            <div className="scrapbook-photo">
              <Link to={`/detail/${item.id}`} aria-label={`Read ${item.title}`}>
                {item.imgUrls?.[0] ? (
                  <DitherVeil
                    src={item.imgUrls[0]}
                    fit="cover"
                    pattern="floyd"
                    pixelSize={0.7}
                    levels={2}
                    inkColor="#27231d"
                    paperColor="#F8F8F8"
                    revealRadius={95}
                    softness={0.7}
                    linger={1.5}
                    className="scrapbook-photo-dither"
                  />
                ) : (
                  <span className="scrapbook-photo-placeholder" aria-hidden="true" />
                )}
              </Link>
            </div>
            <div className="scrapbook-copy">
              <p className="scrapbook-kicker">
                {/* <span className="scrapbook-note-number">{String(index + 1).padStart(2, "0")}</span> */}
               
                <span className="scrapbook-kicker-date">
                  {item.timestamp?.toDate
                    ? item.timestamp.toDate().toDateString().substring(4)
                    : ""}
                </span>
                 {/* {item.category && <span>{item.category}</span>} */}
              </p>
              <Link className="scrapbook-title-link" to={`/detail/${item.id}`}>
                <h3>{item.title}</h3>
              </Link>
              <span className="scrapbook-info">
                <p className="scrapbook-location">
                  {[item.city, typeof item.country === "string" ? item.country : item.country?.name]
                    .filter(Boolean)
                    .join(" / ")}
                </p>
                {item.category && <span>{item.category}</span>}
              </span>
              
              {/* <p className="scrapbook-excerpt">{item.description}</p> */}
              <div className="scrapbook-footer">
                {/* <Link to={`/detail/${item.id}`} className="scrapbook-read-link">
                  Read Article <span aria-hidden="true">-&gt;</span>
                </Link> */}
              </div>
            </div>
          </article>
        );

        const card = framed ? scrapbookCard : (
      <div className={isMap ? 'blog-card-map blog-card spring-fever' : 'blog-card spring-fever'} style={{ backgroundImage: `url(${item?.imgUrls[0]})`, backgroundRepeat: "no-repeat",
      backgroundSize: "cover"}}>
        <Link className="blog-card-overlay-link" to={`/detail/${item.id}`} aria-label={`Read ${item.title}`} />
        <div className="color-overlay"></div>
        

        {user?.uid && userId === user.uid &&(
          <div className='edit-delete-blog'>
            <Link to={`/update/${item.id}`}>
              <FontAwesomeIcon icon="fa-regular fa-pen-to-square" className='edit-blog-button'/>
            </Link>
            <FontAwesomeIcon icon="fa-regular fa-trash-can" 
              className='delete-blog-button'
              onClick={() => handleDelete(item.id, item.imgUrls)}/>
          </div>
        )}
        <div className='blog-card-flex'>
            <div className="title-content">
              
              <Link to={`/detail/${item.id}`}>
                <h3>{item.title}</h3>
              </Link>
            </div>
            <div className="card-info short-description">
            {item.description}
          <Link to={`/detail/${item.id}`}>
            {/* <a href="#">Read Article<FontAwesomeIcon icon="fa-solid fa-angle-right" style={{marginLeft:"5px"}}/></a> */}
            <button >
              <span>Read Article</span>
              <FontAwesomeIcon icon="fa-solid fa-angle-right" style={{marginLeft:"5px"}}/>
            </button>

          </Link>
            </div>
        </div>

        
        <div className="utility-info">
          <ul className="utility-list">
            {/* <li><span class="licon icon-like"></span><a href="#">2</a></li>
            <li><span class="licon icon-com"></span><a href="#">12</a></li> */}
            {/* <li><span class="licon icon-dat"></span>{item.timestamp.toDate().toDateString()}</li> */}
            <li>
              {/* <FontAwesomeIcon icon="fa-regular fa-calendar" style={{marginRight:"7px"}}/> */}
              {/* <img src="./212.png" alt="box"
              style={{width:"20px", height:"20px", marginRight:"5px", paddingBottom:"5px",filter:"invert(1)"}}
              loading="lazy"  // Lazy load images
              /> */}
              {item.timestamp.toDate().toDateString().substring(4)}
              </li>

            {/* <li className='category bg-light text-primary opacity-50'><span className="licon"></span><a href="#">{item.category}</a></li> */}
            {/* <li><FontAwesomeIcon icon="fa-solid fa-rectangle-list" style={{marginRight:"7px", marginLeft:"20px"}} />{item.category}</li> */}
            <li>
              {/* <FontAwesomeIcon icon="fa-solid fa-clipboard-list"style={{marginRight:"7px", marginLeft:"20px"}} /> */}
              {/* <img src="./214.png" alt="box"
              style={{width:"20px", height:"20px",marginRight:"5px",  paddingBottom:"5px",filter:"invert(1)"}}
              loading="lazy"  // Lazy load images
              /> */}
              {item.category}
              </li>
          </ul>
        </div>
        <div className="gradient-overlay"></div>
        
    </div>
        );

        return (
          <React.Fragment key={item.id}>
            {framed ? <div className={`blog-card-frame scrapbook-frame scrapbook-frame--${paperVariant}`}>{card}</div> : card}
          </React.Fragment>
        );
      })}
    </div>


    


  )
}

export default BlogPost;