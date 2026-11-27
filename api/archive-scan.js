async function archiveScanResult(targetUrl, reportData) {
  try {
    await fetch("/.netlify/functions/archive-scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target_url: targetUrl,
        target_ip: reportData?.ip || reportData?.summary?.ip || "",
        score: reportData?.score || reportData?.summary?.score || "",
        grade: reportData?.grade || reportData?.summary?.grade || "",
        report: reportData,
      }),
    });
  } catch (err) {
    console.warn("Archiwizacja skanu nie powiodła się:", err);
  }
}