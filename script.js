const BoundingBox = {
  a: "",
  b: "",
  c: "",
  d: "",
};

const City = {
  lat: "",
  lon: "",
  name: "",
  boundingBox: BoundingBox,
};

const map = L.map("map");
L.tileLayer("", { minZoom: 11, maxZoom: 13 }).addTo(map);

async function SearchCity() {
  let city = document.getElementById("input").value;

  let apiUrl = `https://nominatim.openstreetmap.org/search?q=${city}&format=json&addressdetails=1&limit=1`;

  try {
    const response = await FetchCity(apiUrl);

    City.lat = response[0].lat;
    City.lon = response[0].lon;
    City.name = response[0].name;

    let [a, b, c, d] = response[0].boundingbox.map(Number);
    City.boundingBox = { a, b, c, d };

    let bounds = [
      [a, c],
      [b, d],
    ];
    map.fitBounds(bounds);

    const overpassQuery = `
    [out:json][timeout:25];
    (
    way["highway"~"motorway|trunk|primary|secondary|tertiary"]
    (${a},${c},${b},${d});
    );
    out geom;
    `;

    fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: overpassQuery,
    })
      .then((res) => res.json())
      .then((data) => {
        data.elements.forEach((el) => {
          if (!el.geometry) return;

          const latlngs = el.geometry.map((p) => [p.lat, p.lon]);

          // hierarchy-based stroke weight
          let weight = 1;
          if (el.tags.highway === "motorway") weight = 3;
          if (el.tags.highway === "trunk") weight = 2.5;
          if (el.tags.highway === "primary") weight = 2;
          if (el.tags.highway === "secondary") weight = 1.5;

          L.polyline(latlngs, {
            color: "white",
            weight: weight,
            opacity: 1,
          }).addTo(map);
        });
      })
      .catch((err) => console.error(err));

    map.setView([City.lat, City.lon], 13);
    
  } catch (error) {
    console.error(error);
  }
}

async function FetchCity(apiUrl) {
  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error("Network response was not ok");
  }

  const data = await response.json();
  return data;
}