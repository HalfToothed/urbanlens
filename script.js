const BoundingBox = {
  a: '',
  b: '',
  c: '',
  d: ''
}

const City = {
   lat: "",
   lon: "",
   name: "", 
   boundingBox: BoundingBox,
}

var map = L.map("map").setView([17.385044, 78.486671], 13);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(map);

async function SearchCity() {
  let city = document.getElementById("input").value;

  let apiUrl = `https://nominatim.openstreetmap.org/search?q=${city}&format=json&addressdetails=1&limit=1`;
 
  try {
    const response = await FetchCity(apiUrl);
    console.log(response[0]);
    City.lat = response[0].lat;
    City.lon = response[0].lon;
    City.name = response[0].name;
   
    let [a, b, c, d] = response[0].boundingbox.map(Number);
    City.boundingBox = { a, b, c, d };
    console.log(City.boundingBox);

    let bounds = [[a, c], [b, d]];
    
    L.rectangle(bounds, {color: "#ff7800", weight: 1}).addTo(map);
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
