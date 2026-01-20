import L from "leaflet";
import "proj4leaflet";
import proj4 from "proj4";

// Eesti L-EST 97 koordinaatsüsteemi definitsioon
const crsString =
	"+proj=lcc +lat_1=59.33333333333334 +lat_2=58 +lat_0=57.51755393055556 +lon_0=24 +x_0=500000 +y_0=6375000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs";

// Registreeri EPSG:3301 proj4-s
proj4.defs("EPSG:3301", crsString);

// Maa-ameti kaartide resolutsioonid (zoom levels)
const resolutions = [
	4000, 2000, 1000, 500, 250, 125, 62.5, 31.25, 15.625, 7.8125, 3.90625,
	1.953125, 0.9765625, 0.48828125, 0.244140625, 0.1220703125, 0.06103515625,
];

// Defineerime CRS-i (Coordinate Reference System) kasutades proj4leaflet
export const estCRS = new L.Proj.CRS("EPSG:3301", crsString, {
	resolutions: resolutions,
	origin: [40500, 5993000],
	bounds: L.bounds([40500, 5993000], [1064500, 7017000]),
}) as L.CRS;

// Abifunktsioon koordinaatide teisendamiseks WGS84 -> L-EST
export const toEST = (lat: number, lng: number): [number, number] => {
	const result = proj4("EPSG:4326", "EPSG:3301", [lng, lat]);
	return [result[0], result[1]];
};

// Abifunktsioon koordinaatide teisendamiseks L-EST -> WGS84
export const toWGS84 = (x: number, y: number): [number, number] => {
	const result = proj4("EPSG:3301", "EPSG:4326", [x, y]);
	return [result[1], result[0]]; // [lat, lng]
};
