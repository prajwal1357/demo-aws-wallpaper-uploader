import { useState, useEffect } from "react";
import { Toaster, toast } from "sonner";

function App() {
  const [file, setFile] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloadingKey, setDownloadingKey] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [watermark, setWatermark] = useState("© App by banglorian");

  const API_BASE = "https://7y3yd4feld.execute-api.ap-south-1.amazonaws.com/dev";

  // Fetch images from backend
  const fetchImages = async () => {
    try {
      const res = await fetch(`${API_BASE}/images`);
      const data = await res.json();
      setImages(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  // Upload image
  const handleUpload = async () => {
    if (!file) return toast.error("Please select a file first!");

    try {
      setLoading(true);
      
      // We show a loading toast
      const toastId = toast.loading("Uploading wallpaper...");

      // 1. Get presigned URL with file details!
      const urlWithParams = `${API_BASE}/upload-url?contentType=${encodeURIComponent(file.type)}&fileName=${encodeURIComponent(file.name)}`;
      const res = await fetch(urlWithParams);
      const data = await res.json();

      // 2. Upload to S3
      await fetch(data.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      setFile(null);
      fetchImages();
      toast.success("Wallpaper uploaded successfully!", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Upload failed. Please try again.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  // Download with watermark
  const handleDownload = async (key) => {
    try {
      setDownloadingKey(key);

      const res = await fetch(`${API_BASE}/download?key=${key}&watermark=${encodeURIComponent(watermark)}`);
      if (!res.ok) throw new Error("Failed to download");

      // The backend returns an image directly now, not JSON!
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      // Force browser to download the image file
      const a = document.createElement("a");
      a.href = url;
      a.download = `watermarked-${key.split('/').pop()}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success("Download started!");

    } catch (err) {
      console.error(err);
      toast.error("Failed to download image.");
    } finally {
      setDownloadingKey(null);
    }
  };

  // Drag and Drop Handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
      toast.info(`Selected: ${e.dataTransfer.files[0].name}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-cyan-500/30">
      <Toaster 
        theme="dark" 
        position="bottom-right" 
        toastOptions={{ 
          className: 'bg-slate-900 border border-cyan-500/30 text-slate-200 shadow-xl shadow-cyan-500/10' 
        }} 
      />
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h1 className="text-xl font-bold tracking-tight text-white">Lumina<span className="text-cyan-400">Wall</span></h1>
          </div>
        </div>
      </header>

      {/* Hero & Upload Section */}
      <section className="relative overflow-hidden pt-20 pb-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-slate-950 -z-10"></div>
        
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-6">
            Elevate Your Screen
          </h2>
          <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto leading-relaxed">
            Upload your stunning wallpapers. We automatically watermark them to protect your work, delivering high-quality downloads instantly.
          </p>

          <div className="bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-2xl p-8 max-w-md mx-auto shadow-2xl transition-all duration-300 hover:border-cyan-500/30 hover:shadow-cyan-500/10 hover:shadow-2xl">
            <label 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`group relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 ${isDragging ? "bg-slate-800/80 border-cyan-400 scale-[1.02]" : "border-slate-700 hover:bg-slate-800/50 hover:border-cyan-400"}`}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6 pointer-events-none">
                <svg className={`w-10 h-10 mb-3 transition-colors ${isDragging ? "text-cyan-400" : "text-slate-400 group-hover:text-cyan-400"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="mb-2 text-sm text-slate-300">
                  <span className="font-semibold text-cyan-400">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-slate-500">PNG, JPG or JPEG</p>
              </div>
              <input type="file" className="hidden" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
            </label>

            {file && (
              <div className="mt-4 flex items-center justify-between bg-slate-800/80 px-4 py-3 rounded-lg border border-white/5">
                <span className="text-sm truncate max-w-[200px] text-slate-300">{file.name}</span>
                <button
                  onClick={() => setFile(null)}
                  className="text-slate-500 hover:text-red-400 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!file || loading}
              className="mt-6 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium py-3 px-4 rounded-xl shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Uploading...
                </>
              ) : (
                "Upload Wallpaper"
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-4">
            <h3 className="text-2xl font-bold text-white">Recent Uploads</h3>
            <span className="bg-slate-800 text-cyan-400 text-xs font-semibold px-3 py-1 rounded-full">{images.length} Wallpapers</span>
          </div>

          <div className="flex flex-col md:items-end gap-1.5">
            <span className="text-xs text-slate-400 ml-2 md:ml-0 flex items-center gap-1.5">
              <svg className="w-4 h-4 text-cyan-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Type here to change the watermark live!
            </span>
            <div className="flex items-center gap-3 bg-slate-900/80 p-2.5 rounded-xl border-2 border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)] focus-within:border-cyan-400 focus-within:shadow-[0_0_25px_rgba(6,182,212,0.3)] transition-all duration-300">
              <svg className="w-5 h-5 text-cyan-400 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              <input 
                type="text" 
                value={watermark}
                onChange={(e) => setWatermark(e.target.value)}
                placeholder="Enter custom watermark..."
                className="bg-transparent border-none text-white focus:outline-none focus:ring-0 w-64 placeholder:text-slate-500 text-sm font-medium"
              />
            </div>
          </div>
        </div>

        {images.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/30 rounded-2xl border border-white/5 border-dashed">
            <svg className="w-16 h-16 mx-auto text-slate-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-slate-500">No wallpapers yet. Be the first to upload!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {images.map((img, i) => (
              <div key={i} className="group relative bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-white/5 transition-all duration-300 hover:shadow-cyan-500/10 hover:border-cyan-500/30 hover:-translate-y-1">
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-800">
                  <img 
                    src={`${API_BASE}/download?key=${encodeURIComponent(img.key)}&watermark=${encodeURIComponent(watermark)}`} 
                    alt="Wallpaper" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                  <button
                    onClick={() => handleDownload(img.key)}
                    disabled={downloadingKey === img.key}
                    className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold py-2.5 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {downloadingKey === img.key ? (
                      <svg className="animate-spin h-4 w-4 text-slate-950" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Get Watermarked
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-slate-950 py-10 mt-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} LuminaWall. All rights reserved.</p>
          <p>Made with ❤️ using AWS by <span className="font-bold text-cyan-400">Banglorian</span></p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-cyan-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;