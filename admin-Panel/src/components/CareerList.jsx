
import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef
} from 'react';

import {
  FaBriefcase,
  FaBuilding,
  FaMoneyBillWave,
  FaSyncAlt,
  FaExclamationCircle,
  FaSearch,
  FaImage,
  FaTimes,
  FaCalendarAlt,
  FaEdit,
  FaTrash,
  FaSave,
  FaUpload
} from 'react-icons/fa';

const API_URL = 'http://localhost:5000/api/careers';
const IMAGE_URL = 'http://localhost:5000';

const CareerList = () => {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [selectedPoster, setSelectedPoster] = useState(null);
  const [editingCareer, setEditingCareer] = useState(null);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // EDIT POSTER STATES
  const [editPosterFile, setEditPosterFile] = useState(null);
  const [editPosterPreview, setEditPosterPreview] = useState('');
  const [removePoster, setRemovePoster] = useState(false);

  const editFileInputRef = useRef(null);

  // GET POSTER URL
  const getPosterUrl = (poster) => {
    if (!poster) return '';

    if (
      poster.startsWith('http://') ||
      poster.startsWith('https://')
    ) {
      return poster;
    }

    return `${IMAGE_URL}/${poster.replace(/^\/+/, '')}`;
  };

  // FETCH CAREERS
  const fetchCareers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = sessionStorage.getItem('token');

      if (!token) {
        throw new Error('Your session has expired. Please login again.');
      }

      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to load careers.');
      }

      const careerData = Array.isArray(result)
        ? result
        : result.data || [];

      setCareers(careerData);

    } catch (err) {
      console.error('Fetch Careers Error:', err);
      setError(err.message || 'Unable to load career information.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCareers();
  }, [fetchCareers]);

  // SEARCH CAREERS
  const filteredCareers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return careers;

    return careers.filter((career) =>
      [
        career.title,
        career.department,
        career.description
      ].some((value) =>
        String(value || '').toLowerCase().includes(keyword)
      )
    );
  }, [careers, search]);

  // OPEN EDIT MODAL
  const handleEdit = (career) => {
    setEditingCareer({
      id: career.id,
      title: career.title || '',
      department: career.department || '',
      description: career.description || '',
      poster_image: career.poster_image || ''
    });

    setEditPosterFile(null);
    setEditPosterPreview(
      career.poster_image
        ? getPosterUrl(career.poster_image)
        : ''
    );

    setRemovePoster(false);
  };

  // CHANGE POSTER IMAGE
  const handleEditPosterChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      alert('Please select JPG, PNG, or WEBP image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must not exceed 5MB.');
      e.target.value = '';
      return;
    }

    setEditPosterFile(file);
    setEditPosterPreview(URL.createObjectURL(file));
    setRemovePoster(false);
  };

  // REMOVE POSTER IMAGE
  const handleRemoveEditPoster = () => {
    setEditPosterFile(null);
    setEditPosterPreview('');
    setRemovePoster(true);

    if (editFileInputRef.current) {
      editFileInputRef.current.value = '';
    }
  };

  // CLOSE EDIT MODAL
  const handleCloseEdit = () => {
    if (saving) return;

    setEditingCareer(null);
    setEditPosterFile(null);
    setEditPosterPreview('');
    setRemovePoster(false);
  };

  // UPDATE CAREER
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingCareer || saving) return;

    try {
      setSaving(true);

      const token = sessionStorage.getItem('token');

      if (!token) {
        throw new Error('Session expired. Please login again.');
      }

      const formData = new FormData();

      formData.append('title', editingCareer.title.trim());
      formData.append('department', editingCareer.department);
      formData.append('description', editingCareer.description.trim());

      if (editPosterFile) {
        formData.append('poster_image', editPosterFile);
      }

      if (removePoster) {
        formData.append('remove_poster_image', 'true');
      }

      const response = await fetch(
        `${API_URL}/${editingCareer.id}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to update career.');
      }

      alert('Career updated successfully!');

      setEditingCareer(null);
      setEditPosterFile(null);
      setEditPosterPreview('');
      setRemovePoster(false);

      await fetchCareers();

    } catch (err) {
      console.error('Update Career Error:', err);
      alert(err.message || 'Unable to update career.');
    } finally {
      setSaving(false);
    }
  };

  // DELETE CAREER
  const handleDelete = async (id) => {
    if (deletingId !== null) return;

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this career? This action cannot be undone.'
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);

      const token = sessionStorage.getItem('token');

      if (!token) {
        throw new Error('Session expired. Please login again.');
      }

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to delete career.');
      }

      alert('Career deleted successfully!');

      await fetchCareers();

    } catch (err) {
      console.error('Delete Career Error:', err);
      alert(err.message || 'Unable to delete career.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="w-full space-y-6">

      {/* HEADER */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">

        <div className="flex flex-wrap justify-between items-center gap-4">

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#005191] flex items-center justify-center">
              <FaBriefcase size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Career Management
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Manage all company job opportunities.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchCareers}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#005191] text-white hover:bg-blue-800 transition disabled:opacity-50"
          >
            <FaSyncAlt className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

        </div>

        {/* STATISTICS */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <p className="text-sm text-gray-500">
              Total Career Opportunities
            </p>

            <h3 className="text-3xl font-bold text-[#005191] mt-2">
              {careers.length}
            </h3>
          </div>

          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <p className="text-sm text-gray-500">
              Available Records
            </p>

            <h3 className="text-3xl font-bold text-green-700 mt-2">
              {careers.length}
            </h3>
          </div>

        </div>
      </div>

      {/* CAREER TABLE */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:justify-between md:items-center gap-4">

          <div>
            <h3 className="text-lg font-bold text-gray-800">
              Career Opportunities
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              List of all published job positions.
            </p>
          </div>

          {/* SEARCH */}
          <div className="relative w-full md:w-72">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search career..."
              className="w-full h-11 pl-11 pr-4 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-[#005191] focus:ring-4 focus:ring-blue-100"
            />
          </div>

        </div>

        {/* LOADING */}
        {loading ? (

          <div className="py-16 text-center">
            <FaSyncAlt className="animate-spin text-3xl text-[#005191] mx-auto mb-3" />
            <p className="text-gray-500">Loading careers...</p>
          </div>

        ) : error ? (

          <div className="py-16 text-center px-4">
            <FaExclamationCircle className="text-3xl text-red-500 mx-auto mb-3" />

            <p className="text-red-600 font-medium">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchCareers}
              className="mt-4 px-5 py-2 bg-[#005191] text-white rounded-lg"
            >
              Try Again
            </button>
          </div>

        ) : careers.length === 0 ? (

          <div className="py-16 text-center">
            <FaBriefcase className="text-4xl text-gray-300 mx-auto mb-3" />

            <h3 className="text-gray-700 font-semibold">
              No Career Opportunities
            </h3>

            <p className="text-sm text-gray-400 mt-2">
              No career records have been added yet.
            </p>
          </div>

        ) : filteredCareers.length === 0 ? (

          <div className="py-16 text-center">
            <FaSearch className="text-3xl text-gray-300 mx-auto mb-3" />

            <h3 className="text-gray-700 font-semibold">
              No Results Found
            </h3>

            <p className="text-sm text-gray-400 mt-2">
              No career matches "{search}".
            </p>
          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-gray-600 text-sm">
                <tr>
                  <th className="px-5 py-4">No.</th>
                  <th className="px-5 py-4">Poster</th>
                  <th className="px-5 py-4">Job Title</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Salary Range</th>
                  <th className="px-5 py-4">Created At</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredCareers.map((career, index) => (

                  <tr
                    key={career.id}
                    className="hover:bg-blue-50/50 transition"
                  >

                    <td className="px-5 py-4 text-gray-500">
                      {index + 1}
                    </td>

                    {/* POSTER */}
                    <td className="px-5 py-4">

                      {career.poster_image ? (

                        <button
                          type="button"
                          onClick={() => setSelectedPoster({
                            url: getPosterUrl(career.poster_image),
                            title: career.title
                          })}
                          className="w-20 h-16 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 hover:ring-2 hover:ring-[#005191] transition"
                        >
                          <img
                            src={getPosterUrl(career.poster_image)}
                            alt={career.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </button>

                      ) : (

                        <div className="w-20 h-16 rounded-lg bg-gray-100 border border-gray-200 flex flex-col items-center justify-center text-gray-400">
                          <FaImage size={20} />
                          <span className="text-[10px] mt-1">
                            No Poster
                          </span>
                        </div>

                      )}

                    </td>

                    {/* JOB TITLE */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#005191] flex items-center justify-center shrink-0">
                          <FaBriefcase />
                        </div>

                        <span className="font-semibold text-gray-800">
                          {career.title}
                        </span>

                      </div>
                    </td>

                    {/* DEPARTMENT */}
                    <td className="px-5 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <FaBuilding className="text-gray-400" />
                        {career.department}
                      </div>
                    </td>

                    {/* SALARY */}
                    <td className="px-5 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <FaMoneyBillWave className="text-green-600" />
                        {career.salary_range || 'Negotiable'}
                      </div>
                    </td>

                    {/* CREATED DATE */}
                    <td className="px-5 py-4 text-gray-500 text-sm">
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt className="text-gray-400" />

                        {career.created_at
                          ? new Date(career.created_at).toLocaleDateString()
                          : '-'}
                      </div>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">

                        <button
                          type="button"
                          onClick={() => handleEdit(career)}
                          className="p-2.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                          title="Edit Career"
                        >
                          <FaEdit />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(career.id)}
                          disabled={deletingId === career.id}
                          className="p-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition disabled:opacity-50"
                          title="Delete Career"
                        >
                          {deletingId === career.id ? (
                            <FaSyncAlt className="animate-spin" />
                          ) : (
                            <FaTrash />
                          )}
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}

              </tbody>
            </table>
          </div>

        )}

        {/* FOOTER */}
        {!loading && !error && careers.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
            <p className="text-sm text-gray-500">
              Showing {filteredCareers.length} of {careers.length} career record(s)
            </p>
          </div>
        )}

      </div>

      {/* POSTER PREVIEW MODAL */}
      {selectedPoster && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedPoster(null)}
        >

          <div
            className="relative bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="flex items-center justify-between gap-4 p-4 border-b border-gray-100">

              <div>
                <h3 className="font-bold text-gray-800">
                  Recruitment Poster
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  {selectedPoster.title}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPoster(null)}
                className="w-9 h-9 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600"
              >
                <FaTimes />
              </button>

            </div>

            <div className="p-4 overflow-y-auto max-h-[75vh] bg-gray-50">
              <img
                src={selectedPoster.url}
                alt={selectedPoster.title}
                className="w-full h-auto max-h-[65vh] object-contain mx-auto rounded-lg"
              />
            </div>

          </div>
        </div>
      )}

      {/* EDIT CAREER MODAL */}
      {editingCareer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-xl overflow-hidden flex flex-col">

            <div className="flex items-center justify-between p-5 bg-[#005191] text-white shrink-0">

              <div>
                <h3 className="text-lg font-bold">
                  Edit Career
                </h3>

                <p className="text-sm text-blue-100 mt-1">
                  Update job opportunity information
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseEdit}
                disabled={saving}
                className="p-2 hover:bg-white/20 rounded-lg"
              >
                <FaTimes />
              </button>

            </div>

            <form
              onSubmit={handleUpdate}
              className="p-6 space-y-5 overflow-y-auto"
            >

              {/* JOB TITLE */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Job Title
                </label>

                <input
                  type="text"
                  value={editingCareer.title}
                  onChange={(e) =>
                    setEditingCareer({
                      ...editingCareer,
                      title: e.target.value
                    })
                  }
                  className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:border-[#005191] focus:ring-4 focus:ring-blue-100"
                  required
                />
              </div>

              {/* DEPARTMENT */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Department
                </label>

                <select
                  value={editingCareer.department}
                  onChange={(e) =>
                    setEditingCareer({
                      ...editingCareer,
                      department: e.target.value
                    })
                  }
                  className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:border-[#005191] focus:ring-4 focus:ring-blue-100"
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
              </div>

              {/* EDIT POSTER IMAGE */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Recruitment Poster Image
                </label>

                {editPosterPreview ? (

                  <div className="border border-gray-200 rounded-xl p-3 bg-gray-50">

                    <div className="flex justify-center bg-white rounded-lg overflow-hidden border border-gray-200">
                      <img
                        src={editPosterPreview}
                        alt="Poster Preview"
                        className="max-h-64 w-auto max-w-full object-contain"
                      />
                    </div>

                    <div className="flex flex-wrap gap-3 mt-3">

                      <button
                        type="button"
                        onClick={() => editFileInputRef.current?.click()}
                        disabled={saving}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#005191] text-white hover:bg-blue-800 disabled:opacity-50"
                      >
                        <FaUpload />
                        Change Image
                      </button>

                      <button
                        type="button"
                        onClick={handleRemoveEditPoster}
                        disabled={saving}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        <FaTrash />
                        Remove Image
                      </button>

                    </div>

                  </div>

                ) : (

                  <button
                    type="button"
                    onClick={() => editFileInputRef.current?.click()}
                    disabled={saving}
                    className="w-full border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-gray-500 hover:border-[#005191] hover:bg-blue-50 transition disabled:opacity-50"
                  >
                    <FaImage size={32} className="mb-3 text-gray-400" />

                    <span className="font-semibold">
                      Upload Recruitment Poster
                    </span>

                    <span className="text-xs mt-2">
                      JPG, PNG, WEBP (Maximum 5MB)
                    </span>
                  </button>

                )}

                <input
                  ref={editFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleEditPosterChange}
                  className="hidden"
                />

                <p className="text-xs text-gray-400 mt-2">
                  Select a new image to replace the existing poster.
                </p>
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>

                <textarea
                  rows={7}
                  value={editingCareer.description}
                  onChange={(e) =>
                    setEditingCareer({
                      ...editingCareer,
                      description: e.target.value
                    })
                  }
                  className="w-full p-3 border border-gray-200 rounded-xl outline-none resize-y focus:border-[#005191] focus:ring-4 focus:ring-blue-100"
                  required
                />
              </div>

              {/* BUTTONS */}
              <div className="flex justify-end gap-3 pt-4 border-t">

                <button
                  type="button"
                  onClick={handleCloseEdit}
                  disabled={saving}
                  className="px-5 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#005191] text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {saving ? (
                    <FaSyncAlt className="animate-spin" />
                  ) : (
                    <FaSave />
                  )}

                  {saving ? 'Saving...' : 'Save Changes'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CareerList;
