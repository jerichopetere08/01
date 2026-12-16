// ============================================================================
// MODULE 4: Initialize Leaflet Map Centered on Hinundayan, Southern Leyte
// ============================================================================
const studyAreaCenter = [10.3497, 125.2460];
const initialZoom = 13;

const map = L.map("map").setView(studyAreaCenter, initialZoom);

// ============================================================================
// MODULE 5: Raster Tiles & Switching Basemaps
// ============================================================================
const osmLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
});

const esriSatellite = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    maxZoom: 19,
    attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics"
  }
);

// Add default basemap
osmLayer.addTo(map);

// Layer control for switching basemaps
const baseMaps = {
  "Street Map (OpenStreetMap)": osmLayer,
  "Satellite Terrain (Esri World Imagery)": esriSatellite
};

L.control.layers(baseMaps, null, { collapsed: false }).addTo(map);

// ============================================================================
// MODULE 6: Plotting Primary Reference Point with Coordinate Variables
// ============================================================================
const mdrrmoLat = 10.349708;
const mdrrmoLng = 125.250793;

const commandCenterMarker = L.marker([mdrrmoLat, mdrrmoLng]).addTo(map);
commandCenterMarker.bindPopup(`
  <div class="popup-card">
    <h3>Hinundayan Central / MDRRMO Reference</h3>
    <p><strong>Role:</strong> Primary Municipal Command Reference</p>
    <p><strong>Barangay:</strong> District III</p>
    <p><strong>Coordinates:</strong> ${mdrrmoLat.toFixed(6)}, ${mdrrmoLng.toFixed(6)}</p>
  </div>
`);

// ============================================================================
// MODULE 11: Conditional Data Styling (Matches Required Hex Palette)
// ============================================================================
function getFeatureColor(feature) {
  const type = feature.properties.feature_type;
  const risk = feature.properties.risk_level;

  if (type === "Evacuation Center") {
    if (risk === "Proposed") {
      return "#7952A3"; // Purple: Proposed facility
    }
    return "#1677B8"; // Blue: Evacuation facility
  }

  if (risk === "High") {
    return "#D62828"; // Red: High hazard
  } else if (risk === "Moderate") {
    return "#F4A261"; // Orange: Moderate hazard
  } else if (risk === "Low") {
    return "#2A9D62"; // Green: Low hazard
  } else {
    return "#929DA5"; // Gray: Unclassified
  }
}

// Slight visual offset helper so co-located Flood, Landslide, and Evacuation
// markers at the exact same school coordinates remain individually clickable
function getDisplayCoordinates(feature) {
  const [lng, lat] = feature.geometry.coordinates;
  const type = feature.properties.feature_type;
  const offset = 0.00035; // ~38 meters visual separation

  if (type === "Flood") {
    return [lat + offset, lng - offset];
  } else if (type === "Landslide") {
    return [lat - offset, lng + offset];
  } else if (type === "Screening") {
    return [lat - offset, lng - offset];
  }
  return [lat, lng]; // Evacuation centers stay at exact true coordinates
}

// ============================================================================
// MODULE 10: Interactive Popups & Data Extraction (onEachFeature)
// ============================================================================
function onEachFeature(feature, layer) {
  const props = feature.properties || {};
  const [lng, lat] = feature.geometry.coordinates;
  const badgeColor = getFeatureColor(feature);

  const name = props.name || "Unnamed Location";
  const barangay = props.barangay || "N/A";
  const featureType = props.feature_type || "Unknown";
  const riskLevel = props.risk_level || "Unclassified";
  const remarks = props.capacity_or_notes || "No remarks available";

  const popupHTML = `
    <div class="popup-card">
      <h3>${name}</h3>
      <p><strong>Barangay:</strong> ${barangay}</p>
      <p><strong>Feature Type:</strong> ${featureType}</p>
      <p><strong>Risk / Status:</strong> 
        <span class="popup-badge" style="background:${badgeColor};">${riskLevel}</span>
      </p>
      <p><strong>Coordinates:</strong> ${lat.toFixed(6)}, ${lng.toFixed(6)}</p>
      <p><strong>Remarks:</strong> ${remarks}</p>
    </div>
  `;

  layer.bindPopup(popupHTML);
}

// ============================================================================
// MODULE 9: Loading GeoJSON onto the Map (fetch + L.geoJSON + CodePen Fallback)
// ============================================================================
let geoJsonLayerGroup = L.layerGroup().addTo(map);
let fullGeoJsonData = null;

function renderGeoJson(data) {
  fullGeoJsonData = data;
  geoJsonLayerGroup.clearLayers();

  const activeCategories = Array.from(
    document.querySelectorAll(".layer-toggle:checked")
  ).map((cb) => cb.value);

  const geoLayer = L.geoJSON(data, {
    filter: function (feature) {
      return activeCategories.includes(feature.properties.feature_type);
    },
    pointToLayer: function (feature, latlng) {
      const displayLatLng = getDisplayCoordinates(feature);
      const fillColor = getFeatureColor(feature);
      const isEvac = feature.properties.feature_type === "Evacuation Center";

      return L.circleMarker(displayLatLng, {
        radius: isEvac ? 9 : 7,
        fillColor: fillColor,
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.92
      });
    },
    onEachFeature: onEachFeature
  });

  geoJsonLayerGroup.addLayer(geoLayer);
}

// Bind sidebar checkbox filters
document.querySelectorAll(".layer-toggle").forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    if (fullGeoJsonData) {
      renderGeoJson(fullGeoJsonData);
    }
  });
});

// Embedded GeoJSON fallback (enables instant execution on CodePen)
const embeddedGeoJSON = {
  "type": "FeatureCollection",
  "features": [
    { "type": "Feature", "properties": { "id": "E01", "name": "Cabulisan MG Elementary School", "barangay": "Cabulisan", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.212369, 10.344389] } },
    { "type": "Feature", "properties": { "id": "E02", "name": "Cat-iwing MG Elementary School", "barangay": "Cat-iwing", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.265026, 10.317621] } },
    { "type": "Feature", "properties": { "id": "E03", "name": "Hinundayan Central School", "barangay": "District III", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.250793, 10.349708] } },
    { "type": "Feature", "properties": { "id": "E04", "name": "Hubasan Elementary School", "barangay": "Hubasan", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.228248, 10.335438] } },
    { "type": "Feature", "properties": { "id": "E05", "name": "Lungsodaan Elementary School", "barangay": "Lungsodaan", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Previously assessed - Verify current designation" }, "geometry": { "type": "Point", "coordinates": [125.250374, 10.356600] } },
    { "type": "Feature", "properties": { "id": "E06", "name": "Amaga Elementary School", "barangay": "Amaga", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.246720, 10.323400] } },
    { "type": "Feature", "properties": { "id": "E07", "name": "Ambao Elementary School", "barangay": "Ambao", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.262245, 10.337528] } },
    { "type": "Feature", "properties": { "id": "E08", "name": "An-an Elementary School", "barangay": "An-an", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.241337, 10.387532] } },
    { "type": "Feature", "properties": { "id": "E09", "name": "Baculod Elementary School", "barangay": "Baculod", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.237689, 10.363808] } },
    { "type": "Feature", "properties": { "id": "E10", "name": "Biasong MG Elementary School", "barangay": "Biasong", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.244298, 10.341265] } },
    { "type": "Feature", "properties": { "id": "E11", "name": "Lungsodaan National High School", "barangay": "Lungsodaan", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.249031, 10.356653] } },
    { "type": "Feature", "properties": { "id": "E12", "name": "Navalita MG Elementary School", "barangay": "Navalita", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.234814, 10.349370] } },
    { "type": "Feature", "properties": { "id": "E13", "name": "Plaridel Elementary School", "barangay": "Plaridel", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.241022, 10.315595] } },
    { "type": "Feature", "properties": { "id": "E14", "name": "Sagbok Elementary School", "barangay": "Sagbok", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.264168, 10.319880] } },
    { "type": "Feature", "properties": { "id": "E15", "name": "Bugho Elementary School", "barangay": "Bugho", "feature_type": "Evacuation Center", "risk_level": "Safe", "capacity_or_notes": "Potential - School location" }, "geometry": { "type": "Point", "coordinates": [125.237761, 10.365919] } },
    { "type": "Feature", "properties": { "id": "E16", "name": "An-an Multipurpose Building", "barangay": "An-an", "feature_type": "Evacuation Center", "risk_level": "Proposed", "capacity_or_notes": "Proposed - DPWH project site" }, "geometry": { "type": "Point", "coordinates": [125.239592, 10.380787] } },
    { "type": "Feature", "properties": { "id": "E17", "name": "Sabang Multipurpose Building", "barangay": "Sabang", "feature_type": "Evacuation Center", "risk_level": "Proposed", "capacity_or_notes": "Proposed - DPWH project site" }, "geometry": { "type": "Point", "coordinates": [125.255951, 10.359952] } },
    { "type": "Feature", "properties": { "id": "F01", "name": "Amaga Flood Indicator", "barangay": "Amaga", "feature_type": "Flood", "risk_level": "Low", "capacity_or_notes": "Low flood susceptibility indicator" }, "geometry": { "type": "Point", "coordinates": [125.246720, 10.323400] } },
    { "type": "Feature", "properties": { "id": "F02", "name": "Ambao Flood Indicator", "barangay": "Ambao", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.262245, 10.337528] } },
    { "type": "Feature", "properties": { "id": "F03", "name": "An-an Flood Indicator", "barangay": "An-an", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.241337, 10.387532] } },
    { "type": "Feature", "properties": { "id": "F04", "name": "Baculod Flood Indicator", "barangay": "Baculod", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.237689, 10.363808] } },
    { "type": "Feature", "properties": { "id": "F05", "name": "Biasong Flood Indicator", "barangay": "Biasong", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.244298, 10.341265] } },
    { "type": "Feature", "properties": { "id": "F06", "name": "Bugho Flood Indicator", "barangay": "Bugho", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.237761, 10.365919] } },
    { "type": "Feature", "properties": { "id": "F07", "name": "Cat-iwing Flood Indicator", "barangay": "Cat-iwing", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.265026, 10.317621] } },
    { "type": "Feature", "properties": { "id": "F08", "name": "District I Flood Indicator", "barangay": "District I", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.245000, 10.349000] } },
    { "type": "Feature", "properties": { "id": "F09", "name": "District II Flood Indicator", "barangay": "District II", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.248000, 10.346000] } },
    { "type": "Feature", "properties": { "id": "F10", "name": "District III Flood Indicator", "barangay": "District III", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.250793, 10.349708] } },
    { "type": "Feature", "properties": { "id": "F11", "name": "Hubasan Flood Indicator", "barangay": "Hubasan", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.228248, 10.335438] } },
    { "type": "Feature", "properties": { "id": "F12", "name": "Lungsodaan Flood Indicator", "barangay": "Lungsodaan", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.250374, 10.356600] } },
    { "type": "Feature", "properties": { "id": "F13", "name": "Navalita Flood Indicator", "barangay": "Navalita", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.234814, 10.349370] } },
    { "type": "Feature", "properties": { "id": "F14", "name": "Sabang Flood Indicator", "barangay": "Sabang", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.255951, 10.359952] } },
    { "type": "Feature", "properties": { "id": "F15", "name": "Sagbok Flood Indicator", "barangay": "Sagbok", "feature_type": "Flood", "risk_level": "High", "capacity_or_notes": "High flood hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.264168, 10.319880] } },
    { "type": "Feature", "properties": { "id": "L01", "name": "Cabulisan Landslide Indicator", "barangay": "Cabulisan", "feature_type": "Landslide", "risk_level": "High", "capacity_or_notes": "High landslide hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.212369, 10.344389] } },
    { "type": "Feature", "properties": { "id": "L02", "name": "Hubasan Landslide Indicator", "barangay": "Hubasan", "feature_type": "Landslide", "risk_level": "High", "capacity_or_notes": "High landslide hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.228248, 10.335438] } },
    { "type": "Feature", "properties": { "id": "L03", "name": "Sagbok Landslide Indicator", "barangay": "Sagbok", "feature_type": "Landslide", "risk_level": "High", "capacity_or_notes": "High landslide hazard indicator" }, "geometry": { "type": "Point", "coordinates": [125.264168, 10.319880] } },
    { "type": "Feature", "properties": { "id": "L04", "name": "Amaga Landslide Indicator", "barangay": "Amaga", "feature_type": "Landslide", "risk_level": "Moderate", "capacity_or_notes": "Low/Moderate landslide risk" }, "geometry": { "type": "Point", "coordinates": [125.246720, 10.323400] } },
    { "type": "Feature", "properties": { "id": "L05", "name": "Ambao Landslide Indicator", "barangay": "Ambao", "feature_type": "Landslide", "risk_level": "Moderate", "capacity_or_notes": "Low/Moderate landslide risk" }, "geometry": { "type": "Point", "coordinates": [125.262245, 10.337528] } },
    { "type": "Feature", "properties": { "id": "L06", "name": "An-an Landslide Indicator", "barangay": "An-an", "feature_type": "Landslide", "risk_level": "Moderate", "capacity_or_notes": "Low/Moderate landslide risk" }, "geometry": { "type": "Point", "coordinates": [125.241337, 10.387532] } },
    { "type": "Feature", "properties": { "id": "L07", "name": "Baculod Landslide Indicator", "barangay": "Baculod", "feature_type": "Landslide", "risk_level": "Moderate", "capacity_or_notes": "Low/Moderate landslide risk" }, "geometry": { "type": "Point", "coordinates": [125.237689, 10.363808] } },
    { "type": "Feature", "properties": { "id": "L08", "name": "Biasong Landslide Indicator", "barangay": "Biasong", "feature_type": "Landslide", "risk_level": "Moderate", "capacity_or_notes": "Low/Moderate landslide risk" }, "geometry": { "type": "Point", "coordinates": [125.244298, 10.341265] } },
    { "type": "Feature", "properties": { "id": "L09", "name": "Bugho Landslide Indicator", "barangay": "Bugho", "feature_type": "Landslide", "risk_level": "Moderate", "capacity_or_notes": "Low/Moderate landslide risk" }, "geometry": { "type": "Point", "coordinates": [125.237761, 10.365919] } },
    { "type": "Feature", "properties": { "id": "L10", "name": "Cat-iwing Landslide Indicator", "barangay": "Cat-iwing", "feature_type": "Landslide", "risk_level": "Moderate", "capacity_or_notes": "Low/Moderate landslide risk" }, "geometry": { "type": "Point", "coordinates": [125.265026, 10.317621] } },
    { "type": "Feature", "properties": { "id": "L11", "name": "Navalita Landslide Indicator", "barangay": "Navalita", "feature_type": "Landslide", "risk_level": "Moderate", "capacity_or_notes": "Low/Moderate landslide risk" }, "geometry": { "type": "Point", "coordinates": [125.234814, 10.349370] } },
    { "type": "Feature", "properties": { "id": "L12", "name": "Plaridel Landslide Indicator", "barangay": "Plaridel", "feature_type": "Landslide", "risk_level": "Moderate", "capacity_or_notes": "Low/Moderate landslide risk" }, "geometry": { "type": "Point", "coordinates": [125.241022, 10.315595] } },
    { "type": "Feature", "properties": { "id": "L13", "name": "Sabang Landslide Indicator", "barangay": "Sabang", "feature_type": "Landslide", "risk_level": "Moderate", "capacity_or_notes": "Low/Moderate landslide risk" }, "geometry": { "type": "Point", "coordinates": [125.255951, 10.359952] } },
    { "type": "Feature", "properties": { "id": "S01", "name": "Amaga Screening Point", "barangay": "Amaga", "feature_type": "Screening", "risk_level": "Unclassified", "capacity_or_notes": "Flood: Low | Landslide: Low/Moderate | Status: Unverified" }
  ]
};

// Dynamically fetch external data.geojson (GitHub Pages), with seamless fallback for CodePen
fetch("data.geojson")
  .then((response) => {
    if (!response.ok) {
      throw new Error("External GeoJSON not found, using embedded dataset.");
    }
    return response.json();
  })
  .then((data) => {
    renderGeoJson(data);
  })
  .catch(() => {
    renderGeoJson(embeddedGeoJSON);
  });
