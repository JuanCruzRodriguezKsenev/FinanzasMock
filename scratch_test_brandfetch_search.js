const apiKey = "qB1jtsQprGnlSLJUaYRfqS_DAMACY89NHuCuHHuQjGGBj6kCFrHmWuYQaBb1AjYxVJAmqcvPdL7yyJ-y16Nlag";

async function run() {
  try {
    const query = "bbva";
    const res = await fetch(`https://api.brandfetch.io/v2/search/${encodeURIComponent(query)}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    });
    console.log("Status:", res.status);
    const data = await res.json();
    console.log("Data:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error:", err);
  }
}
run();
