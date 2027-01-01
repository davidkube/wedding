// The browser only requests files on the wedding site. Fail the build if a photo is missing.
import { mkdir, writeFile, readFile } from "node:fs/promises";
const ids = [
  "1652509573480-a190f1c61f6d", // https://unsplash.com/pt-br/fotografias/uma-mao-segurando-uma-chave-pJiZUJV0Mgw
  "1582461200085-9d83d1cca778", // https://unsplash.com/photos/a-person-holding-a-flashlight-in-their-hand-US27lNtFayc
  "1499803270242-467f7311582d", // https://unsplash.com/photos/hiking-backpacks-on-grass-with-mountains-background-D75_5tWZDQ4
  "1618677366787-9727aacca7ea", // https://unsplash.com/photos/black-framed-sunglasses-on-white-surface-DQcu4QOdj5c
  "1605054889916-4e6e6c7ef9b3", // https://unsplash.com/es/fotos/libro-abierto-sobre-mesa-de-madera-marron-9q_fpEbcMOM
  "1724937721130-c9a9a4ee477e", // https://unsplash.com/photos/a-close-up-of-a-necklace-on-a-black-cloth-D9vqwfE7YGI
  "1560088161-ca82e528afc9", // https://unsplash.com/fr/photos/personnes-se-produisant-sur-scene-8adqeHcZENI
  "1510940545959-2bdb185a60de", // https://unsplash.com/photos/person-holding-black-and-gray-slr-camera-HAkJVDju4qA
  "1588497007661-22f778c999ff", // https://unsplash.com/photos/red-and-black-vinyl-record-2Slt6VNTeSQ
  "1621932332797-6d600e63e1c5", // https://unsplash.com/photos/person-wearing-brown-leather-strap-gold-round-analog-watch-N5Giu01zJcg
  "1566854119089-b57a359d165e", // https://unsplash.com/photos/fBToFoDmyCo
  "1596241913242-b20788b3dfeb", // https://unsplash.com/es/fotos/una-mesa-de-picnic-con-una-cesta-y-flores-NjQ_gzJfeiw
];
const dir = "public/images/trivia";
await mkdir(dir, { recursive: true });
await Promise.all(ids.map(async (id,i) => {
  const file = dir + "/" + i + ".jpg";
  const valid = b => b?.length > 1500 && b[0] === 255 && b[1] === 216;
  if (valid(await readFile(file).catch(() => null))) return;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const url = "https://images.unsplash.com/photo-" + id + "?fit=crop&w=640&h=446&fm=jpg&q=82";
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!response.ok) continue;
      const image = new Uint8Array(await response.arrayBuffer());
      if (valid(image)) return await writeFile(file, image);
    } catch { /* retry the source */ }
  }
  throw Error("Could not prepare trivia image " + i);
}));
