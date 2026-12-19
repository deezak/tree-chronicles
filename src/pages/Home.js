import React, { useState, useEffect } from 'react'; 
import BigTitle from '../components/BigTitle/BigTitle';
import "./Home.css";
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import PlaceCounter from '../components/PlaceCounter/PlaceCounter';
import useWindowSize from '../components/useWindowSize';

const Home = () => {
  const { width } = useWindowSize();
  const isDesktop = width >= 1280;
  const [uniqueCountryCount, setUniqueCountryCount] = useState(0);
  const [uniqueCityCount, setUniqueCityCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUniqueCounts = async () => {
      try {
        const blogRef = collection(db, "blogs");
        const querySnapshot = await getDocs(blogRef);

        const uniqueCountries = new Set();
        const uniqueCities = new Set();

        querySnapshot.forEach((doc) => {
          const country = doc.data().country;
          const city = doc.data().city;
          if (country) {
            uniqueCountries.add(country);
          }
          if (city) {
            uniqueCities.add(city);
          }
        });

        setUniqueCountryCount(uniqueCountries.size);
        setUniqueCityCount(uniqueCities.size);
      } catch (error) {
        console.error("Error fetching data: ", error);
      } finally {
        setLoading(false);
      }
    };

    getUniqueCounts();
  }, []);

  return (
    <div className={`Home-Page${isDesktop ? ' Home-Page-desktop' : ''}`}>
      <BigTitle />
      <PlaceCounter
        loading={loading}
        countryCount={uniqueCountryCount}
        cityCount={uniqueCityCount}
      />
    </div>
  );
};

export default Home;
