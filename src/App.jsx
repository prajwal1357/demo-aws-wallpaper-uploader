import { useState } from "react";

function App() {
  const [file, setFile] = useState(null);

  const API_URL = "https://7y3yd4feld.execute-api.ap-south-1.amazonaws.com/upload-url";

  const handleUpload = async () => {
    if (!file) return alert("Select a file");

    try {
      const urlWithParams = `${API_URL}?contentType=${encodeURIComponent(file.type)}&fileName=${encodeURIComponent(file.name)}`;
      const res = await fetch(urlWithParams);
      const data = await res.json();

      const uploadUrl = data.uploadUrl;

      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!uploadRes.ok) {
        const errorText = await uploadRes.text();
        console.error("S3 Error Response:", errorText);
        throw new Error(`S3 upload failed with status ${uploadRes.status}`);
      }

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