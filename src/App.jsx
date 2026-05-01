import { useState, useEffect } from "react";

function App() {
  const [file, setFile] = useState(null);
  const [images, setImages] = useState([]);

  const API_BASE = "https://7y3yd4feld.execute-api.ap-south-1.amazonaws.com";

  const fetchImages = async () => {
    const res = await fetch(`${API_BASE}/images`);
    const data = await res.json();
    setImages(data);
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleUpload = async () => {
    if (!file) return alert("Select file");

    const urlWithParams = `${API_BASE}/upload-url?contentType=${encodeURIComponent(file.type)}&fileName=${encodeURIComponent(file.name)}`;
    const res = await fetch(urlWithParams);
    const data = await res.json();

    await fetch(data.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });

    alert("Uploaded!");
    fetchImages(); // refresh gallery
  };

  return (
    <div style={{ padding: 30 }}>
      <h1>Wallpaper App</h1>

      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <button onClick={handleUpload}>Upload</button>

      <h2>Gallery</h2>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {images.map((img, i) => (
          <img
            key={i}
            src={img.url}
            alt=""
            width="200"
          />
        ))}
      </div>
    </div>
  );
}

export default App;