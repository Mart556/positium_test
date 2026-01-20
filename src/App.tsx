import { MapContainer, WMSTileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { estCRS, toWGS84 } from "../utils/crs";
import "./App.css";
import kaldajoonData from "../data/e_204_kaldajoon_j.json" assert { type: "json" };
import { useEffect } from "react";
import type {
	KaldajoonFeatureCollection,
	EnhancedKaldajoonFeature,
	EnhancedKaldajoonFeatureCollection,
} from "../types/kaldajoon";

const tartuLEST = { y: 6474000, x: 659000 };

const tartuLatLonArray = toWGS84(tartuLEST.x, tartuLEST.y); // [lat, lng]

const tartuCenter: L.LatLngTuple = [tartuLatLonArray[0], tartuLatLonArray[1]];

const kaldajoonStyle = {
	color: "#0066ff",
	weight: 2,
	opacity: 0.8,
};

const onEachFeature = (feature: GeoJSON.Feature, layer: L.Layer) => {
	if (feature.properties) {
		const props = feature.properties;
		layer.bindPopup(`
			<strong>${props.kood_tekst || "Kaldajoon"}</strong><br/>
			Tüüp: ${props.tyyp_tekst || "N/A"}<br/>
			Veekogu: ${props.kalda_veekogu_tyyp_tekst || "N/A"}
		`);
	}
};

const wgs84Data: EnhancedKaldajoonFeatureCollection = {
	type: "FeatureCollection",
	features: (kaldajoonData as KaldajoonFeatureCollection).features.map(
		(feature) => {
			let minLng = 180,
				minLat = 90,
				maxLng = -180,
				maxLat = -90;

			const coordinates =
				feature.geometry.type === "LineString"
					? feature.geometry.coordinates.map((coord: number[]) => {
							const [lat, lng] = toWGS84(coord[0], coord[1]);
							if (lng < minLng) minLng = lng;
							if (lat < minLat) minLat = lat;
							if (lng > maxLng) maxLng = lng;
							if (lat > maxLat) maxLat = lat;
							return [lng, lat];
						})
					: feature.geometry;

			return {
				...feature,
				bbox: [minLng, minLat, maxLng, maxLat],
				geometry: {
					type: "LineString",
					coordinates,
				},
			} as EnhancedKaldajoonFeature;
		},
	),
};

function GeoJSONLayer() {
	const map = useMap();

	useEffect(() => {
		if (!map) return;

		const canvasRenderer = L.canvas();

		const lineLayer = L.geoJSON(wgs84Data as GeoJSON.FeatureCollection, {
			style: kaldajoonStyle,
			onEachFeature: onEachFeature,
		});

		lineLayer.addTo(map);

		const pointsGroup = L.layerGroup().addTo(map);

		const updatePoints = () => {
			const zoom = map.getZoom();

			if (zoom < 10) {
				pointsGroup.clearLayers();
				return;
			}

			const bounds = map.getBounds();
			const visiblePoints: L.Layer[] = [];

			wgs84Data.features.forEach((feature: EnhancedKaldajoonFeature) => {
				if (!feature.bbox) return;

				const fMinLng = feature.bbox[0];
				const fMinLat = feature.bbox[1];
				const fMaxLng = feature.bbox[2];
				const fMaxLat = feature.bbox[3];

				if (
					fMaxLng < bounds.getWest() ||
					fMinLng > bounds.getEast() ||
					fMaxLat < bounds.getSouth() ||
					fMinLat > bounds.getNorth()
				) {
					return;
				}

				if (feature.geometry.type === "LineString") {
					(feature.geometry.coordinates as number[][]).forEach((coord) => {
						const [lng, lat] = coord;
						if (bounds.contains([lat, lng])) {
							const marker = L.circleMarker([lat, lng], {
								radius: 3,
								color: "#ff0000",
								fillColor: "#ff0000",
								fillOpacity: 0.8,
								stroke: false,
								renderer: canvasRenderer,
								interactive: false,
							});
							visiblePoints.push(marker);
						}
					});
				}
			});

			pointsGroup.clearLayers();
			pointsGroup.addLayer(L.layerGroup(visiblePoints));
		};

		let timeoutId: number;
		const debouncedUpdate = () => {
			clearTimeout(timeoutId);
			timeoutId = setTimeout(updatePoints, 100);
		};

		map.on("moveend", debouncedUpdate);
		map.on("zoomend", debouncedUpdate);

		debouncedUpdate();

		return () => {
			map.off("moveend", debouncedUpdate);
			map.off("zoomend", debouncedUpdate);
			map.removeLayer(lineLayer);
			map.removeLayer(pointsGroup);
		};
	}, [map]);

	return null;
}

function App() {
	return (
		<MapContainer
			crs={estCRS}
			center={tartuCenter}
			zoom={4}
			scrollWheelZoom={true}
			style={{ height: "100%", width: "100%" }}
		>
			<WMSTileLayer
				url='https://kaart.maaamet.ee/wms/alus?'
				layers='pohi_vv'
				format='image/png'
				transparent={true}
				attribution='&copy; <a href="https://www.maaamet.ee/">Maa-amet</a>'
			/>
			<GeoJSONLayer />
		</MapContainer>
	);
}

export default App;
