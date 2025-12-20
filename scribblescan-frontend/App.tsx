import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CharTypeSelector from './components/CharTypeSelector';
import UploadCard from './components/UploadCard';
import ResultCard from './components/ResultCard';
import ScanBot from './components/ScanBot';

const App: React.FC = () => {
  // 1. Quản lý trạng thái (State)
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [charType, setCharType] = useState<string>('letter'); // Mặc định là chữ cái
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultText, setResultText] = useState<string>('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 2. Xử lý khi chọn ảnh
  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    // Tạo link preview ảnh
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
    // Reset kết quả cũ
    setResultText('');
    setError(null);
  };

  // 3. Hàm gọi API Backend (Quan trọng)
  const handleProcess = async () => {
    if (!file) return;

    setIsProcessing(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', charType); // Gửi loại model ('digit', 'letter', 'special')

    try {
      // Gọi xuống Backend đang chạy ở port 8000
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setResultText(data.text);
        setConfidence(data.confidence);
      } else {
        setError(data.error || "Không nhận diện được ký tự nào.");
        setResultText('');
      }
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối đến Server AI. Hãy chắc chắn Backend đang chạy.");
    } finally {
      setIsProcessing(false);
    }
  };

  // 4. Hàm xử lý khi người dùng sửa kết quả (Huấn luyện lại - Future Feature)
  const handleCorrection = async (correctedVal: string) => {
    console.log(`User corrected to: ${correctedVal} for model ${charType}`);
    
    try {
      // Gọi API /correct của Backend
      const response = await fetch('http://localhost:8000/correct', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          correct_label: correctedVal,
          type: charType
        }),
      });
      
      const data = await response.json();
      if (data.success) {
        console.log("AI đã học xong:", data.message);
      } else {
        console.error("Lỗi khi dạy AI:", data.error);
      }
    } catch (err) {
      console.error("Lỗi kết nối:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col min-h-screen">
        
        {/* Header */}
        <Header />

        <main className="flex-grow py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Cột Trái: Upload & Cấu hình */}
            <div className="lg:col-span-5 space-y-6">
              <ScanBot />
              
              {/* Chọn Model AI */}
              <CharTypeSelector 
                value={charType} 
                onChange={setCharType} 
              />

              {/* Upload Ảnh */}
              <UploadCard 
                onFileSelect={handleFileSelect}
                preview={preview}
                isProcessing={isProcessing}
                onProcess={handleProcess}
              />
            </div>

            {/* Cột Phải: Kết quả */}
            <div className="lg:col-span-7">
              <ResultCard 
                text={resultText}
                confidence={confidence}
                error={error}
                onCorrection={handleCorrection}
              />
            </div>
          </div>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default App;