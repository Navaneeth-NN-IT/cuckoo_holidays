import React, { useRef, useState } from 'react';

export default function VehiclePhotoUpload({ vehicleId, onUpload }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef();

  const handleUpload = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const files = fileInputRef.current.files;
    if (!files.length) {
      setError('Please select at least one file.');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files[]', files[i]);
    }
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/vehicles/${vehicleId}/photos`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        setSuccess('Upload successful!');
        setError('');
        fileInputRef.current.value = '';
        if (onUpload) onUpload();
      } else {
        setError(data.error || 'Upload failed.');
      }
    } catch (err) {
      setError('Upload error: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleUpload} className="flex flex-col gap-2 mt-2">
      <input
        type="file"
        ref={fileInputRef}
        multiple
        accept="image/*"
        className="file:bg-cuckoo-red file:text-white file:rounded-lg file:px-4 file:py-2 file:border-0 file:mr-4 bg-zinc-800 text-gray-200 rounded-lg"
        disabled={uploading}
      />
      <button
        type="submit"
        className="bg-cuckoo-red hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium mt-1"
        disabled={uploading}
      >
        {uploading ? 'Uploading...' : 'Upload Photo(s)'}
      </button>
      {error && <div className="text-red-400 text-sm">{error}</div>}
      {success && <div className="text-green-400 text-sm">{success}</div>}
    </form>
  );
}
