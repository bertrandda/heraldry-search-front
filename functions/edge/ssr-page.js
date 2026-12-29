import consumers from 'node:stream/consumers';
import { generateLargeUrl, generateUrlWithPadding } from '../../src/helpers/image.js'

import { S3Client } from 'https://deno.land/x/s3_lite_client@0.6.1/mod.ts';

const getObject = async (key) => {
  const s3 = new S3Client({
    region: Deno.env.get('S3_REGION'),
    endPoint: Deno.env.get('S3_ENDPOINT'),
    port: 443,
    useSSL: true,
    accessKey: Deno.env.get('S3_ACCESS_KEY_ID'),
    secretKey: Deno.env.get('S3_SECRET_ACCESS_KEY'),
    bucket: Deno.env.get('S3_BUCKET_NAME'),
  });

  const file = await s3.getObject(key);

  return consumers.buffer(file.body);
};

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

const escapeJson = (json) => json.replaceAll('<', '\\u003c');

export default async function handler(req, context) {
  const { origin, pathname } = new URL(req.url);

  const response = await context.next();
  let htmlData = await response.text();

  if (pathname === '/maps') {
    htmlData = htmlData.replaceAll(
      '<title>Armorial de France</title>',
      `<title>Armorial de France - Carte</title>`
    );
    htmlData = htmlData.replaceAll(
      'content="Armorial de France"',
      `content="Armorial de France - Carte"`
    );
    htmlData = htmlData.replaceAll(
      /content="Trouvez[^"]+"/gm,
      `content="Explorez une carte interactive affichant les blasons des communes de France. Plongez dans l’histoire et l’héritage héraldique de chaque ville et village."`
    );
    htmlData = htmlData.replaceAll(
      'content="https://armorialdefrance.org"',
      `content="https://armorialdefrance.org${pathname}"`
    );
    htmlData = htmlData.replaceAll(
      'href="https://armorialdefrance.org/"',
      `href="https://armorialdefrance.org${pathname}"`
    );
    htmlData = htmlData.replaceAll(
      'content="https://armorialdefrance.org/icon-og.png"',
      `content="${origin}/icon-map-og.png"`
    );
    htmlData = htmlData.replaceAll(
      'content="https://armorialdefrance.org/icon-twitter.png"',
      `content="${origin}/icon-map-twitter.png"`
    );

    response.headers.append('cache-control', 'public, max-age=604800, s-maxage=2678400') // 7d local, 31d CDN
    return new Response(htmlData, response);
  }

  try {
    const emblem = await getObject(`${pathname}.json`.replace(/^\//, ''));
    const emblemJson = JSON.parse(emblem.toString());
    const title = escapeHtml(`Armorial de France - ${emblemJson.name}`);
    const url = escapeHtml(`https://armorialdefrance.org${pathname}`);
    htmlData = htmlData.replaceAll(
      '<title>Armorial de France</title>',
      () => `<title>${title}</title>`
    );
    htmlData = htmlData.replaceAll(
      'content="Armorial de France"',
      () => `content="${title}"`
    );
    if (emblemJson.descriptionText) {
      const description = escapeHtml(emblemJson.descriptionText.split('\n')[0]);
      htmlData = htmlData.replaceAll(
        /content="Trouvez[^"]+"/gm,
        () => `content="${description}"`
      );
    }
    htmlData = htmlData.replaceAll(
      'content="https://armorialdefrance.org"',
      () => `content="${url}"`
    );
    htmlData = htmlData.replaceAll(
      'href="https://armorialdefrance.org/"',
      () => `href="${url}"`
    );
    htmlData = htmlData.replaceAll(
      'content="https://armorialdefrance.org/icon-og.png"',
      () => `content="${escapeHtml(generateUrlWithPadding(
        generateLargeUrl(emblemJson.imageUrl, 500, false),
        1200,
        627
      ))}"`
    );
    htmlData = htmlData.replaceAll(
      'content="https://armorialdefrance.org/icon-twitter.png"',
      () => `content="${escapeHtml(generateUrlWithPadding(
        generateLargeUrl(emblemJson.imageUrl, 500, false),
        700,
        700
      ))}"`
    );
    htmlData = htmlData.replace(
      '<script>window.__EMBLEM_DATA__=""</script>',
      () => `<script>window.__EMBLEM_DATA__ = ${escapeJson(emblem.toString())}</script>`
    );
  } catch (error) {
    console.log(error)
    console.log(`No emblem associated for path ${pathname}`);
    const url = new URL('/', req.url);

    return Response.redirect(url);
  }

  response.headers.append('cache-control', 'public, max-age=604800, s-maxage=2678400') // 7d local, 31d CDN
  return new Response(htmlData, response);
}
