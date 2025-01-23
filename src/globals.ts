export {};

declare global {
	interface ObjectConstructor {
		/**
		 * Groups members of an iterable according to the return value of the passed callback.
		 * @param items An iterable.
		 * @param keySelector A callback which will be invoked for each item in items.
		 */
		groupBy<K extends PropertyKey, T>(items: Iterable<T>, keySelector: (item: T, index: number) => K): Partial<Record<K, T[]>>;
	}
	interface Window {
		BarcodeDetector?: BarcodeDetector;
		logo?: string;
		MOBILITY_LOGO?: string;
	}

	type BarcodeDetectorOptions = {
		formats?: SupportedFormats[];
	};

	type DetectedBarcode = {
		boundingBox: DOMRectReadOnly;
		cornerPoints: Point2D[];
		format: string;
		rawValue: string;
	};

	type Point2D = {
		x: number;
		y: number;
	};

	type SupportedFormats = 'aztec' | 'code_128' | 'code_39' | 'code_93' | 'codabar' | 'data_matrix' | 'ean_13' | 'ean_8' | 'itf' | 'pdf417' | 'qr_code' | 'upc_a' | 'upc_e' | 'unknown';

	interface BarcodeDetector {
		new (options?: BarcodeDetectorOptions): BarcodeDetector;
		detect(image: HTMLImageElement | SVGImageElement | HTMLVideoElement | HTMLCanvasElement | ImageBitmap | Blob | ImageData): Promise<DetectedBarcode[]>;
		getSupportedFormats(): Promise<SupportedFormats[]>;
	}
	// ts-lint prefer this syntax, but angular wont compile it
	// class BarcodeDetector {
	// 	constructor(options?: BarcodeDetectorOptions);
	// 	detect(image: HTMLImageElement | SVGImageElement | HTMLVideoElement | HTMLCanvasElement | ImageBitmap | Blob | ImageData): Promise<DetectedBarcode[]>;
	// 	getSupportedFormats(): Promise<SupportedFormats[]>;
	// }
}
