// Committed SHA-256 pins for native release assets. The release API supplies download URLs, never
// trust anchors: a missing pin, a changed release digest, or changed bytes all stop the install.
// Update these entries together with the corresponding release when publishing new native inputs.
/** @type {Record<string, Record<string, Record<string, string>>>} */
export const nativeAssets = {
  engines: {
    "engines-e0821c3f37188da940dd": {
      "search-linux-x64-gnu-e65e830e274a692e.node": "sha256:53f1e738e71b9e44a4d79d445d1a0fbd800086069b96e1c3a4f2a5e3e0b83e6a",
      "search-linux-arm64-gnu-e65e830e274a692e.node": "sha256:b73c621532f5e100793aa36abd7c811d292258da9a7d08950052097c8c98a460",
      "search-linux-x64-musl-e65e830e274a692e.node": "sha256:b44a09f7721205306c6b2c22e63bb40210486b920c808f3920c20fabce86ea6c",
      "search-darwin-arm64-e65e830e274a692e.node": "sha256:8777f791994766d094d3e199af934ca2652bc5b51b18cd498db8f7820d22c1b3",
      "search-darwin-x64-e65e830e274a692e.node": "sha256:f75216ab8a7556561442d4c2169d5409d20c2010a333f78a2f363b98c7441916",
      "search-win32-x64-msvc-e65e830e274a692e.node": "sha256:9db073d57e26d6068b1d0bc77b8c0d51540f9c1891a903a627adf9d9d6d4cebf",
      "open-workspace-mail-linux-x64-gnu-6b02ca4d01258825": "sha256:c5b6a15b137e5c936f068f5d63e8f61755a14a9aeb606a6792dac3996acbcbe0",
      "open-workspace-mail-linux-arm64-gnu-6b02ca4d01258825": "sha256:62bf4b4c850ecc5040a73250a36a1c27fd30195bbc40258dc2561ba04aa3e796",
      "open-workspace-mail-linux-x64-musl-6b02ca4d01258825": "sha256:4c2d5091d9c837c07a4ea9946e16c048e25afcb0fbe14af486b3d0f2d776f3a9",
      "open-workspace-mail-darwin-arm64-6b02ca4d01258825": "sha256:6aa4232b906e2c6bd1d40ebaaa71fee4ffbc11458556bae21c4c12ddfc820f7c",
      "open-workspace-mail-darwin-x64-6b02ca4d01258825": "sha256:11a51e5d002d2185cd79a0fde8ae728fee3b66406ae8010ba1c2950dba7b8813",
      "open-workspace-mail-win32-x64-msvc-6b02ca4d01258825.exe": "sha256:4288595e885b13b687989cfd8a28900b67fc953d93aec5c066526695360b138b",
    },
  },
  recorder: {
    "recorder-ffmpeg-9.1-e4befd9fb28fcb410dda": {
      "recorder-ffmpeg-9.1-e4befd9fb28fcb410dda-darwin-arm64.tar.gz": "sha256:70beb2b7ac7a4f69628130b22f5f255f03505e30c0e170f558b1f4dfee1b1f4c",
      "recorder-ffmpeg-9.1-e4befd9fb28fcb410dda-darwin-x64.tar.gz": "sha256:c577d411276b1742b92849ddb6f71b9df389c3286af22c34cd9121d2b84c7215",
      "recorder-ffmpeg-9.1-e4befd9fb28fcb410dda-linux-arm64-gnu.tar.gz": "sha256:2f00c4da6cdc278dc163aa461d733960855a390e95e86d9262e72004fd2f8ff0",
      "recorder-ffmpeg-9.1-e4befd9fb28fcb410dda-linux-x64-gnu.tar.gz": "sha256:640e6c1f9f9475bffa117abb7445eaef2d0122b5f926d80881b6aa939a6e3f8f",
      "recorder-ffmpeg-9.1-e4befd9fb28fcb410dda-win32-x64-msvc.tar.gz": "sha256:929321350ab54ffe005c14cb92cab7a79f4c6e65c2beaa5c24a6c65f47b3d40f",
    },
  },
};

/**
 * @param {string} component
 * @param {string} tag
 * @param {string} name
 * @param {Record<string, Record<string, Record<string, string>>>} [pins]
 */
export function pinnedDigest(component, tag, name, pins = nativeAssets) {
  const release = pins[component]?.[tag];
  const digest = release && Object.hasOwn(release, name) ? release[name] : undefined;
  if (typeof digest !== "string" || !/^sha256:[0-9a-f]{64}$/.test(digest)) {
    throw new Error(`No committed SHA-256 pin for ${component} asset ${name} (${tag}).`);
  }
  return digest;
}
