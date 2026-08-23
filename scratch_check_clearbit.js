async function check() {
  try {
    const res = await fetch('https://logo.clearbit.com/bna.com.ar');
    console.log("Status:", res.status);
    console.log("Content-Type:", res.headers.get('content-type'));
  } catch (err) {
    console.error("Error:", err);
  }
}
check();
