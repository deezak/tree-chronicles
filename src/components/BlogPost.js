// import React from 'react';
import React from 'react';
import { Link } from 'react-router-dom';
// import { excerpt } from '../utility';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './BlogPost.css';
// const FontAwesomeIcon = lazy(() => import('@fortawesome/react-fontawesome'));

const getPaperVariant = (id) => {
  const blogId = String(id || '');
  let hash = 0;

  for (let index = 0; index < blogId.length; index += 1) {
    hash = (hash * 31 + blogId.charCodeAt(index)) >>> 0;
  }

  return hash % 6;
};

const BlogPost = ({isMap, blogs, user, id, handleDelete, framed = false}) => {
  const userId = user?.uid;
  // console.log("USER ID " + userId);
  
  return (
    <div className={`${isMap ? 'blog-heading-map' : 'blog-heading-reg'}${framed ? ' scrapbook-grid' : ''}`}>
      {blogs?.map((item, index) => {
        const paperVariant = getPaperVariant(item.id);
        const scrapbookCard = (
          <article className={`blog-card scrapbook-card scrapbook-card--${index % 5} scrapbook-paper--${paperVariant}`}>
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
            <span className="scrapbook-ornament" aria-hidden="true" />
            <div className="scrapbook-photo">
              <Link to={`/detail/${item.id}`} aria-label={`Read ${item.title}`}>
                {item.imgUrls?.[0] ? (
                  <img src={item.imgUrls[0]} alt={item.title || "Travel memory"} />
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
                 {item.category && <span>{item.category}</span>}
              </p>
              <Link className="scrapbook-title-link" to={`/detail/${item.id}`}>
                <h3>{item.title}</h3>
              </Link>
              <p className="scrapbook-location">
                {[item.city, typeof item.country === "string" ? item.country : item.country?.name]
                  .filter(Boolean)
                  .join(" / ")}
              </p>
              <p className="scrapbook-excerpt">{item.description}</p>
              <div className="scrapbook-footer">
                <Link to={`/detail/${item.id}`} className="scrapbook-read-link">
                  Read Article <span aria-hidden="true">-&gt;</span>
                </Link>
              </div>
            </div>
          </article>
        );

        const card = framed ? scrapbookCard : (
      <div className={isMap ? 'blog-card-map blog-card spring-fever' : 'blog-card spring-fever'} style={{ backgroundImage: `url(${item?.imgUrls[0]})`, backgroundRepeat: "no-repeat",
      backgroundSize: "cover"}}>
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