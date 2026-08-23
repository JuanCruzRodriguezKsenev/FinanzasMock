async function test() {
  const urls = [
    "https://cdn.brandfetch.io/idQW_ZOF8l/theme/dark/logo.svg",
    "https://cdn.brandfetch.io/idQW_ZOF8l/theme/dark/symbol.svg",
    "https://cdn.brandfetch.io/idQW_ZOF8l/theme/light/logo.svg",
    "https://cdn.brandfetch.io/idQW_ZOF8l/theme/light/symbol.svg"
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      console.log(url, "->", res.status, res.headers.get("content-type"));
    } catch (e) {
      console.log(url, "-> Error", e.message);
    }
  }
}
test();
