import { useState } from "react";

function App() {
  const [file, setFile] = useState(null);

  const API_URL = "https://7y3yd4feld.execute-api.ap-south-1.amazonaws.com/upload-url";

  const handleUpload = async () => {
    if (!file) return alert("Select a file");

    try {
      // Step 1: Get pre-signed URL
      const res = await fetch(API_URL);
      const data = await res.json();

      const uploadUrl = data.uploadUrl;

      // Step 2: Upload to S3
      await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      alert("Upload successful!");
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>Wallpaper Upload</h1>

      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br /><br />

      <button onClick={handleUpload}>
        Upload
      </button>
    </div>
  );
}

export default App;