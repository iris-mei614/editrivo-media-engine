export declare const engineAssets: string[];
export declare function readEngineAsset(asset: string): Promise<{bytes: Buffer; contentType: string}>;
