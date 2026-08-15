import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { useDropzone } from 'react-dropzone';
import { Download, Upload, Trash2, Smartphone, File, Loader2, Check, X, Server, Plus, HardDrive, Share2, FileText, Film, Music, Archive, Image as ImageIcon } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const getFileIcon = (filename) => {
  const ext = filename.split('.').pop().toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) return <ImageIcon className="w-5 h-5 text-zinc-400" />;
  if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) return <Film className="w-5 h-5 text-zinc-400" />;
  if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) return <Music className="w-5 h-5 text-zinc-400" />;
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return <Archive className="w-5 h-5 text-zinc-400" />;
  if (['pdf', 'doc', 'docx', 'txt', 'md'].includes(ext)) return <FileText className="w-5 h-5 text-zinc-400" />;
  return <File className="w-5 h-5 text-zinc-400" />;
};

function App() {
  const [files, setFiles] = useState([]);
  const [serverInfo, setServerInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Upload states
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [uploadResult, setUploadResult] = useState({ show: false, successCount: 0, failCount: 0 });

  const fetchFiles = async () => {
    try {
      const res = await axios.get(`${API_URL}/files`);
      // Sort files by newest first
      const sortedFiles = res.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setFiles(sortedFiles);
    } catch (error) {
      console.error('Failed to fetch files:', error);
    }
  };

  const fetchInfo = async () => {
    try {
      const res = await axios.get(`${API_URL}/info`);
      setServerInfo(res.data);
    } catch (error) {
      console.error('Failed to fetch server info:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfo();
    fetchFiles();
    const interval = setInterval(fetchFiles, 5000);
    return () => clearInterval(interval);
  }, []);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    
    setUploading(true);
    setUploadProgress(0);
    setUploadResult({ show: false, successCount: 0, failCount: 0 });
    
    const formData = new FormData();
    acceptedFiles.forEach(file => {
      formData.append('files', file);
    });

    try {
      await axios.post(`${API_URL}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        }
      });
      fetchFiles();
      setUploadResult({ show: true, successCount: acceptedFiles.length, failCount: 0 });
    } catch (error) {
      console.error('Upload failed:', error);
      setUploadResult({ show: true, successCount: 0, failCount: acceptedFiles.length });
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(null), 1000);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const handleDelete = async (filename) => {
    if (!window.confirm(`Delete ${filename}?`)) return;
    try {
      await axios.delete(`${API_URL}/files/${filename}`);
      fetchFiles();
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const handleDownload = async (file) => {
    if (window.showSaveFilePicker) {
      try {
        const response = await fetch(`${API_URL}/download/${file.name}`);
        const blob = await response.blob();
        
        const fileHandle = await window.showSaveFilePicker({
          suggestedName: file.name,
        });
        
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
        return;
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Advanced download failed, falling back to standard', err);
          window.location.href = `${API_URL}/download/${file.name}`;
        }
      }
    } else {
      window.location.href = `${API_URL}/download/${file.name}`;
    }
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const closeDialog = () => setUploadResult({ ...uploadResult, show: false });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
      </div>
    );
  }

  const networkUrl = serverInfo ? `http://${serverInfo.ip}:${serverInfo.port}` : '';
  const totalSize = files.reduce((acc, file) => acc + file.size, 0);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-zinc-800">
      
      {/* Linear-style minimalist toast/dialog */}
      {uploadResult.show && (
        <div className="fixed bottom-6 right-6 z-50 flex animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-[#111111] border border-zinc-800 shadow-2xl rounded-xl p-4 flex items-center gap-4 w-80">
            {uploadResult.successCount > 0 ? (
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0">
                <Check className="w-4 h-4 text-zinc-100" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-red-950 flex items-center justify-center flex-shrink-0">
                <X className="w-4 h-4 text-red-500" />
              </div>
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-zinc-100">Transfer Complete</p>
              <p className="text-xs text-zinc-500 mt-0.5">
                {uploadResult.successCount} uploaded, {uploadResult.failCount} failed.
              </p>
            </div>
            <button 
              onClick={closeDialog}
              className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Layout: Split Screen */}
      <div className="flex flex-col lg:flex-row min-h-screen">
        
        {/* Left Panel (Sidebar / Connection / Upload) */}
        <div className="w-full lg:w80 xl:w-96 lg:border-r border-zinc-800 bg-[#0a0a0a] flex flex-col shrink-0">
          
          {/* Header */}
          <div className="p-6 md:p-8 border-b border-zinc-800/50">
            <div className="flex items-center gap-3 mb-1">
              <Share2 className="w-5 h-5 text-zinc-100" />
              <h1 className="text-base font-semibold tracking-tight text-zinc-100">AirDrop Local</h1>
            </div>
            <p className="text-sm text-zinc-500">Secure network file transfer</p>
          </div>

          {/* Connection Info */}
          {serverInfo && (
            <div className="p-6 md:p-8 border-b border-zinc-800/50">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-4">Connection</p>
              
              <div className="flex flex-col items-center">
                <div className="bg-white p-3 rounded-xl mb-6 shadow-sm">
                  <QRCodeSVG value={networkUrl} size={140} level="M" />
                </div>
                
                <div className="w-full bg-[#111111] border border-zinc-800 rounded-lg p-3 flex items-center justify-between group cursor-pointer hover:bg-zinc-900 transition-colors"
                     onClick={() => navigator.clipboard.writeText(networkUrl)}
                     title="Click to copy">
                  <div className="flex items-center gap-3">
                    <Server className="w-4 h-4 text-zinc-500" />
                    <div>
                      <p className="text-xs text-zinc-500 mb-0.5">Network Address</p>
                      <p className="text-sm font-mono text-zinc-300 group-hover:text-zinc-100 transition-colors">{networkUrl}</p>
                    </div>
                  </div>
                  <Smartphone className="w-4 h-4 text-zinc-600" />
                </div>
              </div>
            </div>
          )}

          {/* Uploader Zone */}
          <div className="flex-1 p-6 md:p-8 flex flex-col justify-center min-h-[300px]">
            <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-4">Upload</p>
            <div 
              {...getRootProps()} 
              className={`flex-1 flex flex-col items-center justify-center p-6 border border-dashed rounded-xl transition-all cursor-pointer active:scale-[0.99]
                ${isDragActive ? 'border-zinc-500 bg-zinc-900/50' : 'border-zinc-800 hover:border-zinc-600 hover:bg-[#111111]'}`}
            >
              <input {...getInputProps()} />
              
              {uploading ? (
                <div className="flex flex-col items-center w-full text-zinc-300">
                  <Loader2 className="w-8 h-8 animate-spin mb-4 text-zinc-500" />
                  <p className="text-sm font-medium mb-3">Uploading...</p>
                  
                  {/* Thin Line Progress Bar */}
                  {uploadProgress !== null && (
                    <div className="w-full max-w-[160px] bg-zinc-800 h-1 rounded-full overflow-hidden">
                      <div 
                        className="bg-zinc-100 h-full transition-all duration-200 ease-out"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  )}
                  {uploadProgress !== null && (
                    <span className="text-xs text-zinc-500 mt-2 font-mono">{uploadProgress}%</span>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4">
                    <Plus className="w-5 h-5 text-zinc-400" />
                  </div>
                  <p className="text-sm font-medium text-zinc-300 mb-1">
                    {isDragActive ? 'Drop files here' : 'Select or drop files'}
                  </p>
                  <p className="text-xs text-zinc-600 max-w-[180px]">
                    Files will be available immediately to anyone on the network.
                  </p>
                </div>
              )}
            </div>
          </div>
          
        </div>

        {/* Right Panel (File Vault) */}
        <div className="flex-1 bg-[#0a0a0a] flex flex-col min-h-[500px]">
          
          <div className="px-8 py-6 border-b border-zinc-800/50 flex items-center justify-between sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-sm z-10">
            <div>
              <h2 className="text-lg font-medium text-zinc-100 flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-zinc-500" />
                Network Drive
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                {files.length} {files.length === 1 ? 'file' : 'files'} &middot; {formatSize(totalSize)} total
              </p>
            </div>
          </div>
          
          <div className="p-8 flex-1 overflow-y-auto">
            {files.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-zinc-500">
                <HardDrive className="w-12 h-12 text-zinc-800 mb-4" />
                <p className="text-sm font-medium text-zinc-400">Drive is empty</p>
                <p className="text-xs text-zinc-600 mt-1">Upload files to share them across the network.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 px-4 py-2 text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">
                  <div className="col-span-7 md:col-span-6">Name</div>
                  <div className="hidden md:block col-span-3">Date Added</div>
                  <div className="col-span-3 md:col-span-2 text-right">Size</div>
                  <div className="col-span-2 md:col-span-1"></div>
                </div>
                
                {/* File List */}
                {files.map((file) => (
                  <div 
                    key={file.name} 
                    className="grid grid-cols-12 gap-4 items-center px-4 py-3 rounded-lg hover:bg-[#111111] border border-transparent hover:border-zinc-800/50 transition-colors group cursor-default"
                  >
                    <div className="col-span-7 md:col-span-6 flex items-center gap-3 overflow-hidden">
                      {getFileIcon(file.name)}
                      <p className="text-sm font-medium text-zinc-200 truncate" title={file.name}>{file.name}</p>
                    </div>
                    
                    <div className="hidden md:block col-span-3 text-xs text-zinc-500">
                      {formatDistanceToNow(new Date(file.createdAt), { addSuffix: true })}
                    </div>
                    
                    <div className="col-span-3 md:col-span-2 text-xs text-zinc-500 text-right font-mono">
                      {formatSize(file.size)}
                    </div>
                    
                    <div className="col-span-2 md:col-span-1 flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleDownload(file)}
                        className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-md transition-colors active:scale-95"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(file.name)}
                        className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-950/30 rounded-md transition-colors active:scale-95"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
