const axios = require("axios");
const cheerio = require("cheerio");

const BASE_URL = "https://pk.lamaretail.com";
const AXIOS_CONFIG = {
    headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }
};

const sleep = ms => new Promise(res => setTimeout(res, ms));

async function scrapeProductImages(productUrl) {

    const { data } = await axios.get(productUrl, AXIOS_CONFIG);

    const $ = cheerio.load(data);

    const images = [];

    $(".product-main-slide img").each((i, el) => {

        const src = $(el).attr("src");

        if (src) {
            images.push("https:" + src);
        }

    });

    return [...new Set(images)];
}

async function scrapeCategory(url) {

    const { data } = await axios.get(url, AXIOS_CONFIG);

    const $ = cheerio.load(data);

    const products = [];

    const productElements = $(".grid.grid--uniform .grid-product").toArray();
    for (const el of productElements) {

        const productId = $(el).attr("data-product-id");

        const handle = $(el).attr("data-product-handle");

        const name = $(el)
            .find(".grid-product__title")
            .last()
            .text()
            .trim();

        const price = $(el)
            .find(".money")
            .first()
            .text()
            .trim();

        const productUrl = `${BASE_URL}/products/${handle}`;

        let images = [];
        try {
            images = await scrapeProductImages(productUrl);
            await sleep(1500); // 1s second delay to prevent rate limiting
        } catch (err) {
            console.error(`Failed to scrape images for ${productUrl}: ${err.message}`);
        }

        const variantsRaw = $(el).attr("data-variants");

        let variants = [];


        if (variantsRaw) {
            try {

                const parsed = JSON.parse(variantsRaw);

                variants = parsed.map(v => ({
                    id: v.id,
                    title: v.title,
                    price: v.price,
                    available: v.available,
                    sku: v.sku
                }));

            } catch (err) {
                variants = [];
            }
        }

        products.push({
            productId,
            name,
            price,
            images,
            productUrl,
            variants
        });

    }

    console.log(JSON.stringify(products, null, 2));
}

async function scrapeCategories(links) {
    for (const link of links) {
        await scrapeCategory(link.url);
    }
}

module.exports = {
    scrapeProductImages,
    scrapeCategory,
    scrapeCategories
};