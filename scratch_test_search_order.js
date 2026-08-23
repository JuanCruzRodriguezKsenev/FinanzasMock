const { searchBrands } = require('./src/shared/services/brand.service');

async function test() {
  console.log("Testing searchBrands for 'banco nacion'...");
  try {
    const results = await searchBrands("banco nacion", "argentina", ".com.ar");
    console.log("\n--- RESULT LIST ORDER ---");
    results.forEach((r, idx) => {
      console.log(`${idx + 1}. [${r.isUnresolved ? 'UNRESOLVED' : 'RESOLVED'}] Name: "${r.name}" | Domain: "${r.domain}" | Logo: "${r.logoKey}"`);
    });
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
