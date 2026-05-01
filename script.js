var map = L.map('map').setView([35.6762, 139.6503], 12);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Layers
var stationLayer = L.layerGroup().addTo(map);
var railwayLayer = L.layerGroup().addTo(map);
var schoolLayer = L.layerGroup().addTo(map);
var universityLayer = L.layerGroup().addTo(map);
var radiusLayer = L.layerGroup();

// Load data
fetch('data/stations.geojson')
  .then(res => res.json())
  .then(data => {

    L.geoJSON(data, {

      onEachFeature: function(feature, layer) {

        var railway = feature.properties.railway;
        var amenity = feature.properties.amenity;

        // AMBIL TITIK TENGAH 
        var latlng;

        if (layer.getLatLng) {
          latlng = layer.getLatLng(); // point
        } else {
          latlng = layer.getBounds().getCenter(); // polygon
        }

        // STATION 
        if (
          railway === "station" ||
          railway === "halt" ||
          railway === "stop"
        ) {

          var name = feature.properties.name || "Station";

          var marker = L.circleMarker(latlng, {
            radius: 4,
            fillColor: "red",
            color: "#000",
            weight: 1,
            fillOpacity: 0.8
          });

          marker.bindPopup(`<b>${name}</b><br>Railway Station`);

          stationLayer.addLayer(marker);

          // Radius
          var circle = L.circle(latlng, {
            radius: 500,
            color: "blue",
            fillOpacity: 0.1
          });

          radiusLayer.addLayer(circle);
        }

        // RAILWAY LINE
        if (
          railway === "rail" ||
          railway === "subway" ||
          railway === "light_rail"
        ) {

          var color = railway === "subway" ? "blue" : "black";

          layer.setStyle({
            color: color,
            weight: 1,
            opacity: 0.6
          });

          railwayLayer.addLayer(layer);
        }

        // SCHOOL
        if (amenity === "school") {

          var marker = L.circleMarker(latlng, {
            radius: 4,
            fillColor: "green",
            color: "#000",
            weight: 1,
            fillOpacity: 0.8
          });

          marker.bindPopup("School");

          schoolLayer.addLayer(marker);
        }

        // UNIVERSITY
        if (amenity === "university") {

          var marker = L.circleMarker(latlng, {
            radius: 5,
            fillColor: "purple",
            color: "#000",
            weight: 1,
            fillOpacity: 0.8
          });

          marker.bindPopup("University");

          universityLayer.addLayer(marker);
        }

      }

    });

  });


// FILTER UI
var filterControl = L.control({ position: "topright" });

filterControl.onAdd = function () {
  var div = L.DomUtil.create("div", "filter-box");

  div.innerHTML = `
    <h4>Filter</h4>
    <label><input type="checkbox" id="stations" checked> Stations</label><br>
    <label><input type="checkbox" id="railways" checked> Railways</label><br>
    <label><input type="checkbox" id="schools" checked> Schools</label><br>
    <label><input type="checkbox" id="universities" checked> Universities</label><br>
    <label><input type="checkbox" id="radius"> Radius</label>
  `;

  return div;
};

filterControl.addTo(map);


// FILTER EVENT
document.addEventListener("change", function(e) {

  if (e.target.id === "stations") {
    e.target.checked ? map.addLayer(stationLayer) : map.removeLayer(stationLayer);
  }

  if (e.target.id === "railways") {
    e.target.checked ? map.addLayer(railwayLayer) : map.removeLayer(railwayLayer);
  }

  if (e.target.id === "schools") {
    e.target.checked ? map.addLayer(schoolLayer) : map.removeLayer(schoolLayer);
  }

  if (e.target.id === "universities") {
    e.target.checked ? map.addLayer(universityLayer) : map.removeLayer(universityLayer);
  }

  if (e.target.id === "radius") {
    e.target.checked ? map.addLayer(radiusLayer) : map.removeLayer(radiusLayer);
  }

});

var legend = L.control({ position: "bottomright" });

legend.onAdd = function () {
  var div = L.DomUtil.create("div", "legend");
  div.innerHTML = `
    <h4>Legend</h4>
    🔴 Station<br>
    ⚫ Railway<br>
    🟢 School<br>
    🟣 University<br>
    🔵 Subway
  `;
  return div;
};

legend.addTo(map);