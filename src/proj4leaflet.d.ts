import * as L from "leaflet";

declare module "leaflet" {
	namespace Proj {
		class CRS extends L.CRS {
			constructor(
				code: string,
				proj4def: string,
				options?: {
					resolutions?: number[];
					origin?: [number, number];
					bounds?: L.Bounds;
					transformation?: L.Transformation;
				},
			);
		}
	}
}

declare module "proj4leaflet" {}
