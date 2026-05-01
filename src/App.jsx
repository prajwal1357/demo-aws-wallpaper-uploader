import { useState, useEffect } from "react";

function App() {
  const [file, setFile] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const API_BASE = "https://7y3yd4feld.execute-api.ap-south-1.amazonaws.com/dev";

  // Fetch images from backend
  const fetchImages = async () => {
    try {
      const res = await fetch(`${API_BASE}/images`);
      const data = await res.json();
      setImages(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  // Upload image
  const handleUpload = async () => {
    if (!file) return alert("Select a file");

    try {
      setLoading(true);

      // 1. Get presigned URL
      const res = await fetch(`${API_BASE}/upload-url`);
      const data = await res.json();

      // 2. Upload to S3
      await fetch(data.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      alert("Upload successful!");
      setFile(null);
      fetchImages();

    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  // Download with watermark
  const handleDownload = async (key) => {
    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/download?key=${key}`);
      const data = await res.json();

      // Open processed image
      window.open(data.url, "_blank");

    } catch (err) {
      console.error(err);
      alert("Download failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Wallpaper App</h1>

      {/* Upload Section */}
      <div style={styles.uploadBox}>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button onClick={handleUpload} style={styles.button}>
          {loading ? "Uploading..." : "Upload"}
        </button>
      </div>

      {/* Gallery */}
      <h2>Gallery</h2>

      <div style={styles.grid}>
        {images.map((img, i) => (
          <div key={i} style={styles.card}>
            <img src={img.url} alt="" style={styles.image} />

            <button
              style={styles.downloadBtn}
              onClick={() => handleDownload(img.key)}
            >
              Download (Watermarked)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;

// 🎨 Simple styling
const styles = {
  container: {
    padding: 30,
    fontFamily: "Arial",
  },
  title: {
    marginBottom: 20,
  },
  uploadBox: {
    marginBottom: 20,
  },
  button: {
    marginLeft: 10,
    padding: "6px 12px",
    cursor: "pointer",
  },
  grid: {
    display: "flex",
    flexWrap: "wrap",
    gap: 15,
  },
  card: {
    border: "1px solid #ddd",
    padding: 10,
    borderRadius: 8,
  },
  image: {
    width: 200,
    height: 150,
    objectFit: "cover",
    display: "block",
  },
  downloadBtn: {
    marginTop: 10,
    padding: "5px 10px",
    cursor: "pointer",
  },
};