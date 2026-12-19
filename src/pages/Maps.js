import React, { useEffect, useState } from "react";
import "./Maps.css";
import { collection, getDocs, query } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import countryData from "../assets/mapJson/countries.json";
import cityData from "../assets/mapJson/cities.json";
import CobeGlobe from "../components/ui/CobeGlobe";

function Maps({ setActive }) {
  const [loading, setLoading] = useState(true);
  const [globeMarkers, setGlobeMarkers] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [isArticlePanelOpen, setIsArticlePanelOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!selectedArticle) return undefined;

    const frame = window.requestAnimationFrame(() => {
      setIsArticlePanelOpen(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [selectedArticle]);

  useEffect(() => {
    if (!isArticlePanelOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsArticlePanelOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isArticlePanelOpen]);

  const handleArticlePanelTransitionEnd = (event) => {
    if (
      event.target === event.currentTarget &&
      event.propertyName === "transform" &&
      !isArticlePanelOpen
    ) {
      setSelectedArticle(null);
    }
  };

  useEffect(() => {
    if (setActive) setActive("maps");

    const getBlogs = async () => {
      try {
        const blogRef = collection(db, "blogs");
        const snapshot = await getDocs(query(blogRef));

        const locations = new Map();

        snapshot.docs.forEach((blogDoc) => {
          const blog = { id: blogDoc.id, ...blogDoc.data() };
          const countryName =
            typeof blog.country === "string"
              ? blog.country
              : blog.country?.name || "";

          if (!countryName) return;

          const country = countryData.find(
            (entry) => entry.name === countryName
          );
          const city = blog.city
            ? cityData.find(
                (entry) =>
                  entry.country_name === countryName &&
                  entry.name.toLowerCase() === blog.city.toLowerCase()
              )
            : null;

          const locationName = blog.city || countryName;
          const latitude = city
            ? Number(city.latitude)
            : country
              ? Number(country.latitude)
              : null;
          const longitude = city
            ? Number(city.longitude)
            : country
              ? Number(country.longitude)
              : null;

          if (!latitude || !longitude) return;

          const locationKey = `${countryName}:${locationName.toLowerCase()}`;
          if (!locations.has(locationKey)) {
            locations.set(locationKey, {
              id: `${locationName}-${blog.id}`.replace(
                /[^a-zA-Z0-9_-]/g,
                "-"
              ),
              location: [latitude, longitude],
              image: blog.imgUrls?.[0] || "",
              caption: locationName,
              article: {
                id: blog.id,
                title: blog.title || locationName,
                description: blog.description || "",
                author: blog.author || "",
                timestamp: blog.timestamp || null,
                city: blog.city || "",
                country: countryName,
                imgUrls: Array.isArray(blog.imgUrls) ? blog.imgUrls : [],
                tags: Array.isArray(blog.tags) ? blog.tags : [],
              },
              rotate: (locations.size % 5 - 2) * 2,
            });
          }
        });

        setGlobeMarkers(Array.from(locations.values()));
      } catch (error) {
        console.error("Error loading globe markers:", error);
      } finally {
        setLoading(false);
      }
    };

    getBlogs();
  }, [setActive]);

  return (
    <main className="cobe-globe-page">
      {loading ? (
        <div className="blocks-loading" style={{ transform: "scale(1.3)" }}>
          <div className="block-loading orange"></div>
          <div className="block-loading blue"></div>
        </div>
      ) : (
        <CobeGlobe
          className="cobe-globe-wrap"
          markers={globeMarkers}
          speed={0.002}
          onMarkerClick={(marker) => {
            setSelectedArticle(marker.article);
            setIsArticlePanelOpen(false);
          }}
        />
      )}
      <button
        type="button"
        className={`map-article-backdrop${isArticlePanelOpen ? " is-open" : ""}`}
        aria-label="Close article preview"
        aria-hidden={!isArticlePanelOpen}
        tabIndex={isArticlePanelOpen ? 0 : -1}
        onClick={() => setIsArticlePanelOpen(false)}
      />
      <aside
        className={`map-article-panel${isArticlePanelOpen ? " is-open" : ""}`}
        role={selectedArticle ? "dialog" : undefined}
        aria-modal={selectedArticle ? "true" : undefined}
        aria-hidden={!isArticlePanelOpen}
        aria-labelledby="map-article-title"
        onTransitionEnd={handleArticlePanelTransitionEnd}
      >
        {selectedArticle && (
          <article className="map-article-sheet">
            <button
              type="button"
              className="map-article-close"
              aria-label="Close article preview"
              tabIndex={isArticlePanelOpen ? 0 : -1}
              onClick={() => setIsArticlePanelOpen(false)}
            >
              <span aria-hidden="true">&times;</span>
            </button>
            <header className="map-article-hero">
              {selectedArticle.imgUrls[0] ? (
                <img
                  src={selectedArticle.imgUrls[0]}
                  alt={selectedArticle.title}
                />
              ) : (
                <div className="map-article-image-placeholder" />
              )}
              <div className="map-article-hero-shade" />
              <div className="map-article-hero-copy">
                <p>
                  {[selectedArticle.city, selectedArticle.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <h2 id="map-article-title">{selectedArticle.title}</h2>
              </div>
            </header>
            <div className="map-article-body">
              {(selectedArticle.author || selectedArticle.timestamp) && (
                <p className="map-article-meta">
                  {selectedArticle.author && `By ${selectedArticle.author}`}
                  {selectedArticle.author && selectedArticle.timestamp && " · "}
                  {selectedArticle.timestamp?.toDate?.().toDateString()}
                </p>
              )}
              <p className="map-article-description">
                {selectedArticle.description}
              </p>
              {selectedArticle.tags.length > 0 && (
                <ul className="map-article-tags" aria-label="Article tags">
                  {selectedArticle.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                className="map-article-read-more"
                tabIndex={isArticlePanelOpen ? 0 : -1}
                onClick={() => navigate(`/detail/${selectedArticle.id}`)}
              >
                Read full article
              </button>
            </div>
          </article>
        )}
      </aside>
    </main>
  );
}

export default Maps;
