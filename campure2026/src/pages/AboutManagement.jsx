import React, { useEffect, useState } from "react";

const API_URL = "/api/pages/about-us";

const DEFAULT_DATA = {
  kh: {
    title: "អំពីក្រុមហ៊ុន CAMPURE CO., LTD.",
    subtitle:
      "ដំណោះស្រាយទឹកស្អាត ដើម្បីសុខភាព និងគុណភាពជីវិតកាន់តែប្រសើរ",
    description: "",
  },
  en: {
    title: "About CAMPURE CO., LTD.",
    subtitle: "Clean Water Solutions for Better Health and Quality of Life",
    description: "",
  },
  managerName: "",
  managerPosition: "ប្រធាននាយកប្រតិបត្តិ (CEO)",
  managerImage: "",
  companyImage: "",
};

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 " +
  "text-gray-800 outline-none transition focus:border-blue-500 " +
  "focus:ring-2 focus:ring-blue-100";

const labelClass = "mb-2 block text-sm font-medium text-gray-700";

function mergeData(data = {}) {
  return {
    ...DEFAULT_DATA,
    ...data,
    kh: { ...DEFAULT_DATA.kh, ...(data.kh || {}) },
    en: { ...DEFAULT_DATA.en, ...(data.en || {}) },
  };
}

export default function AboutManagement() {
  const [aboutInfo, setAboutInfo] = useState(DEFAULT_DATA);
  const [originalData, setOriginalData] = useState(DEFAULT_DATA);
  const [isEditing, setIsEditing] = useState(false);
  const [language, setLanguage] = useState("kh");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  useEffect(() => {
    const controller = new AbortController();

    async function loadAbout() {
      try {
        const response = await fetch(API_URL, {
          method: "GET",
          credentials: "include",
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          throw new Error(
            `មិនអាចទាញយកព័ត៌មានបានទេ (HTTP ${response.status})។`
          );
        }

        const result = await response.json();
        const data = mergeData(result.data ?? result);

        setAboutInfo(data);
        setOriginalData(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          setMessage(
            "មិនអាចទាញយកទិន្នន័យពី Server បានទេ។ សូមពិនិត្យ API_URL និង Backend របស់អ្នក។"
          );
          setMessageType("error");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadAbout();
    return () => controller.abort();
  }, []);

  const content = aboutInfo[language];

  function handleChange(event) {
    const { name, value } = event.target;

    if (["title", "subtitle", "description"].includes(name)) {
      setAboutInfo((current) => ({
        ...current,
        [language]: {
          ...current[language],
          [name]: value,
        },
      }));
    } else {
      setAboutInfo((current) => ({ ...current, [name]: value }));
    }
  }

  function startEditing() {
    setMessage("");
    setIsEditing(true);
  }

  function cancelEditing() {
    setAboutInfo(originalData);
    setIsEditing(false);
    setMessage("");
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(API_URL, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(aboutInfo),
      });

      if (!response.ok) {
        let errorMessage = `រក្សាទុកមិនបានជោគជ័យ (HTTP ${response.status})។`;
        try {
          const errorBody = await response.json();
          if (errorBody.message) errorMessage = errorBody.message;
        } catch {
          // Use the default error message if the response is not JSON.
        }
        throw new Error(errorMessage);
      }

      let result = {};
      try {
        result = await response.json();
      } catch {
        // Some APIs return an empty response after a successful update.
      }

      const savedData = mergeData(result.data ?? aboutInfo);
      setAboutInfo(savedData);
      setOriginalData(savedData);
      setIsEditing(false);
      setMessage("រក្សាទុកព័ត៌មានបានជោគជ័យ!");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error.message ||
          "មានបញ្ហាក្នុងការរក្សាទុកព័ត៌មាន។ សូមព្យាយាមម្ដងទៀត។"
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  function renderLanguageButtons() {
    return (
      <div className="flex flex-wrap gap-3">
        {[
          { id: "kh", label: "🇰🇭 ភាសាខ្មែរ" },
          { id: "en", label: "🇬🇧 English" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLanguage(item.id)}
            className={`rounded-lg border px-4 py-2 font-medium transition ${
              language === item.id
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-gray-300 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-6xl rounded-xl bg-white p-8 text-center text-gray-600 shadow-sm">
          កំពុងទាញយកព័ត៌មាន...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              គ្រប់គ្រង About Us
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              គ្រប់គ្រងព័ត៌មានក្រុមហ៊ុន CAMPURE ជាភាសាខ្មែរ និងអង់គ្លេស
            </p>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={startEditing}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              កែប្រែព័ត៌មាន
            </button>
          )}
        </header>

        {message && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-lg border p-4 text-sm ${
              messageType === "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : messageType === "success"
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-blue-200 bg-blue-50 text-blue-800"
            }`}
          >
            {message}
          </div>
        )}

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-8">
          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label className={labelClass}>ជ្រើសរើសភាសា</label>
                {renderLanguageButtons()}
              </div>

              <div className="rounded-lg border border-gray-200 p-5">
                <h2 className="mb-5 text-lg font-bold text-gray-800">
                  {language === "kh"
                    ? "ព័ត៌មានជាភាសាខ្មែរ"
                    : "English Content"}
                </h2>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>
                      ចំណងជើង / Title *
                    </label>
                    <input
                      name="title"
                      value={content.title}
                      onChange={handleChange}
                      className={inputClass}
                      required
                      maxLength={200}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      ចំណងជើងរង / Subtitle
                    </label>
                    <input
                      name="subtitle"
                      value={content.subtitle}
                      onChange={handleChange}
                      className={inputClass}
                      maxLength={300}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      ការពិពណ៌នា / Description *
                    </label>
                    <textarea
                      name="description"
                      value={content.description}
                      onChange={handleChange}
                      rows={8}
                      className={inputClass}
                      required
                      maxLength={10000}
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      {content.description.length}/10000 តួអក្សរ
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-gray-200 p-5">
                <h2 className="mb-5 text-lg font-bold text-gray-800">
                  ព័ត៌មានអ្នកគ្រប់គ្រង
                </h2>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      ឈ្មោះ CEO / Manager
                    </label>
                    <input
                      name="managerName"
                      value={aboutInfo.managerName}
                      onChange={handleChange}
                      className={inputClass}
                      maxLength={150}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      តួនាទី / Position
                    </label>
                    <input
                      name="managerPosition"
                      value={aboutInfo.managerPosition}
                      onChange={handleChange}
                      className={inputClass}
                      maxLength={150}
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <label className={labelClass}>រូបភាពអ្នកគ្រប់គ្រង (URL)</label>
                  <input
                    name="managerImage"
                    type="url"
                    value={aboutInfo.managerImage}
                    onChange={handleChange}
                    placeholder="https://example.com/manager.jpg"
                    className={inputClass}
                  />
                  {aboutInfo.managerImage && (
                    <img
                      src={aboutInfo.managerImage}
                      alt="Manager preview"
                      className="mt-4 h-40 w-40 rounded-lg border border-gray-200 object-cover"
                    />
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-gray-200 p-5">
                <h2 className="mb-4 text-lg font-bold text-gray-800">
                  រូបភាពក្រុមហ៊ុន
                </h2>

                <label className={labelClass}>Image URL</label>
                <input
                  name="companyImage"
                  type="url"
                  value={aboutInfo.companyImage}
                  onChange={handleChange}
                  placeholder="https://example.com/company.jpg"
                  className={inputClass}
                />

                {aboutInfo.companyImage && (
                  <img
                    src={aboutInfo.companyImage}
                    alt="Company preview"
                    className="mt-4 max-h-80 w-full rounded-lg border border-gray-200 object-contain"
                  />
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5">
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="rounded-lg bg-gray-100 px-5 py-3 font-medium text-gray-700 transition hover:bg-gray-200 disabled:opacity-50"
                >
                  បោះបង់
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "កំពុងរក្សាទុក..." : "រក្សាទុកការផ្លាស់ប្តូរ"}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div>
                <label className={labelClass}>មើលតាមភាសា</label>
                {renderLanguageButtons()}
              </div>

              <div className="border-b border-gray-200 pb-5">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Company Profile
                </p>
                <h2 className="mt-2 text-2xl font-bold text-gray-900 md:text-3xl">
                  {content.title}
                </h2>
                <p className="mt-2 text-lg text-gray-600">
                  {content.subtitle}
                </p>
              </div>

              <div>
                <h3 className="mb-2 font-semibold text-gray-800">
                  {language === "kh" ? "អំពីក្រុមហ៊ុន" : "Company Description"}
                </h3>
                <p className="whitespace-pre-wrap leading-8 text-gray-700">
                  {content.description || "មិនទាន់មានការពិពណ៌នា។"}
                </p>
              </div>

              {(aboutInfo.managerName || aboutInfo.managerPosition) && (
                <div className="border-t border-gray-200 pt-5">
                  <h3 className="font-semibold text-gray-800">
                    {language === "kh"
                      ? "អ្នកគ្រប់គ្រងក្រុមហ៊ុន"
                      : "Company Management"}
                  </h3>
                  {aboutInfo.managerImage && (
                    <img
                      src={aboutInfo.managerImage}
                      alt={aboutInfo.managerName || "Company manager"}
                      className="mt-3 h-40 w-40 rounded-lg object-cover"
                    />
                  )}
                  <p className="mt-3 text-lg font-bold text-gray-900">
                    {aboutInfo.managerName}
                  </p>
                  <p className="text-gray-600">
                    {aboutInfo.managerPosition}
                  </p>
                </div>
              )}

              {aboutInfo.companyImage && (
                <div>
                  <h3 className="mb-3 font-semibold text-gray-800">
                    {language === "kh" ? "រូបភាពក្រុមហ៊ុន" : "Company Image"}
                  </h3>
                  <img
                    src={aboutInfo.companyImage}
                    alt="CAMPURE company"
                    className="max-h-96 w-full rounded-xl object-contain"
                  />
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
