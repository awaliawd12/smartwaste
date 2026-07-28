import { useState, useRef } from 'react';
import './App.css';

function App() {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [resultUrl, setResultUrl] = useState(null);
  const [confidence, setConfidence] = useState(0.25);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  };

  const processFile = (file) => {
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResultUrl(null);
    } else {
      alert("Harap unggah file berformat gambar.");
    }
  };

  const handleDetect = async () => {
    if (!imageFile) {
      alert("Pilih gambar terlebih dahulu.");
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", imageFile);
    formData.append("conf_threshold", confidence);

    try {
      const response = await fetch("http://127.0.0.1:8000/detect/", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Deteksi gagal.");

      const imageBlob = await response.blob();
      setResultUrl(URL.createObjectURL(imageBlob));
    } catch (error) {
      console.error(error);
      alert("Koneksi ke server AI gagal. Pastikan FastAPI berjalan.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-wrapper">
      <div className="container">
        <header className="header">
          <h1>Smart Waste Detection</h1>
          <p>YOLOv8 Object Detection System</p>
        </header>

        <div className="main-content">
          {/* Panel Kontrol Minimalis */}
          <div className="control-section">
            <div 
              className={`drop-zone ${isDragging ? 'drag-active' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <svg className="upload-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
              <p>Klik atau seret gambar ke area ini</p>
              <input 
                type="file" 
                accept="image/*" 
                className="hidden-input" 
                ref={fileInputRef}
                onChange={handleImageChange} 
              />
            </div>

            <div className="settings-panel">
              <div className="input-group">
                <label>Confidence Threshold: <span>{confidence}</span></label>
                <input 
                  type="range" 
                  step="0.05" 
                  min="0.1" 
                  max="1" 
                  value={confidence} 
                  onChange={(e) => setConfidence(e.target.value)} 
                />
              </div>
              <button className="btn-detect" onClick={handleDetect} disabled={isLoading || !imageFile}>
                {isLoading ? "Memproses..." : "Analisis Gambar"}
              </button>
            </div>
          </div>

          {/* Area Gambar Bersih */}
          <div className="image-grid">
            <div className="image-card">
              <div className="card-header">Input Source</div>
              <div className="image-display">
                {previewUrl ? <img src={previewUrl} alt="Preview" /> : <span className="placeholder">Tidak ada gambar</span>}
              </div>
            </div>
            
            <div className="image-card">
              <div className="card-header">Detection Result</div>
              <div className="image-display">
                {isLoading ? (
                  <div className="loading-spinner"></div>
                ) : resultUrl ? (
                  <img src={resultUrl} alt="Hasil Deteksi" />
                ) : (
                  <span className="placeholder">Menunggu proses...</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;