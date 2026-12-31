import React, { useEffect, useState } from "react";
import "./Maps.css";
import { collection, getDocs, query } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import CobeGlobe from "../components/ui/CobeGlobe";
import GlobeLoader from "../components/ui/GlobeLoader";
import PolaroidFocus from "../components/ui/PolaroidFocus";

function Maps({ setActive, onReady }) {
  const [loading, setLoading] = useState(true);
  const [globeMarkers, setGlobeMarkers] = useState([]);
  const [focused, setFocused] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (setActive) setActive("maps");

    const getBlogs = async () => {
      try {
        const blogRef = collection(db, "blogs");
        // The city list is very large, so it stays out of the initial download.
        const [snapshot, { default: countryData }, { default: cityData }] =
          await Promise.all([
            getDocs(query(blogRef)),
            import("../assets/mapJson/countries.json"),
            import("../assets/mapJson/cities.json"),
          ]);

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

  useEffect(() => {
    if (!loading) onReady?.();
  }, [loading, onReady]);

  return (
    <main className="cobe-globe-page">
      {loading ? (
        <GlobeLoader />
      ) : (
        <CobeGlobe
          className="cobe-globe-wrap"
          markers={globeMarkers}
          speed={0.002}
          onMarkerClick={(marker, source) => setFocused({ marker, source })}
        />
      )}
      {focused && (
        <PolaroidFocus
          key={focused.marker.id}
          marker={focused.marker}
          source={focused.source}
          onOpen={() => navigate(`/detail/${focused.marker.article.id}`)}
          onClosed={() => setFocused(null)}
        />
      )}
    </main>
  );
}

export default Maps;
