const express = require("express");
const app = express();

const SOURCE_API = "https://jerrycoder.oggyapi.workers.dev/down/alldown";

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  next();
});

app.get("/", (req, res) => {
  res.json({
    status: "online",
    creator: "Codex-Bunny",
    telegram: "t.me/th3bunny",
    name: "All Social Media Downloader API",
    supported: ["Instagram", "Facebook", "YouTube", "TikTok", "Twitter", "and more..."],
    usage: "/download?url=VIDEO_URL",
    examples: [
      "/download?url=https://www.instagram.com/reel/ABC123",
      "/download?url=https://www.tiktok.com/@user/video/123",
      "/download?url=https://www.facebook.com/reel/123",
      "/download?url=https://youtube.com/shorts/ABC123",
    ],
  });
});

app.get("/download", async (req, res) => {
  const { url, link } = req.query;
  const mediaUrl = url || link;

  if (!mediaUrl) {
    return res.status(400).json({
      status: "error",
      creator: "Codex-Bunny",
      telegram: "t.me/th3bunny",
      message: "url parameter required",
      example: "/download?url=https://instagram.com/reel/ABC123",
    });
  }

  try {
    const apiRes = await fetch(`${SOURCE_API}?url=${encodeURIComponent(mediaUrl)}`);
    const data = await apiRes.json();

    if (data.status !== "success") throw new Error("Failed");

    const videos = (data.medias || [])
      .filter(m => m.type === "video")
      .map(m => ({
        url: m.url,
        quality: m.quality || m.resolution || "N/A",
        extension: m.extension,
      }));

    const audios = (data.medias || [])
      .filter(m => m.type === "audio")
      .map(m => ({
        url: m.url,
        quality: m.quality || "N/A",
        extension: m.extension,
      }));

    return res.json({
      status: "success",
      creator: "Codex-Bunny",
      telegram: "t.me/th3bunny",
      title: data.title?.split("\n")[0] || "Media",
      thumbnail: data.thumbnail,
      duration: data.duration,
      videos: videos,
      audios: audios,
    });

  } catch (err) {
    return res.status(500).json({
      status: "error",
      creator: "Codex-Bunny",
      telegram: "t.me/th3bunny",
      message: "Could not fetch media",
    });
  }
});

// /dl shortcut
app.get("/dl", (req, res) => {
  req.url = "/download" + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?") - 1) : "");
  app.handle(req, res);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
