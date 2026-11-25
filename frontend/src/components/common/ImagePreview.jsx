import { useEffect, useState } from "react";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_EXTS = [".jpg", ".jpeg", ".png", ".webp"];

export default function ImagePreview({ file, onFileChange, error, onError }) {
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  function handleSelect(event) {
    const selected = event.target.files?.[0];
    if (!selected) {
      return;
    }

    const lowerName = selected.name.toLowerCase();
    const hasValidExt = ALLOWED_EXTS.some((ext) => lowerName.endsWith(ext));
    const hasValidType =
      !selected.type || ALLOWED_TYPES.includes(selected.type.toLowerCase());

    if (!hasValidExt || !hasValidType) {
      onError?.("Only JPG, JPEG, PNG, and WEBP images are allowed.");
      event.target.value = "";
      onFileChange(null);
      return;
    }

    if (selected.size > MAX_BYTES) {
      onError?.("Image size must not exceed 5 MB.");
      event.target.value = "";
      onFileChange(null);
      return;
    }

    onError?.("");
    onFileChange(selected);
  }

  function handleClear() {
    onError?.("");
    onFileChange(null);
  }

  return (
    <div className="image-upload-box">
      <input
        id="complaint-image-input"
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleSelect}
      />
      <p className="table-sub-text mt-16">
        Allowed formats: JPG, JPEG, PNG, WEBP. Maximum file size: 5 MB.
      </p>

      {error && <div className="field-error mt-16">{error}</div>}

      {previewUrl && file && (
        <div className="image-preview-wrap">
          <img src={previewUrl} alt="Selected complaint evidence preview" />
          <div className="flex-row">
            <span className="table-sub-text">
              {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleClear}
            >
              Remove Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
