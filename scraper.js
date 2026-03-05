const axios = require("axios");
const cheerio = require("cheerio");
const { scrapeCategories } = require("./collection-page");

async function getProductInfo() {
    const url = "https://pk.lamaretail.com/";

    const { data } = await axios.get(url);

    const $ = cheerio.load(data);
    const storeTitle = $("head > title").text().replace(/\s+/g, " ").trim();

    console.log(storeTitle);

    const links = [];

    $(".site-nav a").each((i, el) => {

        const name = $(el).text().trim();
        const link = $(el).attr("href");

        if (link && link.includes("/collections")) {
            links.push({
                name,
                url: link.startsWith("https") ? link : "https://pk.lamaretail.com" + link
            });
        }

    });

    return links;
}

getProductInfo().then(links => {
    console.log(links);
    scrapeCategories(links);
});