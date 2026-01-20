/**
 * Type definitions for kaldajoon (bank line) GeoJSON data from Maa-amet
 */

/**
 * Properties of a kaldajoon feature from the E-204 dataset
 */
export interface KaldajoonProperties {
	fid: number;
	etak_id: number;
	kood: number;
	kood_tekst: string; // e.g., "Kaldajoon"
	tyyp: number;
	tyyp_tekst: string; // e.g., "Selge"
	kalda_veekogu_tyyp: number;
	kalda_veekogu_tyyp_tekst: string; // e.g., "Seisuveekogu kallas"
	halduspiir: number;
	halduspiir_tekst: string;
	markused: string | null;
	vajalik: number;
	vajalik_tekst: string;
	andmeallika_id: number;
	korgusallika_id: number;
	ruumikujuallika_id: number;
	muutmisaeg: string; // ISO 8601 datetime
	geom_muutmisaeg: string; // ISO 8601 datetime
}

/**
 * LineString geometry for kaldajoon
 */
export interface KaldajoonGeometry {
	type: "LineString";
	coordinates: number[][]; // [x, y] in L-EST coordinates
}

/**
 * Single kaldajoon feature
 */
export interface KaldajoonFeature extends GeoJSON.Feature<
	KaldajoonGeometry,
	KaldajoonProperties
> {
	id: string;
	geometry_name: string;
}

/**
 * Enhanced feature with bounding box (used for optimization)
 */
export interface EnhancedKaldajoonFeature extends KaldajoonFeature {
	bbox?: [number, number, number, number]; // [minLng, minLat, maxLng, maxLat]
	geometry: {
		type: "LineString";
		coordinates: number[][]; // [lng, lat] in WGS84 after transformation
	};
}

/**
 * Complete kaldajoon FeatureCollection
 */
export interface KaldajoonFeatureCollection extends GeoJSON.FeatureCollection<
	KaldajoonGeometry,
	KaldajoonProperties
> {
	features: KaldajoonFeature[];
}

/**
 * Enhanced FeatureCollection with bbox and transformed coordinates
 */
export interface EnhancedKaldajoonFeatureCollection
	extends GeoJSON.FeatureCollection {
	type: "FeatureCollection";
	features: EnhancedKaldajoonFeature[];
}
