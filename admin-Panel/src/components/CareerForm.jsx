
import React, { useState, useEffect, useRef } from 'react';
import {
  BriefcaseBusiness,
  Building2,
  FileText,
  Send,
  Save,
  Info,
  RotateCcw,
  Loader2,
  CheckCircle,
  AlertCircle,
  ImagePlus,
  X,
  Upload,
  Image as ImageIcon
} from 'lucide-react';

const initialData = {
  title: '',
  department: '',
  description: ''
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const CareerForm = ({ onSave }) => {
  const [formData, setFormData] = useState(initialData);
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState('');
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);

  const [message, setMessage] = useState({
    type: '',
    text: ''
  });

  // LOAD SAVED DRAFT
  useEffect(() => {
    const savedDraft = localStorage.getItem('career_draft');

    if (savedDraft) {
      try {
        setFormData({
          ...initialData,
          ...JSON.parse(savedDraft)
        });
      } catch (error) {
        console.error('Draft loading error:', error);
      }
    }
  }, []);

  // CLEANUP IMAGE PREVIEW
  useEffect(() => {
    return () => {
      if (posterPreview) {
        URL.revokeObjectURL(posterPreview);
      }
    };
  }, [posterPreview]);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    setMessage({ type: '', text: '' });
  };

  // HANDLE POSTER UPLOAD
  const handlePosterChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage({
        type: 'error',
        text: 'Please upload JPG, PNG or WEBP images only.'
      });

      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setMessage({
        type: 'error',
        text: 'Poster image must not exceed 5MB.'
      });

      e.target.value = '';
      return;
    }

    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));

    setMessage({ type: '', text: '' });
  };

  // REMOVE POSTER
  const handleRemovePoster = () => {
    setPosterFile(null);
    setPosterPreview('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // RESET FORM
  const handleReset = () => {
    if (loading) return;

    const confirmReset = window.confirm(
      'Are you sure you want to reset this form?'
    );

    if (confirmReset) {
      setFormData(initialData);
      handleRemovePoster();
      localStorage.removeItem('career_draft');

      setMessage({ type: '', text: '' });
    }
  };

  // SAVE DRAFT
  const handleSaveDraft = () => {
    try {
      // Browser localStorage stores text data only.
      // The selected image is not saved in this draft.
      localStorage.setItem(
        'career_draft',
        JSON.stringify(formData)
      );

      setMessage({
        type: 'success',
        text: 'Draft saved successfully! Please select the poster again when publishing.'
      });

    } catch (error) {
      console.error('Save Draft Error:', error);

      setMessage({
        type: 'error',
        text: 'Unable to save draft.'
      });
    }
  };

  // PUBLISH CAREER
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const title = formData.title.trim();
    const department = formData.department;
    const description = formData.description.trim();

    if (!title || !department || !description) {
      setMessage({
        type: 'error',
        text: 'Please complete all required fields.'
      });
      return;
    }

    if (!posterFile) {
      setMessage({
        type: 'error',
        text: 'Please upload a recruitment poster.'
      });
      return;
    }

    if (typeof onSave !== 'function') {
      setMessage({
        type: 'error',
        text: 'Save function is not connected.'
      });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const data = new FormData();

      data.append('title', title);
      data.append('department', department);
      data.append('description', description);
      data.append('poster_image', posterFile);

      await onSave(data);

      setFormData(initialData);
      handleRemovePoster();

      localStorage.removeItem('career_draft');

      setMessage({
        type: 'success',
        text: 'Career published successfully!'
      });

    } catch (error) {
      console.error('Publish Career Error:', error);

      setMessage({
        type: 'error',
        text: error.message || 'Failed to publish career.'
      });

    } finally {
      setLoading(false);
    }
  };

  // STYLING
  const inputClass = `
    w-full h-12 px-4
    bg-gray-50 border border-gray-200
    rounded-xl text-sm text-gray-700
    placeholder:text-gray-400
    outline-none transition-all duration-200
    focus:bg-white focus:border-[#005191]
    focus:ring-4 focus:ring-blue-100
    disabled:opacity-60 disabled:cursor-not-allowed
  `;

  const labelClass = `
    flex items-center gap-2
    text-sm font-semibold text-gray-700 mb-2
  `;

  return (
    <div className="w-full min-w-0">

      <div className="
        w-full bg-white rounded-2xl
        border border-gray-200
        shadow-sm overflow-hidden
      ">

        {/* HEADER */}
        <div className="
          bg-gradient-to-r from-[#005191] to-[#0879BD]
          px-6 md:px-8 py-6
        ">
          <div className="flex items-center gap-4">
            <div className="
              w-14 h-14 rounded-xl
              bg-white/15 flex items-center
              justify-center shrink-0
            ">
              <BriefcaseBusiness
                size={28}
                className="text-white"
              />
            </div>

            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white">
                Add New Career
              </h2>

              <p className="text-blue-100 text-sm mt-1">
                Create and publish a new job opportunity
              </p>
            </div>
          </div>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="p-6 md:p-8"
        >

          {/* JOB INFORMATION */}
          <div className="mb-7">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1 h-5 bg-[#005191] rounded-full" />

              <h3 className="text-base font-bold text-gray-800">
                Job Information
              </h3>
            </div>

            <p className="text-sm text-gray-500 ml-3">
              Please provide the basic information about this position.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* JOB TITLE */}
            <div>
              <label className={labelClass}>
                <BriefcaseBusiness size={17} className="text-[#005191]" />
                Job Title
                <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. IT Support Officer"
                className={inputClass}
                disabled={loading}
                maxLength={150}
                required
              />

              <p className="text-xs text-gray-400 mt-2">
                Enter the official position name.
              </p>
            </div>

            {/* DEPARTMENT */}
            <div>
              <label className={labelClass}>
                <Building2 size={17} className="text-[#005191]" />
                Department
                <span className="text-red-500">*</span>
              </label>

              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={`${inputClass} cursor-pointer`}
                disabled={loading}
                required
              >
                <option value="">Select Department</option>
                <option value="IT">Information Technology</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance & Accounting</option>
                <option value="HR">Human Resources</option>
                <option value="Sales">Sales</option>
                <option value="Administration">Administration</option>
                <option value="Other">Other</option>
              </select>

              <p className="text-xs text-gray-400 mt-2">
                Choose the department for this position.
              </p>
            </div>

          </div>

          <div className="border-t border-gray-100 my-8" />

          {/* JOB DESCRIPTION */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1 h-5 bg-[#005191] rounded-full" />

              <h3 className="text-base font-bold text-gray-800">
                Job Description
              </h3>
            </div>

            <p className="text-sm text-gray-500 ml-3">
              Describe the responsibilities and details of this job opportunity.
            </p>
          </div>

          <div>
            <label className={labelClass}>
              <FileText size={17} className="text-[#005191]" />
              Description
              <span className="text-red-500">*</span>
            </label>

            <textarea
              name="description"
              rows={8}
              value={formData.description}
              onChange={handleChange}
              placeholder="Write a detailed description of this job opportunity..."
              className="
                w-full min-h-[180px] p-4
                bg-gray-50 border border-gray-200
                rounded-xl text-sm text-gray-700
                placeholder:text-gray-400
                outline-none resize-y
                transition-all duration-200
                focus:bg-white focus:border-[#005191]
                focus:ring-4 focus:ring-blue-100
                disabled:opacity-60
              "
              disabled={loading}
              required
            />

            <div className="flex items-start gap-2 mt-3">
              <Info size={15} className="text-gray-400 mt-0.5 shrink-0" />

              <p className="text-xs text-gray-400">
                Provide clear information about job responsibilities,
                qualifications and requirements.
              </p>
            </div>
          </div>

          {/* POSTER UPLOAD SECTION */}
          <div className="border-t border-gray-100 my-8" />

          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1 h-5 bg-[#005191] rounded-full" />

              <h3 className="text-base font-bold text-gray-800">
                Recruitment Poster
                <span className="text-red-500 ml-1">*</span>
              </h3>
            </div>

            <p className="text-sm text-gray-500 ml-3">
              Upload the poster image for this job opportunity.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePosterChange}
            className="hidden"
            disabled={loading}
          />

          {!posterPreview ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="
                w-full min-h-[220px]
                border-2 border-dashed border-blue-200
                rounded-2xl bg-blue-50/40
                flex flex-col items-center justify-center
                text-center p-6
                hover:bg-blue-50 hover:border-[#005191]
                transition-all disabled:opacity-50
              "
            >
              <div className="
                w-16 h-16 rounded-2xl bg-blue-100
                text-[#005191] flex items-center
                justify-center mb-4
              ">
                <ImagePlus size={32} />
              </div>

              <span className="font-semibold text-gray-800">
                Upload Recruitment Poster
              </span>

              <span className="text-sm text-gray-500 mt-2">
                Click to browse your computer
              </span>

              <span className="text-xs text-gray-400 mt-3">
                JPG, PNG or WEBP • Maximum 5MB
              </span>
            </button>
          ) : (
            <div className="border border-gray-200 rounded-2xl p-4 bg-gray-50">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <ImageIcon size={19} className="text-[#005191]" />

                  <span className="text-sm font-semibold text-gray-700">
                    Poster Preview
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="
                      flex items-center gap-2 px-3 py-2
                      text-sm font-medium text-[#005191]
                      bg-blue-50 rounded-lg hover:bg-blue-100
                    "
                  >
                    <Upload size={15} />
                    Change
                  </button>

                  <button
                    type="button"
                    onClick={handleRemovePoster}
                    disabled={loading}
                    className="
                      flex items-center gap-2 px-3 py-2
                      text-sm font-medium text-red-600
                      bg-red-50 rounded-lg hover:bg-red-100
                    "
                  >
                    <X size={15} />
                    Remove
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-2">
                <img
                  src={posterPreview}
                  alt="Recruitment Poster Preview"
                  className="
                    w-full max-h-[500px]
                    object-contain rounded-lg
                  "
                />
              </div>

              <p className="text-xs text-gray-500 mt-3 break-all">
                {posterFile?.name}
              </p>

              <p className="text-xs text-gray-400 mt-1">
                {(posterFile?.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}

          {/* STATUS MESSAGE */}
          {message.text && (
            <div className={`
              mt-6 p-4 rounded-xl flex items-start gap-3
              ${message.type === 'success'
                ? 'bg-green-50 border border-green-200 text-green-700'
                : 'bg-red-50 border border-red-200 text-red-700'
              }
            `}>
              {message.type === 'success'
                ? <CheckCircle size={19} className="shrink-0 mt-0.5" />
                : <AlertCircle size={19} className="shrink-0 mt-0.5" />
              }

              <p className="text-sm font-medium">
                {message.text}
              </p>
            </div>
          )}

          {/* FOOTER */}
          <div className="
            mt-9 pt-6 border-t border-gray-100
            flex flex-col sm:flex-row
            items-center justify-between gap-4
          ">
            <p className="text-xs text-gray-400">
              <span className="text-red-500">*</span> Required fields
            </p>

            <div className="
              flex flex-col sm:flex-row
              items-center gap-3 w-full sm:w-auto
            ">

              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="
                  w-full sm:w-auto flex items-center justify-center gap-2
                  px-5 py-3 rounded-xl border border-gray-200
                  text-gray-600 text-sm font-semibold
                  hover:bg-gray-50 disabled:opacity-50
                "
              >
                <RotateCcw size={16} />
                Reset
              </button>

              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={loading}
                className="
                  w-full sm:w-auto flex items-center justify-center gap-2
                  px-5 py-3 rounded-xl border border-[#005191]
                  text-[#005191] text-sm font-semibold
                  hover:bg-blue-50 disabled:opacity-50
                "
              >
                <Save size={17} />
                Save Draft
              </button>

              <button
                type="submit"
                disabled={loading}
                className="
                  w-full sm:w-auto flex items-center justify-center gap-2
                  px-7 py-3 bg-[#005191] text-white
                  rounded-xl text-sm font-bold
                  shadow-md shadow-blue-900/10
                  hover:bg-[#003D70] transition-all
                  active:scale-95 disabled:opacity-60
                  disabled:cursor-not-allowed
                "
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Publish Career
                  </>
                )}
              </button>

            </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CareerForm;
