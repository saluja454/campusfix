import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ImagePreview from "../../components/common/ImagePreview";
import { useAuth } from "../../context/AuthContext";
import { submitComplaint } from "../../services/complaintService";
import {
  COMPLAINT_CATEGORIES,
  LOCATION_TYPES,
  PRIORITIES,
} from "../../utils/constants";

export default function SubmitComplaint() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    category: "electrical",
    priority: "medium",
    description: "",
    location_type: "indoor",
    building_name: "",
    department: user?.department || "",
    floor_number: "",
    room_number: "",
    exact_location: "",
    landmark: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imageError, setImageError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validate() {
    const errors = {};
    if (form.title.trim().length < 3) {
      errors.title = "Complaint title must be at least 3 characters.";
    }
    if (form.description.trim().length < 10) {
      errors.description =
        "Please provide a detailed description (at least 10 characters).";
    }
    if (form.building_name.trim().length < 2) {
      errors.building_name = "Building or campus zone name is required.";
    }
    if (form.department.trim().length < 2) {
      errors.department = "Department or block name is required.";
    }
    if (!form.floor_number.trim()) {
      errors.floor_number = "Floor number or level is required.";
    }
    if (form.location_type === "indoor" && !form.room_number.trim()) {
      errors.room_number = "Room number is required for indoor complaints.";
    }
    if (form.exact_location.trim().length < 3) {
      errors.exact_location = "Exact problem location is required.";
    }
    if (imageError) {
      errors.image = imageError;
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const payload = new FormData();
    payload.append("title", form.title.trim());
    payload.append("category", form.category);
    payload.append("priority", form.priority);
    payload.append("description", form.description.trim());
    payload.append("location_type", form.location_type);
    payload.append("building_name", form.building_name.trim());
    payload.append("department", form.department.trim());
    payload.append("floor_number", form.floor_number.trim());
    if (form.room_number.trim()) {
      payload.append("room_number", form.room_number.trim());
    }
    payload.append("exact_location", form.exact_location.trim());
    if (form.landmark.trim()) {
      payload.append("landmark", form.landmark.trim());
    }
    if (imageFile) {
      payload.append("image", imageFile);
    }

    setSubmitting(true);
    try {
      const created = await submitComplaint(payload);
      navigate(`/student/complaints/${created.id}`, { replace: true });
    } catch (err) {
      setServerError(err.message || "Failed to submit complaint.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Submit a Campus Complaint</h1>
          <p>
            Every complaint enters <strong>Pending Verification</strong> and is
            reviewed by the Administrator / HOD before staff assignment.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Section A: Read-Only Authenticated Student Information */}
        <div className="readonly-identity-box">
          <h2 className="card-title">A. Student Information (Verified Profile)</h2>
          <p className="table-sub-text mb-16">
            Automatically loaded from your logged-in account and cannot be
            altered.
          </p>
          <div className="profile-summary-grid">
            <div>
              <div className="profile-item-label">Student Name</div>
              <div className="profile-item-value">{user?.full_name}</div>
            </div>
            <div>
              <div className="profile-item-label">Student Email</div>
              <div className="profile-item-value">{user?.email}</div>
            </div>
            <div>
              <div className="profile-item-label">Roll Number / ID</div>
              <div className="profile-item-value">
                {user?.roll_number || "—"}
              </div>
            </div>
          </div>
        </div>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        {/* Section B: Problem Location */}
        <div className="card mb-24">
          <h2 className="card-title mb-16">B. Problem Location</h2>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="comp-loc-type">
                Location Type <span className="required-star">*</span>
              </label>
              <select
                id="comp-loc-type"
                className="form-select"
                value={form.location_type}
                onChange={(e) => updateField("location_type", e.target.value)}
              >
                {LOCATION_TYPES.map((lt) => (
                  <option key={lt.value} value={lt.value}>
                    {lt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="comp-building">
                College Building / Area Name{" "}
                <span className="required-star">*</span>
              </label>
              <input
                id="comp-building"
                type="text"
                className={`form-input ${
                  fieldErrors.building_name ? "is-invalid" : ""
                }`}
                placeholder="e.g. Academic Block A"
                value={form.building_name}
                onChange={(e) => updateField("building_name", e.target.value)}
              />
              {fieldErrors.building_name && (
                <span className="field-error">{fieldErrors.building_name}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="comp-dept">
                Block or Department <span className="required-star">*</span>
              </label>
              <input
                id="comp-dept"
                type="text"
                className={`form-input ${
                  fieldErrors.department ? "is-invalid" : ""
                }`}
                placeholder="e.g. Computer Science"
                value={form.department}
                onChange={(e) => updateField("department", e.target.value)}
              />
              {fieldErrors.department && (
                <span className="field-error">{fieldErrors.department}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="comp-floor">
                Floor Number / Level <span className="required-star">*</span>
              </label>
              <input
                id="comp-floor"
                type="text"
                className={`form-input ${
                  fieldErrors.floor_number ? "is-invalid" : ""
                }`}
                placeholder="e.g. Second Floor / Ground"
                value={form.floor_number}
                onChange={(e) => updateField("floor_number", e.target.value)}
              />
              {fieldErrors.floor_number && (
                <span className="field-error">{fieldErrors.floor_number}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="comp-room">
                Room Number{" "}
                {form.location_type === "indoor" ? (
                  <span className="required-star">*</span>
                ) : (
                  <span className="text-muted">(Optional for outdoor/common)</span>
                )}
              </label>
              <input
                id="comp-room"
                type="text"
                className={`form-input ${
                  fieldErrors.room_number ? "is-invalid" : ""
                }`}
                placeholder="e.g. 204"
                value={form.room_number}
                onChange={(e) => updateField("room_number", e.target.value)}
              />
              {fieldErrors.room_number && (
                <span className="field-error">{fieldErrors.room_number}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="comp-landmark">
                Additional Landmark (Optional)
              </label>
              <input
                id="comp-landmark"
                type="text"
                className="form-input"
                placeholder="e.g. Opposite HOD Office"
                value={form.landmark}
                onChange={(e) => updateField("landmark", e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="comp-exact-loc">
              Exact Problem Location <span className="required-star">*</span>
            </label>
            <input
              id="comp-exact-loc"
              type="text"
              className={`form-input ${
                fieldErrors.exact_location ? "is-invalid" : ""
              }`}
              placeholder="e.g. Computer Laboratory near the entrance"
              value={form.exact_location}
              onChange={(e) => updateField("exact_location", e.target.value)}
            />
            {fieldErrors.exact_location && (
              <span className="field-error">{fieldErrors.exact_location}</span>
            )}
          </div>
        </div>

        {/* Section C: Problem Information */}
        <div className="card mb-24">
          <h2 className="card-title mb-16">C. Problem Information</h2>

          <div className="form-group">
            <label className="form-label" htmlFor="comp-title">
              Complaint Title <span className="required-star">*</span>
            </label>
            <input
              id="comp-title"
              type="text"
              className={`form-input ${fieldErrors.title ? "is-invalid" : ""}`}
              placeholder="e.g. Classroom projector not turning on"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
            />
            {fieldErrors.title && (
              <span className="field-error">{fieldErrors.title}</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="comp-category">
                Problem Category <span className="required-star">*</span>
              </label>
              <select
                id="comp-category"
                className="form-select"
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
              >
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="comp-priority">
                Priority Level <span className="required-star">*</span>
              </label>
              <select
                id="comp-priority"
                className="form-select"
                value={form.priority}
                onChange={(e) => updateField("priority", e.target.value)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="comp-description">
              Detailed Description <span className="required-star">*</span>
            </label>
            <textarea
              id="comp-description"
              rows="4"
              className={`form-textarea ${
                fieldErrors.description ? "is-invalid" : ""
              }`}
              placeholder="Describe the exact fault, symptoms, and impact..."
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
            />
            {fieldErrors.description && (
              <span className="field-error">{fieldErrors.description}</span>
            )}
          </div>
        </div>

        {/* Section D: Photographic Evidence */}
        <div className="card mb-24">
          <h2 className="card-title mb-16">
            D. Photographic Evidence (Recommended)
          </h2>
          <ImagePreview
            file={imageFile}
            onFileChange={setImageFile}
            error={imageError}
            onError={setImageError}
          />
        </div>

        <div className="flex-row">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? "Submitting Complaint..." : "Submit Complaint"}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate("/student/complaints")}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
