import { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import axios from "axios";

const ToDoAddress = ({ formData, setFormData }) => {
  const { t } = useTranslation();
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [streets, setStreets] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedStreet, setSelectedStreet] = useState("");
  const [error, setError] = useState("");

  const commonProps = {
    className: `px-3 py-2 bg-gray-200 rounded-md transition-colors hover:bg-gray-100 focus:bg-white focus-visible:outline-[var(--main-color)] w-full`,
  };

  // Fetch countries on component mount
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        setError(null);
        const token = localStorage.getItem("authToken");

        if (!token) {
          setError("Authentication token not found");
          return;
        }

        const response = await axios
          .get("http://192.168.1.105:7176/api/Settings/GetAllCountry", {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          })
          .then((res) => res.data);

        setCountries(response.data || []);
      } catch (err) {
        console.error("Failed to fetch countries:", err);
        setError(t("home.dashboardError"));
      }
    };

    fetchCountries();
  }, []);

  // Fetch states when country is selected
  useEffect(() => {
    const fetchStates = async () => {
      if (!selectedCountry) {
        setStates([]);
        setSelectedState("");
        return;
      }

      try {
        setError(null);
        const token = localStorage.getItem("authToken");

        if (!token) {
          setError("Authentication token not found");
          return;
        }

        const response = await axios
          .get(
            `http://192.168.1.105:7176/api/Settings/GetStateByCountry/${selectedCountry}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          )
          .then((res) => res.data);

        setStates(response.data || []);
        setSelectedState(""); // Reset state when country changes
        setCities([]); // Reset cities
        setSelectedCity(""); // Reset city
        setStreets([]); // Reset streets
        setSelectedStreet(""); // Reset street
      } catch (err) {
        console.error("Failed to fetch states:", err);
        setError(t("home.dashboardError"));
      }
    };

    fetchStates();
  }, [selectedCountry]);

  // Fetch cities when state is selected
  useEffect(() => {
    const fetchCities = async () => {
      if (!selectedState) {
        setCities([]);
        setSelectedCity("");
        return;
      }

      try {
        setError(null);
        const token = localStorage.getItem("authToken");

        if (!token) {
          setError("Authentication token not found");
          return;
        }

        const response = await axios
          .get(
            `http://192.168.1.105:7176/api/Settings/GetCityByState/${selectedState}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          )
          .then((res) => res.data);

        setCities(response.data || []);
        setSelectedCity(""); // Reset city when state changes
        setStreets([]); // Reset streets
        setSelectedStreet(""); // Reset street
      } catch (err) {
        console.error("Failed to fetch cities:", err);
        setError(t("home.dashboardError"));
      }
    };

    fetchCities();
  }, [selectedState]);

  // Fetch streets when city is selected
  useEffect(() => {
    const fetchStreets = async () => {
      if (!selectedCity) {
        setStreets([]);
        setSelectedStreet("");
        return;
      }

      try {
        setError(null);
        const token = localStorage.getItem("authToken");

        if (!token) {
          setError("Authentication token not found");
          return;
        }

        const response = await axios
          .get(
            `http://192.168.1.105:7176/api/Settings/GetStreetByCity/${selectedCity}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          )
          .then((res) => res.data);

        setStreets(response.data || []);
        setSelectedStreet(""); // Reset street when city changes
      } catch (err) {
        console.error("Failed to fetch streets:", err);
        setError(t("home.dashboardError"));
      }
    };

    fetchStreets();
  }, [selectedCity]);

  // Get name by ID helper functions
  const getCountryName = (countryId) => {
    const country = countries.find((c) => c.id == countryId);
    return country ? country.name : "Unknown Country";
  };

  const getStateName = (stateId) => {
    const state = states.find((s) => s.id == stateId);
    return state ? state.name : "Unknown State";
  };

  const getCityName = (cityId) => {
    const city = cities.find((c) => c.id == cityId);
    return city ? city.name : "Unknown City";
  };

  const getStreetName = (streetId) => {
    const street = streets.find((s) => s.id == streetId);
    return street ? street.name : "Unknown Street";
  };

  const handleAddAddress = () => {
    if (selectedCountry && selectedState && selectedCity && selectedStreet) {
      const newAddress = {
        countryId: selectedCountry,
        countryName: getCountryName(selectedCountry),
        stateId: selectedState,
        stateName: getStateName(selectedState),
        cityId: selectedCity,
        cityName: getCityName(selectedCity),
        streetId: selectedStreet,
        streetName: getStreetName(selectedStreet),
      };

      setFormData({
        ...formData,
        addresses: [...(formData.addresses || []), newAddress],
      });

      // Reset form
      setSelectedCountry("");
      setSelectedState("");
      setSelectedCity("");
      setSelectedStreet("");
      setStates([]);
      setCities([]);
      setStreets([]);
    }
  };

  const handleRemoveAddress = (index) => {
    setFormData({
      ...formData,
      addresses: formData.addresses.filter((_, i) => i !== index),
    });
  };

  // Check if add button should be disabled
  const isAddButtonDisabled = () => {
    return (
      !selectedCountry || !selectedState || !selectedCity || !selectedStreet
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-sm font-medium">
        {t("todoAddress.associatedAddresses")}
      </h1>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          {/* Country Select */}
          <div className="flex flex-col gap-2 flex-1">
            <label className="text-sm font-medium">
              {t("fields.address.country")}
            </label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              {...commonProps}
            >
              <option value="">{t("todoAddress.chooseCountry")}</option>
              {countries.map((country) => (
                <option key={country.id} value={country.id}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>

          {/* State Select */}
          <div className="flex flex-col gap-2 flex-1">
            <label className="text-sm font-medium">
              {t("fields.address.state")}
            </label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              {...commonProps}
              disabled={!selectedCountry}
            >
              <option value="">{t("todoAddress.chooseState")}</option>
              {states.map((state) => (
                <option key={state.id} value={state.id}>
                  {state.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          {/* City Select */}
          <div className="flex flex-col gap-2 flex-1">
            <label className="text-sm font-medium">
              {t("fields.address.city")}
            </label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              {...commonProps}
              disabled={!selectedState}
            >
              <option value="">{t("todoAddress.chooseCity")}</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>

          {/* Street Select */}
          <div className="flex flex-col gap-2 flex-1">
            <label className="text-sm font-medium">
              {t("fields.address.street")}
            </label>
            <select
              value={selectedStreet}
              onChange={(e) => setSelectedStreet(e.target.value)}
              {...commonProps}
              disabled={!selectedCity}
            >
              <option value="">{t("todoAddress.chooseStreet")}</option>
              {streets.map((street) => (
                <option key={street.id} value={street.id}>
                  {street.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Add Button */}
        <button
          type="button"
          onClick={handleAddAddress}
          disabled={isAddButtonDisabled()}
          className="px-4 py-2 text-white bg-[var(--main-color)] rounded-md hover:bg-[var(--main-color-darker)] cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-start"
        >
          {t("todoAddress.addButton")}
        </button>
      </div>

      {/* Display Added Addresses */}
      <div className="flex flex-col gap-2 mt-2">
        {(formData.addresses || []).map((address, index) => {
          return (
            <div
              key={index}
              className="flex justify-between items-center bg-gray-200 p-2 rounded-md"
            >
              <span>
                {address.countryName} / {address.stateName} / {address.cityName}{" "}
                / {address.streetName}
              </span>
              <FaTrash
                className="cursor-pointer hover:text-red-500"
                onClick={() => handleRemoveAddress(index)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ToDoAddress;
